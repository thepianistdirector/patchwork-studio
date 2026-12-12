import { spawnSync } from "node:child_process";
import { it, expect } from "vitest";
import { invoke, handle } from "../src/index.js";

const local = {
  format: "desk-design/1", target: "12345678-1234-4234-a234-123456789abc",
  revision: 4, membersOnly: true, returnMode: "quarantine"
};
const base = { ...local, revision: 1, returnMode: "shelf" };
const donor = { ...base, target: "12345678-1234-4234-a234-000000000000", membersOnly: false, returnMode: "inspect" };
const feature = { format: "desk-feature/1", base: "shelf", proposed: "inspect" };
const selection = { original: "shelf", donor, include: ["returnMode"] };
const args = { local, feature, expectedRevision: 4 };
const cli = (name: string, data: unknown) => spawnSync(process.execPath, ["dist/cli.js", name],
  { input: JSON.stringify(data), encoding: "utf8" });

it("exports a selective packet with no target or membership and rejects hidden fields", () => {
  const packet = invoke("desk_share", selection);
  expect(packet.feature).toEqual(feature);
  expect(packet.markdown).toContain("inspect");
  for (const secret of [donor.target, "membersOnly", "revision"]) expect(JSON.stringify(packet)).not.toContain(secret);
  expect(() => invoke("desk_share", { ...selection, include: ["membersOnly"] })).toThrow();
  expect(() => invoke("desk_share", { ...selection, donor: { ...donor, loans: ["River"] } })).toThrow();
  expect(() => invoke("desk_review", { ...args, feature: { ...feature, borrower: "River" } })).toThrow();
});

it("merges on an unchanged base, surfaces a divergent rule, and never silently adopts", () => {
  const automatic = invoke("desk_review", { ...args, local: base, expectedRevision: 1 });
  expect(automatic).toMatchObject({ outcome: "proposed", patch: { changes: { returnMode: "inspect" } } });
  expect(invoke("desk_review", args)).toMatchObject({ outcome: "conflict", patch: null });
  expect(invoke("desk_review", { ...args, resolution: "keep" })).toMatchObject({ outcome: "kept", patch: null });
  const adopted = invoke("desk_review", { ...args, resolution: "adopt" });
  expect(adopted.patch).toEqual({
    format: "desk-change/2", baseRevision: 4, baseReturnMode: "quarantine", target: local.target, changes: { returnMode: "inspect" }
  });
  expect(JSON.stringify(adopted.patch)).not.toContain("membersOnly");
  expect(local.returnMode).toBe("quarantine");
  expect(() => invoke("desk_review", { ...args, local: { ...local, revision: 5 }, resolution: "adopt" })).toThrow(/stale/);
  expect(invoke("desk_review", { ...args, local: { ...local, returnMode: "inspect" } }).outcome).toBe("unchanged");
});

it("can resume a CLI handoff over MCP and return the same decision as the callable API", async () => {
  const exported = cli("desk_share", selection);
  expect(exported.status).toBe(0);
  const input = { ...args, feature: JSON.parse(exported.stdout).feature };
  const expected = invoke("desk_review", input);
  const response = await handle(new Request("http://localhost/operations/desk_review", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input)
  }));
  expect(await response.json()).toEqual(expected);
  const messages = [
    { id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/list" },
    { id: 3, method: "tools/call", params: { name: "desk_review", arguments: input } },
    { id: 4, method: "tools/call", params: { name: "desk_apply", arguments: input } }
  ].map(x => JSON.stringify({ jsonrpc: "2.0", ...x }));
  const child = spawnSync(process.execPath, ["dist/mcp.js"], {
    input: messages.join("\n") + "\n", encoding: "utf8", timeout: 5000
  });
  expect(child.status).toBe(0);
  const results = child.stdout.trim().split("\n").map(line => JSON.parse(line));
  expect(results).toHaveLength(4);
  expect(results[0].result.protocolVersion).toBe("2025-06-18");
  expect(results[1].result.tools.map((t: { name: string }) => t.name)).toEqual(["desk_suggest", "desk_share", "desk_review", "desk_replay"]);
  expect(results[2].result.structuredContent).toEqual(expected);
  expect(results[3].error.code).toBe(-32602);
});

it("explains the effect of a counter's own policy on a fictional replay", () => {
  const result = invoke("desk_replay", { local, feature });
  expect(result).toMatchObject({ guest: "refuse", doubleLoan: "refuse", lateReturn: "refuse",
    otherCounter: { before: "take to origin", after: "hold for inspection" } });
  expect(invoke("desk_replay", { local: donor, feature }).guest).toBe("allow");
});

it("reports a bad CLI packet without printing any data", () => {
  const result = cli("desk_share", { ...selection, notes: "River" });
  expect(result.status).toBe(1);
  expect(result.stderr).not.toContain("River");
  expect(result.stdout).toBe("");
});

it("suggests a return rule locally, abstains on ambiguity and never exports free text", () => {
  const input = { goal: "Inspect each item before reuse for River" };
  const result = invoke("desk_suggest", input);
  expect(result.suggestion).toBe("inspect");
  expect(JSON.stringify(result)).not.toContain("River");
  expect(invoke("desk_suggest", { goal: "No inspection" }).suggestion).toBeNull();
  expect(invoke("desk_suggest", { goal: "Add colors" }).suggestion).toBeNull();
  expect(invoke("desk_suggest", { goal: "Solo en el mostrador original" }).suggestion).toBe("quarantine");
  expect(JSON.parse(cli("desk_suggest", input).stdout)).toEqual(result);
});

it("binds proposals to the reviewed mode and replays the actual holds before and after", () => {
  const patch = invoke("desk_review", { ...args, resolution: "adopt" }).patch;
  expect(patch).toMatchObject({format:"desk-change/2", baseReturnMode:"quarantine"});
  const result = invoke("desk_replay", {local, feature});
  expect(result).toMatchObject({
    before:{ otherReturn:"refuse", immediateRelend:"refuse", otherClear:"refuse", originClear:"allow", relend:"allow" },
    after:{ otherReturn:"allow", immediateRelend:"refuse", otherClear:"refuse", originClear:"allow", relend:"allow" }
  });
  expect(invoke("desk_replay", {local:base, feature})).toMatchObject({
    before:{ otherReturn:"allow", immediateRelend:"allow", otherClear:null, originClear:null }
  });
});
