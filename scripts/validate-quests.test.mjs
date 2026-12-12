import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const catalog = JSON.parse(readFileSync("tanduna/quests.json", "utf8"));
const plan = readFileSync("tanduna/quarter-plan.json", "utf8");
for (const [reason, copy, data] of [
  ["missing plan", null, catalog],
  ["invalid JSON", "{", catalog],
  ["invalid waves", '{"waves":{}}', catalog],
  ["invalid quest list", '{"waves":[{"quests":{}}]}', catalog],
  ["missing catalog waves", plan, {...catalog, waves:null}],
  ["invalid field type", plan, {...catalog, quests: [...catalog.quests,{status:"open", first_step:1}]}]
]) {
  test("reports " + reason + " without a stack trace", () => {
    const cwd = mkdtempSync(join(tmpdir(), "quest-check-"));
    mkdirSync(join(cwd, "tanduna"));
    writeFileSync(join(cwd, "tanduna/quests.json"), JSON.stringify(data));
    if (copy !== null) writeFileSync(join(cwd, "tanduna/quarter-plan.json"), copy);
    const result = spawnSync(process.execPath, [resolve("scripts/validate-quests.mjs")], {cwd,encoding:"utf8"});
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^ERROR:/);
    assert.doesNotMatch(result.stderr, /\n\s+at /);
  });
}

test("list benchmarks and privacy checks have their required contracts", () => {
  const needs = id => catalog.quests.find(q => q.id === id).depends_on;
  assert(needs("PS-Q95").includes("PS-Q25"));
  assert(needs("PS-Q71").includes("PS-Q33"));
  assert(needs("PS-Q71").includes("PS-Q68"));
});

test("public waitlisting follows the storage transition and role-aware exports follow the runtime", () => {
  const guide = readFileSync("docs/quests.md", "utf8");
  for (const [id, dep] of [["PS-Q43", "PS-Q65"], ["PS-Q56", "PS-Q70"]]) {
    const quest = catalog.quests.find(q => q.id === id);
    assert(quest.depends_on.includes(dep), id + " needs " + dep);
    const row = guide.split("\n").find(line => line.startsWith("| [" + id.slice(3) + "]"));
    assert.equal(row.split("|")[3].trim(), quest.depends_on.map(key => key.slice(3)).join(", "));
  }
});
