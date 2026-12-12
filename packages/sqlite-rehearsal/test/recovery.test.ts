import { it, expect } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createBackup, restoreBackup } from "../src/index.js";

const secret = () => randomBytes(32).toString("hex");
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "restore-"));
  const file = join(root, "stock.sqlite");
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE loans(item TEXT PRIMARY KEY, borrower TEXT);
    INSERT INTO loans VALUES ('A1','River');
    ALTER TABLE loans ADD COLUMN label TEXT DEFAULT 'Sewing machine';
    CREATE TABLE history(item TEXT, action TEXT);
    INSERT INTO history VALUES ('A1','loan');
    PRAGMA user_version=2;
  `);
  db.close();
  return { file, root, pack: join(root, "desk.pw"), target: join(root, "new.sqlite"), pass: secret() };
}

it("reopens upgraded data and history on another path and still rejects a second loan", async () => {
  const { file, pack, pass } = fixture();
  const bytes = readFileSync(file);
  await createBackup(file, pack, pass);
  expect(readFileSync(file)).toEqual(bytes);
  const target = join(mkdtempSync(join(tmpdir(), "other-")), "copy.sqlite");
  expect(restoreBackup(pack, target, pass)).toBe(2);
  const reopened = new DatabaseSync(target);
  expect(reopened.prepare("PRAGMA user_version").get()?.user_version).toBe(2);
  expect(reopened.prepare("SELECT * FROM loans").get()).toEqual({
    item: "A1", borrower: "River", label: "Sewing machine"
  });
  expect(reopened.prepare("SELECT * FROM history").all()).toEqual([{ item: "A1", action: "loan" }]);
  expect(() => reopened.exec("INSERT INTO loans(item,borrower) VALUES ('A1','Ash')")).toThrow(/UNIQUE/);
  reopened.close();
});

it("leaves no new file on damaged archives or wrong passphrases", async () => {
  const { root, file, pack, target, pass } = fixture();
  await createBackup(file, pack, pass);
  expect(() => restoreBackup(pack, target, secret())).toThrow();
  expect(existsSync(target)).toBe(false);
  const data = readFileSync(pack);
  data[50] = data[50]! ^ 1;
  writeFileSync(pack, data);
  expect(() => restoreBackup(pack, target, pass)).toThrow();
  expect(readdirSync(root).sort()).toEqual(["desk.pw", "stock.sqlite"]);
});

it("never replaces an existing archive, target or its journal", async () => {
  const { file, pack, target, pass } = fixture();
  await createBackup(file, pack, pass);
  const original = readFileSync(pack);
  await expect(createBackup(file, pack, pass)).rejects.toThrow();
  expect(readFileSync(pack)).toEqual(original);
  const bytes = readFileSync(file);
  expect(() => restoreBackup(pack, file, pass)).toThrow();
  expect(readFileSync(file)).toEqual(bytes);
  writeFileSync(target + "-wal", "hold");
  expect(() => restoreBackup(pack, target, pass)).toThrow();
  expect(existsSync(target)).toBe(false);
});

it("keeps both input and records out of CLI output and the encrypted file", () => {
  const { file, pack, pass, target } = fixture();
  const run = (args: string[], input: string) => spawnSync(process.execPath, ["dist/cli.js", ...args], { input });
  expect(run(["create", file, pack], "").status).not.toBe(0);
  const create = run(["create", file, pack], pass + "\n");
  expect(create.status).toBe(0);
  const restore = run(["restore", pack, target], pass);
  expect(restore.status).toBe(0);
  for (const data of [readFileSync(pack), create.stdout, create.stderr, restore.stdout, restore.stderr]) {
    expect(data.includes(pass)).toBe(false);
    expect(data.includes("River")).toBe(false);
  }
});

it("refuses invalid or missing databases before creating an archive", async () => {
  const { root, pack, pass } = fixture();
  const missing = join(root, "missing");
  await expect(createBackup(missing, pack, pass)).rejects.toThrow();
  expect(existsSync(missing)).toBe(false);
  writeFileSync(missing, "not a database");
  await expect(createBackup(missing, pack, pass)).rejects.toThrow();
  expect(existsSync(pack)).toBe(false);
});

it("includes committed WAL pages and omits an uncommitted change", async () => {
  const { file, pack, pass, target } = fixture();
  const db = new DatabaseSync(file);
  try {
    db.exec("PRAGMA journal_mode=WAL; INSERT INTO history VALUES ('A1','check'); BEGIN; DELETE FROM loans");
    await createBackup(file, pack, pass);
    db.exec("ROLLBACK");
  } finally { db.close(); }
  restoreBackup(pack, target, pass);
  const reopened = new DatabaseSync(target);
  expect(reopened.prepare("SELECT count(*) AS n FROM history").get()?.n).toBe(2);
  expect(reopened.prepare("SELECT borrower FROM loans").get()?.borrower).toBe("River");
  expect(spawnSync(process.execPath, ["dist/cli.js", "compare", file, target]).status).toBe(0);
  reopened.close();
});

it("refuses a snapshot with broken foreign keys and leaves no staging directory", async () => {
  const { file, pack, pass, root } = fixture();
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys=OFF; CREATE TABLE child(ref TEXT REFERENCES loans(item)); INSERT INTO child VALUES ('absent')");
  db.close();
  await expect(createBackup(file, pack, pass)).rejects.toThrow(/integrity/);
  expect(readdirSync(root)).toEqual(["stock.sqlite"]);
});

it("compares independent snapshots and catches a changed borrower with the same row count", async () => {
  const { file, pack, pass, target } = fixture();
  await createBackup(file, pack, pass);
  restoreBackup(pack, target, pass);
  const compare = (copy: string) => spawnSync(process.execPath, ["dist/cli.js", "compare", file, copy], { encoding: "utf8" });
  const good = compare(target);
  expect(good.status).toBe(0);
  expect(good.stdout).toMatch(/Snapshots match/);
  expect(compare(file).status).not.toBe(0);
  const db = new DatabaseSync(target);
  db.exec("UPDATE loans SET borrower='Ash'");
  db.close();
  const before = [file, target].map(path => readFileSync(path));
  const changed = compare(target);
  expect(changed.status).not.toBe(0);
  expect(changed.stderr).toMatch(/differ/);
  expect(changed.stdout + changed.stderr).not.toMatch(/River|Ash|A1|Sewing/);
  expect([file, target].map(path => readFileSync(path))).toEqual(before);
});

it("explains the backup API minimum on an older Node", () => {
  const result = spawnSync(process.execPath, ["--input-type=module", "-e",
    "Object.defineProperty(process.versions,'node',{value:'22.15.0'});await import('./dist/cli.js')"], {encoding:"utf8"});
  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain("22.16");
});
