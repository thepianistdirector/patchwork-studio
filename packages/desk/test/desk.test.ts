import { describe, it, expect } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { infer, preview, exportDesk, openLedger } from "../src/index.js";

const sheet = 'ID,Barcode,Item,Private\r\nTools,A1,"Drill, blue",Hidden\r\nTools,B2,Saw,Secret';
const items = [{ id: "A1", name: "Drill, blue" }, { id: "B2", name: "Saw" }];
const temp = () => mkdtempSync(join(tmpdir(), "desk-"));
const first = { op: "lend", desk: "library", item: "A1", borrower: "River", member: true };
const second = { ...first, desk: "workshop", borrower: "Ash", member: false };

describe("sheet review", () => {
  it("exposes a wrong suggestion, then accepts an explicit correction without copying private columns", () => {
    const { id, name } = infer(sheet);
    expect([id, name]).toEqual([0, 2]);
    expect(() => preview(sheet, id, name)).toThrow(/Row 3/);
    expect(preview(sheet, 1, name)).toEqual(items);
    const folder = join(temp(), "app");
    expect(() => exportDesk(folder, sheet, 0, 2)).toThrow();
    expect(existsSync(folder)).toBe(false);
    exportDesk(folder, sheet, 1, 2);
    expect(JSON.parse(readFileSync(join(folder, "inventory.json"), "utf8"))).toEqual(items);
    expect(() => exportDesk(folder, sheet, 1, 2)).toThrow();
  });
  it.each(['id,name\nx,"bad', 'id,name\nx', 'id,name\na,', 'id,name\nx,y\nX,z'])(
    "rejects invalid or ambiguous input", csv => expect(() => preview(csv, 0, 1)).toThrow());
  it("keeps quotes, line breaks and leading zeroes", () => {
    expect(preview('Code,Title\n001,"Four ""tools""\nin a bag"', 0, 1)).toEqual([
      { id: "001", name: 'Four "tools"\nin a bag' }
    ]);
  });
});

describe("one inventory at two counters", () => {
  it("rejects duplicate loans and stale returns, including across connections, upgrade and restart", () => {
    const file = join(temp(), "live.sqlite");
    const a = openLedger(file, items);
    const b = openLedger(file, items);
    expect(() => a.run({ ...first, member: false })).toThrow(/member/);
    expect(() => a.run({ ...first, borrower: " " })).toThrow(/borrower/);
    a.run(first);
    const slip = a.state().items[0]!.loan;
    expect(slip).toBeTruthy();
    expect(() => b.run(second)).toThrow(/already/i);
    const back = { op: "return", desk: "workshop", item: "A1", loan: slip };
    b.run(back);
    b.run(second);
    expect(() => a.run(back)).toThrow(/older/);
    expect(a.state().history).toBe(3);
    a.close();
    b.close();
    const copy = openLedger(file, items);
    copy.upgrade();
    copy.upgrade();
    expect(copy.state()).toMatchObject({ version: 2, history: 3 });
    expect(copy.state().items[0]?.borrower).toBe("Ash");
    expect(() => copy.run(first)).toThrow(/already/i);
    copy.close();
  });
  it("keeps membership local and requires the lending desk to clear a hold", () => {
    const db = openLedger(":memory:", items);
    const rule = db.state().desks.library;
    const patch = { format: "desk-change/2", target: rule.target, baseRevision: 1, baseReturnMode: "shelf",
      changes: { returnMode: "inspect" } };
    const apply = { op: "apply", desk: "library", patch };
    expect(() => db.run({ ...apply, patch: { ...patch, changes: { membersOnly: false } } })).toThrow();
    expect(() => db.run({ ...apply, desk: "workshop" })).toThrow();
    expect(db.state().desks.library).toEqual(rule);
    db.run(apply);
    expect(() => db.run(apply)).toThrow(/stale/);
    expect(db.state().desks.library).toMatchObject({ membersOnly: true, revision: 2 });
    db.run(first);
    db.run({ op: "return", desk: "workshop", item: "A1", loan: db.state().items[0]!.loan });
    expect(() => db.run(second)).toThrow(/inspect/);
    expect(() => db.run({ op: "clear", desk: "workshop", item: "A1" })).toThrow();
    db.run({ op: "clear", desk: "library", item: "A1", loan: db.state().items[0]!.holdLoan });
    db.run(second);
    expect(db.state().items[0]?.borrower).toBe("Ash");
    db.close();
  });
});

it("cannot clear a different inspection using a stale screen", () => {
  const db = openLedger(":memory:", items);
  const { target } = db.state().desks.library;
  db.run({ op: "apply", desk: "library", patch: {
    format: "desk-change/2", target, baseRevision: 1, baseReturnMode: "shelf", changes: { returnMode: "inspect" }
  } });
  const turn = () => {
    const loan = db.run(first).items[0]!.loan;
    db.run({ op: "return", desk: "library", item: "A1", loan });
    return { op: "clear", desk: "library", item: "A1", loan };
  };
  const stale = turn();
  db.run(stale);
  turn();
  expect(() => db.run(stale)).toThrow(/older/);
  db.close();
});

it("keeps a restricted return at its original counter", () => {
  const db = openLedger(":memory:", items);
  const { target } = db.state().desks.library;
  db.run({ op: "apply", desk: "library", patch: {
    format: "desk-change/2", target, baseRevision: 1, baseReturnMode: "shelf", changes: { returnMode: "quarantine" }
  } });
  const loan = db.run(first).items[0]!.loan;
  expect(() => db.run({ op: "return", desk: "workshop", item: "A1", loan })).toThrow(/original/);
  expect(db.state().items[0]?.loan).toBe(loan);
  db.close();
});

it("does not suggest unrelated columns when the sheet gives no evidence", () => {
  expect(infer("ZZZ,YYY\nx,y")).toMatchObject({ id: -1, name: -1 });
  expect(infer("ZZZ,Item\nx,y")).toMatchObject({ id: -1, name: 1 });
});

it("refuses to pair a restored database with a different inventory", () => {
  const file = join(temp(), "desk.sqlite");
  const db = openLedger(file, items);
  db.run(first);
  db.close();
  expect(() => openLedger(file, [{ id: "A1", name: "Different" }, items[1]!])).toThrow(/inventory/);
  const same = openLedger(file, items);
  expect(same.state().items[0]?.borrower).toBe("River");
  same.close();
});

it.each([
  "UPDATE rules SET membersOnly=NULL WHERE desk='library'",
  "UPDATE rules SET membersOnly=0 WHERE desk='library'",
  "UPDATE rules SET revision=0", "UPDATE rules SET returnMode='unknown'",
  "UPDATE rules SET target=NULL", "DELETE FROM rules WHERE desk='workshop'",
  "INSERT INTO rules VALUES('other',NULL,1,0,'shelf')",
  "ALTER TABLE items DROP COLUMN holdLoan", "DROP TABLE events", "PRAGMA user_version=2"
])("refuses an incomplete restored ledger before use: %s", sql => {
  const file = join(temp(), "restored.sqlite");
  openLedger(file, items).close();
  const db = new DatabaseSync(file);
  db.exec(sql);
  db.close();
  expect(() => openLedger(file, items).close()).toThrow();
});

it("refuses a proposal from a divergent copy with the same target and revision", () => {
  const db = openLedger(":memory:", items);
  const { target } = db.state().desks.library;
  const patch = { format: "desk-change/2", target, baseRevision: 1,
    baseReturnMode: "shelf", changes: { returnMode: "quarantine" } };
  db.run({ op: "apply", desk: "library", patch });
  const stale = { ...patch, baseRevision: 2, baseReturnMode: "inspect", changes: { returnMode: "shelf" } };
  expect(() => db.review("library", stale)).toThrow(/stale/);
  expect(() => db.run({ op: "apply", desk: "library", patch: stale })).toThrow(/stale/);
  expect(() => db.review("library", { format:"desk-change/1", target, baseRevision:2, changes:stale.changes })).toThrow();
  expect(db.state()).toMatchObject({ history:1, desks:{library:{ returnMode:"quarantine" }} });
  db.close();
});

it("keeps physical row numbers and rejects explicit empty CSV records", () => {
  expect(() => preview('ID,Item\nA1,Saw\n""\nA2,Drill',0,1)).toThrow(/Row 3/);
  expect(() => preview('ID,Item\n\nA1,"Blue\nsaw"\nA1,B',0,1)).toThrow(/Row 5.*row 3/);
  expect(preview('ID,Item\na, "Blue, saw"',0,1)[0]?.name).toBe("Blue, saw");
});

it.each([
  "loan=NULL", "owner=NULL", "owner='other'", "borrower=NULL", "borrower='  '", "loan=''",
  "hold='library',holdLoan=loan", "loan=NULL,borrower=NULL,owner=NULL,hold='library'",
  "holdLoan=loan,loan=NULL,borrower=NULL,owner=NULL",
  "holdLoan=loan,loan=NULL,borrower=NULL,owner=NULL,hold='other'",
  "holdLoan='',loan=NULL,borrower=NULL,owner=NULL,hold='library'"
])("rejects an inconsistent restored item without changing the file: %s", change => {
  const file = join(temp(), "copy.sqlite");
  const ledger = openLedger(file, items);
  ledger.run(first);
  ledger.close();
  const copy = new DatabaseSync(file);
  copy.exec("UPDATE items SET " + change + " WHERE id='A1'");
  copy.close();
  const before = readFileSync(file);
  expect(() => openLedger(file, items).close()).toThrow(/loan or inspection/);
  expect(readFileSync(file).equals(before)).toBe(true);
});

it("reopens a legitimate inspection and clears it at the lending counter", () => {
  const file = join(temp(), "copy.sqlite");
  const db = openLedger(file, items);
  const { target } = db.state().desks.library;
  db.run({ op: "apply", desk: "library", patch: {
    format: "desk-change/2", target, baseRevision: 1, baseReturnMode: "shelf", changes: { returnMode: "inspect" }
  } });
  const loan = db.run(first).items[0]!.loan;
  db.run({ op: "return", item: first.item, desk: "workshop", loan });
  db.close();
  const copy = openLedger(file, items);
  expect(() => copy.run(second)).toThrow(/inspection/);
  copy.run({ op: "clear", item: first.item, desk: "library", loan });
  expect(copy.run(second).items[0]?.borrower).toBe("Ash");
  copy.close();
});

it("rolls back the event if SQLite skips the checkout update after the initial read", () => {
  const file = join(temp(), "race.sqlite");
  const db = openLedger(file, items);
  const other = new DatabaseSync(file);
  other.exec("CREATE TRIGGER skip BEFORE UPDATE ON items BEGIN SELECT RAISE(IGNORE); END");
  other.close();
  expect(() => db.run(first)).toThrow(/Refresh/);
  expect(db.state().history).toBe(0);
  expect(db.state().items[0]?.loan).toBeNull();
  db.close();
});

it.each(["return", "clear", "apply", "history"])("rolls back a skipped %s write", op => {
  const file = join(temp(), "ignored.sqlite");
  const db = openLedger(file, items);
  const { target } = db.state().desks.library;
  const patch = { format: "desk-change/2", target, baseRevision: 1, baseReturnMode: "shelf",
    changes: { returnMode: "inspect" } };
  const apply = { op: "apply", desk: "library", patch };
  if (op === "clear") db.run(apply);
  const loan = db.run(first).items[0]!.loan;
  const ticket = { desk: "library", item: first.item, loan };
  if (op === "clear") db.run({ ...ticket, op: "return" });
  const before = db.state();
  const other = new DatabaseSync(file);
  const write = op === "apply" ? "UPDATE ON rules" : op === "history" ? "INSERT ON events" : "UPDATE ON items";
  other.exec("CREATE TRIGGER skip BEFORE " + write + " BEGIN SELECT RAISE(IGNORE); END");
  other.close();
  try {
    const command = op === "apply" ? apply : { ...ticket, op: op === "history" ? "return" : op };
    expect(() => db.run(command)).toThrow(/not saved/);
    expect(db.state()).toEqual(before);
  } finally { db.close(); }
  const reopened = openLedger(file, items);
  expect(reopened.state()).toEqual(before);
  reopened.close();
});
