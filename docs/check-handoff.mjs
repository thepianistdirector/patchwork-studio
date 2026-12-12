import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const root = resolve(process.argv[2]);
const load = (folder, pkg) => import(pathToFileURL(join(root, folder, "packages", pkg, "dist/index.js")));
const { openLedger } = await load("editor", "desk");
const { invoke } = await load("exchange", "desk-tools");
const { createBackup, restoreBackup, compareSnapshots } = await load("recovery", "sqlite-rehearsal");
const dir = mkdtempSync(join(tmpdir(), "desk-check-"));
const file = join(dir, "source.sqlite"), copy = join(dir, "copy.sqlite"), archive = join(dir, "desk.pw");
const items = [{ id: "A1", name: "Sewing machine" }];
const passphrase = randomBytes(32).toString("hex");
function propose(local, proposed) {
  return invoke("desk_review", { local, expectedRevision:local.revision,
    feature:{ format:"desk-feature/1", base:local.returnMode, proposed } }).patch;
}
const apply = (db, patch) => db.run({op:"apply",desk:"library",patch});
const original = openLedger(file, items);
const initial = original.state().desks.library;
original.upgrade();
original.close();
await createBackup(file, archive, passphrase);
const first = openLedger(file, items);
const inspected = apply(first, propose(initial, "inspect")).desks.library;
const stale = propose(inspected, "shelf");
first.close();
restoreBackup(archive, copy, passphrase);
const second = openLedger(copy, items);
const restricted = apply(second, propose(initial, "quarantine")).desks.library;
assert.equal(restricted.target, inspected.target);
assert.equal(restricted.revision, inspected.revision);
assert.throws(() => second.review("library", stale), /stale/);
assert.throws(() => apply(second, stale), /stale/);
assert.deepEqual(second.state().desks.library, restricted);
second.close();
await assert.rejects(compareSnapshots(file, copy), /differ/);
console.log("Same target and revision, divergent rules. Both stale operations refused.");

function outcome(attempt, refusal) {
  try {
    attempt();
    return "allow";
  } catch (error) {
    if (!refusal || !(error instanceof Error) || error.message !== refusal) throw error;
    return "refuse";
  }
}

const duplicate = "Already on loan. Refresh the list before trying again.";
const storageFailure = new Error("Unexpected storage fault.");
assert.throws(() => outcome(() => { throw storageFailure; }, duplicate), error => error === storageFailure);

for (const mode of ["shelf","inspect","quarantine"]) {
  const db = openLedger(":memory:", items);
  const rule = db.state().desks.library;
  if (mode !== "shelf") apply(db, propose(rule, mode));
  const local = db.state().desks.library;
  const feature = { format:"desk-feature/1", base:mode, proposed:mode === "inspect" ? "shelf" : "inspect" };
  const prediction = invoke("desk_replay", { local, feature }).before;
  const lend = { op:"lend", desk:"library", item:"A1", borrower:"River", member:true };
  const run = (input, refusal) => outcome(() => db.run(input), refusal);
  const guest = run({ ...lend, member:false }, "This desk requires a verified member.");
  if (guest === "refuse") db.run(lend);
  const loan = db.state().items[0].loan;
  const ticket = {op:"return", desk:"workshop", item:"A1", loan};
  const doubleLoan = run(lend, duplicate);
  const otherReturn = run(ticket, "Take this return to the original lending counter for inspection.");
  if (otherReturn === "refuse") db.run({...ticket, desk:"library"});
  const immediateRelend = run(lend, "Awaiting inspection by library.");
  const held = Boolean(db.state().items[0].hold);
  const otherClear = held
    ? run({...ticket, op:"clear"}, "Only the lending desk can clear this inspection.") : null;
  const originClear = held ? run({...ticket, op:"clear", desk:"library"}) : null;
  const relend = immediateRelend === "allow" ? "allow" : run(lend);
  const lateReturn = run(ticket, "This return refers to an older loan. Keep the current loan.");
  assert.deepEqual(prediction, {guest, doubleLoan, otherReturn, immediateRelend, otherClear, originClear, relend, lateReturn});
  db.close();
}
console.log("Replay matched the real ledger for shelf, inspect and quarantine.");
