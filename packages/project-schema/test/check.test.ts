import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { checkProject, validateProjectSchema, validateProjectSemantics, volunteerFixture,
  type PatchworkProject } from "../src/index.js";
import { webhookUrlProblem } from "../src/webhook-url.js";

function load(): PatchworkProject {
  return JSON.parse(readFileSync(volunteerFixture, "utf8"));
}

it("ships an editable, valid example with unique IDs and disabled example hooks", () => {
  const p = load();
  expect(validateProjectSchema(p).ok).toBe(true);
  expect(checkProject(p)).toEqual({ ok: true, diagnostics: [] });
  const ids = [p.projectId, ...p.tables.flatMap(t => t.fields.map(f => f.id)),
    ...[...p.tables, ...p.relations, ...p.forms, ...p.views, ...p.actions, ...p.webhooks].map(x => x.id)];
  expect(new Set(ids).size).toBe(ids.length);
  expect(p.webhooks.map(w => w.event).sort()).toEqual(["signup.confirmed", "signup.created"]);
  for (const w of p.webhooks) {
    expect(w.enabled).toBe(false);
    expect(new URL(w.url).hostname).toBe("example.org");
  }
});

it.each([null, "bad", {}])("rejects malformed input %j", value => {
  const result = checkProject(value);
  expect(result.ok).toBe(false);
  expect(result.diagnostics.length).toBeGreaterThan(0);
});

const broken = [
  ["/relations/0/fromTableId", "RELATION_SOURCE", "missing"],
  ["/relations/0/toTableId", "RELATION_TARGET", "missing"],
  ["/forms/0/tableId", "FORM_TABLE", "missing"],
  ["/forms/0/fieldIds/0", "FORM_FIELD", "fld_shift_title"],
  ["/forms/0/relationIds/0", "FORM_RELATION", "missing"],
  ["/views/0/tableId", "VIEW_TABLE", "missing"],
  ["/views/0/visibleFieldIds/0", "VIEW_FIELD", "fld_shift_title"],
  ["/views/0/filters/0/fieldId", "FILTER_FIELD", "fld_shift_title"],
  ["/views/0/sort/fieldId", "SORT_FIELD", "missing"],
  ["/views/0/groupByRelationId", "GROUP_RELATION", "missing"],
  ["/actions/0/targetTableId", "ACTION_TABLE", "missing"],
  ["/actions/0/shiftRelationId", "ACTION_RELATION", "missing"],
  ["/actions/0/statusFieldId", "STATUS_FIELD", "missing"],
  ["/actions/0/statusFieldId", "STATUS_TYPE", "fld_signup_name"],
  ["/actions/0/capacityFieldId", "CAPACITY_FIELD", "fld_signup_name"],
  ["/actions/0/capacityFieldId", "CAPACITY_TYPE", "fld_shift_title"],
  ["/tables/1/label", "DUPLICATE_TABLE_LABEL", " shifts "],
  ["/tables/0/fields/1/label", "DUPLICATE_FIELD_LABEL", " SHIFT TITLE "],
  ["/tables/1/fields/4/options/2", "EMPTY_OPTION", "  "],
  ["/tables/1/fields/4/options/2", "DUPLICATE_OPTION", " Pending "],
  ["/webhooks/0/secretEnvVar", "INVALID_ENV_NAME", "AB"],
  ["/webhooks/0/secretEnvVar", "INVALID_ENV_NAME", "A".repeat(65)],
  ["/webhooks/0/url", "WEBHOOK_HTTPS", "http://example.org"],
  ["/webhooks/0/url", "WEBHOOK_HTTPS", "http://localhost.example.org"],
  ["/webhooks/0/url", "SCHEMA_FORMAT", "https://user:pass@example.org"],
  ["/name", "EMBEDDED_SECRET", "Notes: Bearer fictional"],
  ["/tables/0/fields/0/helpText", "EMBEDDED_SECRET", "-----BEGIN PRIVATE KEY-----"]
];

it.each(broken)("reports %s as %s", (path, code, value) => {
  const p = load();
  const keys = path!.slice(1).split("/");
  const key = keys.pop()!;
  const parent = keys.reduce((obj, k) => Reflect.get(obj, k), p as object);
  Reflect.set(parent, key, value);
  expect(checkProject(p).diagnostics).toContainEqual(expect.objectContaining({ path, code }));
});

it("flags the second ID and tells the editor where the first one is", () => {
  const p = load();
  p.webhooks[1]!.id = p.projectId;
  expect(checkProject(p).diagnostics).toEqual([
    { code: "DUPLICATE_ID", path: "/webhooks/1/id", message: expect.stringContaining("/projectId") }
  ]);
});

it("checks the starting table of every relation reference", () => {
  const p = load();
  p.tables.push({ id: "other", label: "Other", fields: [
    { id: "other_field", label: "Title", type: "text", required: true }
  ] });
  p.relations[0]!.fromTableId = "other";
  expect(checkProject(p).diagnostics.map(d => d.code)).toEqual([
    "FORM_RELATION_SOURCE", "GROUP_RELATION_SOURCE", "GROUP_RELATION_SOURCE", "ACTION_RELATION_SOURCE"
  ]);
});

it.each(["10.1.2.3", "127.1", "172.31.0.1", "192.168.1.2", "169.254.1.2", "0.0.0.0",
  "[::1]", "[::]", "[fe80::1]", "[fd00::1]", "[fc00::1]", "[::ffff:127.0.0.1]"])(
  "rejects non-public %s", host => {
    const p = load();
    p.webhooks[0]!.url = `https://${host}/signup`;
    expect(checkProject(p).diagnostics).toEqual([
      expect.objectContaining({ code: "WEBHOOK_ADDRESS", path: "/webhooks/0/url" })
    ]);
  });

it("allows plain HTTP only for a disabled localhost hook", () => {
  const p = load();
  p.webhooks[0]!.url = "http://localhost:3000";
  expect(checkProject(p).ok).toBe(true);
  p.webhooks[0]!.enabled = true;
  expect(checkProject(p).ok).toBe(false);
});

it("checks events even when the semantic pass runs directly", () => {
  const p = load();
  Object.assign(p.webhooks[0]!, { event: "unsupported" });
  expect(validateProjectSemantics(p)).toContainEqual(
    expect.objectContaining({ code: "WEBHOOK_EVENT", path: "/webhooks/0/event" }));
});

it("does not confuse an @ in the path with credentials", () => {
  expect(webhookUrlProblem("https:///path/@")).toBe("hostname");
});

it("handles long acyclic chains without recursive traversal", () => {
  const p = load();
  for (let i = 0; i < 12000; i++) {
    p.tables.push({ id: "t"+i, label: "Table "+i, fields: [
      { id: "f"+i, label: "Title", type: "text", required: true }
    ] });
    if (i) p.relations.push({ id: "r"+i, label: "Next", fromTableId: "t"+(i-1),
      toTableId: "t"+i, cardinality: "many-to-one", required: true });
  }
  expect(validateProjectSemantics(p)).toEqual([]);
});

it.each(["https://localhost", "https://localhost."])("blocks active loopback %s", url => {
  const p = load();
  Object.assign(p.webhooks[0]!, { url, enabled: true });
  expect(checkProject(p).diagnostics).toContainEqual(expect.objectContaining({ code: "WEBHOOK_ADDRESS" }));
});

it("never echoes embedded secrets, including on a malformed file", () => {
  const result = checkProject({ "bad~/key": "Bearer invented" });
  expect(result.diagnostics[0]?.path).toBe("/bad~0~1key");
  expect(JSON.stringify(result)).not.toContain("invented");
});

it("accepts a public HTTPS hook using an environment name", () => {
  const p = load();
  p.webhooks[0]!.enabled = true;
  expect(checkProject(p).ok).toBe(true);
});

it("distinguishes a duplicate option from an empty one even when caught by the schema", () => {
  for (const [value, code] of [["pending", "DUPLICATE_OPTION"], ["", "EMPTY_OPTION"]]) {
    const p = load();
    const field = p.tables[1]!.fields[4]!;
    if (field.type !== "enum") throw new Error("Expected status");
    field.options[2] = value!;
    expect(checkProject(p).diagnostics).toContainEqual(expect.objectContaining({
      code, path: "/tables/1/fields/4/options/2"
    }));
  }
});
