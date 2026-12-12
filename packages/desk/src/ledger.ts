import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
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
  if (!exact(patch, ["format", "target", "baseRevision", "baseReturnMode", "changes"]) ||
      patch.format !== "desk-change/2" || !exact(patch.changes, ["returnMode"])) {
    throw Error("Only the return rule can change. Keep local membership and records private.");
  }
  if (rule.target !== patch.target || rule.revision !== patch.baseRevision ||
      rule.returnMode !== patch.baseReturnMode) {
    throw Error("This proposal is stale or for another desk. Review a fresh copy.");
  }
  const mode = patch.changes.returnMode;
  if (mode !== "inspect" && mode !== "shelf" && mode !== "quarantine") throw Error("Unknown return rule.");
  if (mode === rule.returnMode) throw Error("This rule is already in use.");
  return mode;
}

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const counter = (value: unknown) => value === "library" || value === "workshop";

function validItem({ loan, borrower, owner, hold, holdLoan }: Row) {
  if (loan !== null) {
    return uuid.test(loan) && counter(owner) && borrower !== null &&
      borrower.trim().length > 0 && borrower.length <= 80 && hold === null && holdLoan === null;
  }
  if (borrower !== null || owner !== null) return false;
  if (hold === null) return holdLoan === null;
  return counter(hold) && holdLoan !== null && uuid.test(holdLoan);
}

export function openLedger(file: string, inventory: Item[], mode: "start" | "upgrade" = "start") {
  // SQLite's rw mode cannot create a file in a clean restore destination.
  const missing = "Upgrade requires an existing initialized desk. Restore the database first.";
  let db: DatabaseSync;
  try {
    db = new DatabaseSync(mode === "upgrade" ? pathToFileURL(file).href + "?mode=rw" : file);
  } catch (error) {
    if (mode === "upgrade") throw Error(missing, { cause: error });
    throw error;
  }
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
        verifySchema();
        if (db.prepare("SELECT count(*) AS n FROM rules").get()!.n !== 2 ||
            rule("library").target === rule("workshop").target) {
          throw Error("Expected two distinct counter rules.");
        }
        const saved = db.prepare("SELECT * FROM items ORDER BY rowid").all() as Row[];
        if (saved.length !== inventory.length ||
            saved.some((row, i) => row.id !== inventory[i]?.id || row.name !== inventory[i]?.name)) {
          throw Error("This database belongs to a different inventory. Restore the matching source folder.");
        }
        if (!saved.every(validItem)) throw Error("Invalid loan or inspection. Restore an intact copy.");
        return;
      }
      if (mode === "upgrade") throw Error(missing);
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
      const addRule = db.prepare("INSERT INTO rules VALUES (?,?,1,?,'shelf')");
      addRule.run("library", randomUUID(), 1);
      addRule.run("workshop", randomUUID(), 0);
    });
  } catch (e) { db.close(); throw e; }

  function verifySchema() {
    const v = version();
    const required = {
      items: "id name loan borrower owner hold holdLoan",
      rules: "desk target revision membersOnly returnMode",
      events: "seq desk item action loan" + (v === 2 ? " recordedAt" : "")
    };
    const tables = db.prepare("PRAGMA main.table_list").all();
    for (const [name, expected] of Object.entries(required)) {
      const columns = db.prepare("PRAGMA main.table_info(" + name + ")").all();
      if ((v !== 1 && v !== 2) ||
          !tables.some(t => t.name === name && t.type === "table" && t.strict === 1) ||
          columns[0]?.pk !== 1 || columns.map(c => c.name).join(" ") !== expected ||
          columns.some(c => c.type !== (["seq","membersOnly","revision"].includes(String(c.name)) ? "INTEGER" : "TEXT"))) {
        throw Error("Unsupported desk schema. Restore an intact copy.");
      }
    }
    if (v === 2 && db.prepare(`SELECT count(*) AS n FROM sqlite_schema WHERE tbl_name='events'
        AND ((type='trigger' AND name='event_time') OR (type='index' AND name='item_history'))`).get()!.n !== 2) {
      throw Error("Incomplete desk upgrade.");
    }
  }

  function rule(desk: Counter): Rule {
    const row = db.prepare("SELECT * FROM rules WHERE desk=?").get(desk);
    if (!row || row.membersOnly !== (desk === "library" ? 1 : 0) ||
        typeof row.target !== "string" ||
        !uuid.test(row.target) ||
        typeof row.revision !== "number" || !Number.isSafeInteger(row.revision) || row.revision < 1 ||
        (row.returnMode !== "shelf" && row.returnMode !== "inspect" && row.returnMode !== "quarantine")) {
      throw Error("Invalid counter rule. Restore an intact copy.");
    }
    return { format: "desk-design/1", target: row.target, revision: row.revision,
      membersOnly: row.membersOnly === 1, returnMode: row.returnMode };
  }

  function state() {
    return { version: version(), history: db.prepare("SELECT count(*) AS n FROM events").get()!.n,
      desks: { library: rule("library"), workshop: rule("workshop") },
      items: db.prepare("SELECT * FROM items ORDER BY rowid").all() as Row[] };
  }

  function requireWrite({ changes }: { changes: number | bigint }) {
    if (changes !== 1) throw Error("Change not saved. Refresh the list and try again.");
  }

  function change(input: Input) {
    const { op, desk, item } = input;
    if (desk !== "library" && desk !== "workshop") throw Error("Choose a desk.");
    const policy = rule(desk);
    if (op === "apply") {
      const mode = proposedMode(policy, input.patch);
      requireWrite(db.prepare("UPDATE rules SET returnMode=?, revision=revision+1 WHERE desk=?")
        .run(mode, desk));
      requireWrite(db.prepare("INSERT INTO events(desk,action) VALUES (?,?)").run(desk, "rule:" + mode));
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
      const result = db.prepare("UPDATE items SET loan=?,borrower=?,owner=? WHERE id=? AND loan IS NULL AND hold IS NULL")
        .run(loan, input.borrower.trim(), desk, item);
      if (result.changes !== 1) throw Error("Already on loan or awaiting inspection. Refresh the list.");
    } else if (op === "return") {
      if (!row.owner || !loan || loan !== input.loan) throw Error("This return refers to an older loan. Keep the current loan.");
      const mode = rule(row.owner).returnMode;
      if (mode === "quarantine" && desk !== row.owner) {
        throw Error("Take this return to the original lending counter for inspection.");
      }
      const hold = mode === "shelf" ? null : row.owner;
      requireWrite(db.prepare("UPDATE items SET loan=NULL,borrower=NULL,owner=NULL,hold=?,holdLoan=? WHERE id=?")
        .run(hold, hold ? loan : null, item));
    } else if (op === "clear") {
      if (row.hold !== desk) throw Error("Only the lending desk can clear this inspection.");
      if (input.loan !== row.holdLoan) throw Error("This inspection belongs to an older loan. Refresh first.");
      loan = row.holdLoan;
      requireWrite(db.prepare("UPDATE items SET hold=NULL,holdLoan=NULL WHERE id=?").run(item));
    } else throw Error("Unknown operation.");
    requireWrite(db.prepare("INSERT INTO events(desk,item,action,loan) VALUES (?,?,?,?)")
      .run(desk, item, op, loan));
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
