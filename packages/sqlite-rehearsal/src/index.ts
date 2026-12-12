import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { existsSync, linkSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
const [major, minor] = process.versions.node.split(".").map(Number);
if (major! < 22 || (major === 22 && minor! < 16)) {
  throw Error("SQLite backup requires Node 22.16 or later. Use Node 24 LTS.");
}
const { backup, DatabaseSync } = await import("node:sqlite");
if (!backup) throw Error("This Node build lacks SQLite backup. Use Node 24 LTS.");

// v1 has fixed KDF parameters. No cost or length fields come from an archive.
const magic = Buffer.from("PWSQ01");
const saltBytes = 16;
const nonceBytes = 12;
const tagBytes = 16;
const headerBytes = magic.length + saltBytes + nonceBytes;
const limit = 64 * 1024 * 1024;

function key(passphrase: string, salt: Buffer) {
  if (passphrase.trim().length < 12 || Buffer.byteLength(passphrase) > 1024) {
    throw Error("Use a passphrase of at least 12 characters and at most 1024 bytes.");
  }
  return scryptSync(passphrase, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
}

function seal(bytes: Buffer, version: number, passphrase: string) {
  const salt = randomBytes(saltBytes);
  const nonce = randomBytes(nonceBytes);
  const header = Buffer.concat([magic, salt, nonce]);
  const schema = Buffer.alloc(4);
  schema.writeInt32BE(version);
  const cipher = createCipheriv("aes-256-gcm", key(passphrase, salt), nonce);
  cipher.setAAD(header);
  return Buffer.concat([header, cipher.update(schema), cipher.update(bytes), cipher.final(), cipher.getAuthTag()]);
}

function open(bytes: Buffer, passphrase: string) {
  if (bytes.length <= headerBytes + tagBytes + 4 || !bytes.subarray(0, magic.length).equals(magic)) {
    throw Error("Unknown or incomplete archive.");
  }
  const header = bytes.subarray(0, headerBytes);
  const salt = header.subarray(magic.length, magic.length + saltBytes);
  const cipher = createDecipheriv("aes-256-gcm", key(passphrase, salt), header.subarray(-nonceBytes));
  cipher.setAAD(header);
  cipher.setAuthTag(bytes.subarray(-tagBytes));
  try {
    const clear = Buffer.concat([cipher.update(bytes.subarray(headerBytes, -tagBytes)), cipher.final()]);
    return { version: clear.readInt32BE(), database: clear.subarray(4) };
  } catch {
    throw Error("Authentication failed. Check the archive and passphrase.");
  }
}

function inspect(path: string): number {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    db.exec("PRAGMA trusted_schema=OFF");
    const rows = db.prepare("PRAGMA integrity_check").all();
    if (rows.length !== 1 || rows[0]?.integrity_check !== "ok" ||
        db.prepare("PRAGMA foreign_key_check").get()) throw Error("SQLite integrity check failed.");
    return Number(db.prepare("PRAGMA user_version").get()!.user_version);
  } finally { db.close(); }
}

function fresh(path: string) {
  if (["", "-wal", "-shm", "-journal"].some(suffix => existsSync(path + suffix))) {
    throw Error("Choose an empty destination without an existing database or journal.");
  }
}

function checkSize(file: string, maximum: number) {
  const stat = statSync(file);
  if (!stat.isFile() || !stat.size || stat.size > maximum) throw Error("Expected a small, nonempty local file.");
}

async function snapshot(source: string, copy: string) {
  const db = new DatabaseSync(source, { readOnly: true });
  try {
    if (Number(db.prepare("PRAGMA page_count").get()!.page_count) *
        Number(db.prepare("PRAGMA page_size").get()!.page_size) > limit) throw Error("Database too large.");
    await backup(db, copy);
  } finally { db.close(); }
  checkSize(copy, limit);
  const version = inspect(copy);
  return version;
}

// Compare SQLite's own fresh snapshots. Never emit row values or fingerprints.
// This is deliberately stricter than comparing counts or a logical dump.
export async function compareSnapshots(original: string, restored: string) {
  checkSize(original, limit);
  checkSize(restored, limit);
  const from = statSync(original, { bigint: true });
  const to = statSync(restored, { bigint: true });
  if (from.dev === to.dev && from.ino === to.ino) throw Error("Choose two independent databases.");
  const staging = mkdtempSync(join(dirname(restored), ".compare-"));
  try {
    const a = join(staging, "original.sqlite");
    const b = join(staging, "restored.sqlite");
    const version = await snapshot(original, a);
    if (await snapshot(restored, b) !== version || !readFileSync(a).equals(readFileSync(b))) {
      throw Error("Snapshots differ. Keep the original and check the archive and source versions.");
    }
    return version;
  } finally { rmSync(staging, { recursive: true, force: true }); }
}

function publish(source: string, destination: string) {
  try { linkSync(source, destination); }
  catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "EEXIST") throw Error("Destination already exists.");
    if (["ENOTSUP", "EOPNOTSUPP", "EPERM", "EXDEV", "ENOSYS"].includes(code ?? "")) {
      throw Error("Choose a private destination where hard links are supported and permitted.");
    }
    throw error;
  }
}

// An exclusive hard link publishes a complete file and fails if someone won the race.
// Staging is private, on the target volume and never supplied by the caller.
export async function createBackup(source: string, destination: string, passphrase: string) {
  checkSize(source, limit);
  fresh(destination);
  const staging = mkdtempSync(join(dirname(destination), ".snapshot-"));
  try {
    const copy = join(staging, "copy.sqlite");
    const version = await snapshot(source, copy);
    const file = join(staging, "sealed");
    writeFileSync(file, seal(readFileSync(copy), version, passphrase), { flag: "wx", mode: 0o600, flush: true });
    publish(file, destination);
    return version;
  } finally { rmSync(staging, { recursive: true, force: true }); }
}

export function restoreBackup(source: string, destination: string, passphrase: string) {
  fresh(destination);
  checkSize(source, limit + headerBytes + tagBytes + 4);
  const { database, version } = open(readFileSync(source), passphrase);
  const staging = mkdtempSync(join(dirname(destination), ".restore-"));
  try {
    const file = join(staging, "restored.sqlite");
    writeFileSync(file, database, { flag: "wx", mode: 0o600, flush: true });
    if (inspect(file) !== version) throw Error("Unexpected SQLite schema version.");
    fresh(destination);
    publish(file, destination);
    return version;
  } finally { rmSync(staging, { recursive: true, force: true }); }
}
