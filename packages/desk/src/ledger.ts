import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { Item } from "./sheet.js";

type Counter = "library" | "workshop";
type Mode = "shelf" | "inspect" | "quarantine";
type Rule = { format: "desk-design/1"; target: string; revision: number; membersOnly: boolean; returnMode: Mode };
type Row = Item & { loan: string | null; borrower: string | null; owner: Counter | null; hold: Counter | null; holdLoan: string | null };
type Input = Record<string, unknown>;

function exact(value: unknown, keys: string[]): value is Input {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k));
}

function proposedMode(rule: Rule, patch: unknown): Mode {
  if (!exact(patch, ["format", "target", "baseRevision", "changes"]) ||
      patch.format !== "desk-change/1" || !exact(patch.changes, ["returnMode"])) {
    throw Error("Only the return rule can change. Keep local membership and records private.");
  }
  if (rule.target !== patch.target || rule.revision !== patch.baseRevision) {
    throw Error("This proposal is stale or for another desk. Review a fresh copy.");
  }
  const mode = patch.changes.returnMode;
  if (mode !== "inspect" && mode !== "shelf" && mode !== "quarantine") throw Error("Unknown return rule.");
  if (mode === rule.returnMode) throw Error("This rule is already in use.");
  return mode;
}

export function openLedger(file: string, inventory: Item[]) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA busy_timeout=3000");

  function transaction<T>(work: () => T, readOnly = false): T {
    db.exec(readOnly ? "BEGIN" : "BEGIN IMMEDIATE");
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }

  const version = () => Number(db.prepare("PRAGMA user_version").get()!.user_version);
  try {
    transaction(() => {
      if (version() > 2) throw Error("Newer desk format. Keep the original database.");
      if (version()) {
        const saved = db.prepare("SELECT id,name FROM items ORDER BY rowid").all();
        if (saved.length !== inventory.length ||
            saved.some((row, i) => row.id !== inventory[i]?.id || row.name !== inventory[i]?.name)) {
          throw Error("This database belongs to a different inventory. Restore the matching source folder.");
        }
        db.prepare("SELECT target,revision FROM rules").all();
        return;
      }
      if (db.prepare("SELECT 1 FROM sqlite_master LIMIT 1").get()) throw Error("Expected an empty database.");
      db.exec(`
        CREATE TABLE items(id TEXT PRIMARY KEY, name TEXT NOT NULL,
          loan TEXT UNIQUE, borrower TEXT, owner TEXT, hold TEXT, holdLoan TEXT) STRICT;
        CREATE TABLE rules(desk TEXT PRIMARY KEY, target TEXT UNIQUE, revision INTEGER,
          membersOnly INTEGER, returnMode TEXT) STRICT;
        CREATE TABLE events(seq INTEGER PRIMARY KEY, desk TEXT, item TEXT, action TEXT, loan TEXT) STRICT;
        PRAGMA user_version=1;
      `);
      const add = db.prepare("INSERT INTO items(id,name) VALUES (?,?)");
      for (const item of inventory) add.run(item.id, item.name);
      const rule = db.prepare("INSERT INTO rules VALUES (?,?,1,?,'shelf')");
      rule.run("library", randomUUID(), 1);
      rule.run("workshop", randomUUID(), 0);
    });
  } catch (e) { db.close(); throw e; }

  function rule(desk: Counter): Rule {
    const row = db.prepare("SELECT * FROM rules WHERE desk=?").get(desk)!;
    return { format: "desk-design/1", target: String(row.target), revision: Number(row.revision),
      membersOnly: !!row.membersOnly, returnMode: row.returnMode as Mode };
  }

  function state() {
    return { version: version(), history: db.prepare("SELECT count(*) AS n FROM events").get()!.n,
      desks: { library: rule("library"), workshop: rule("workshop") },
      items: db.prepare("SELECT * FROM items ORDER BY rowid").all() as Row[] };
  }

  function change(input: Input) {
    const { op, desk, item } = input;
    if (desk !== "library" && desk !== "workshop") throw Error("Choose a desk.");
    const policy = rule(desk);
    if (op === "apply") {
      const mode = proposedMode(policy, input.patch);
      db.prepare("UPDATE rules SET returnMode=?, revision=revision+1 WHERE desk=?").run(mode, desk);
      db.prepare("INSERT INTO events(desk,action) VALUES (?,?)").run(desk, "rule:" + mode);
      return;
    }
    if (typeof item !== "string") throw Error("Choose an item.");
    const row = db.prepare("SELECT * FROM items WHERE id=?").get(item) as Row | undefined;
    if (!row) throw Error("Unknown item.");
    let loan = row.loan;
    if (op === "lend") {
      if (row.loan) throw Error("Already on loan. Refresh the list before trying again.");
      if (row.hold) throw Error("Awaiting inspection by " + row.hold + ".");
      if (typeof input.borrower !== "string" || !input.borrower.trim() || input.borrower.length > 80) {
        throw Error("Enter a borrower name of up to 80 characters.");
      }
      if (policy.membersOnly && input.member !== true) throw Error("This desk requires a verified member.");
      loan = randomUUID();
      db.prepare("UPDATE items SET loan=?,borrower=?,owner=? WHERE id=?")
        .run(loan, input.borrower.trim(), desk, item);
    } else if (op === "return") {
      if (!row.owner || !loan || loan !== input.loan) throw Error("This return refers to an older loan. Keep the current loan.");
      const mode = rule(row.owner).returnMode;
      if (mode === "quarantine" && desk !== row.owner) {
        throw Error("Take this return to the original lending counter for inspection.");
      }
      const hold = mode === "shelf" ? null : row.owner;
      db.prepare("UPDATE items SET loan=NULL,borrower=NULL,owner=NULL,hold=?,holdLoan=? WHERE id=?")
        .run(hold, hold ? loan : null, item);
    } else if (op === "clear") {
      if (row.hold !== desk) throw Error("Only the lending desk can clear this inspection.");
      if (input.loan !== row.holdLoan) throw Error("This inspection belongs to an older loan. Refresh first.");
      loan = row.holdLoan;
      db.prepare("UPDATE items SET hold=NULL,holdLoan=NULL WHERE id=?").run(item);
    } else throw Error("Unknown operation.");
    db.prepare("INSERT INTO events(desk,item,action,loan) VALUES (?,?,?,?)").run(desk, item, op, loan);
  }

  return {
    state() { return transaction(state, true); },
    review(desk: Counter, patch: unknown) {
      const before = rule(desk);
      return { before, after: proposedMode(before, patch) };
    },
    run(input: Input) { return transaction(() => { change(input); return state(); }); },
    upgrade() {
      transaction(() => {
        if (version() === 1) db.exec(`
          ALTER TABLE events ADD COLUMN recordedAt TEXT;
          CREATE TRIGGER event_time AFTER INSERT ON events BEGIN
            UPDATE events SET recordedAt=CURRENT_TIMESTAMP WHERE seq=NEW.seq;
          END;
          CREATE INDEX item_history ON events(item,seq);
          PRAGMA user_version=2;
        `);
      });
    },
    close() { db.close(); }
  };
}
