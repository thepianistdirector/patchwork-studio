import { it, expect, vi } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, readdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createBackup } from "../src/index.js";

vi.mock("node:fs", async original => ({
  ...await original<typeof import("node:fs")>(),
  linkSync() { throw Object.assign(new Error("No support"), {code:"ENOTSUP"}); }
}));

it("explains why exclusive publication failed and leaves no partial archive", async () => {
  const dir = mkdtempSync(join(tmpdir(), "link-"));
  const source = join(dir, "test.sqlite");
  const db = new DatabaseSync(source);
  db.exec("CREATE TABLE items(id INTEGER)");
  db.close();
  await expect(createBackup(source, join(dir, "test.pw"), randomBytes(16).toString("hex")))
    .rejects.toThrow(/hard links/);
  expect(readdirSync(dir)).toEqual(["test.sqlite"]);
});
