import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  validateProject,
  validateProjectSchema,
  validateProjectSemantics,
  type PatchworkProject
} from "../src/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturePath = resolve(__dirname, "../fixtures/volunteer-shifts.project.json");

function loadVolunteerFixture(): PatchworkProject {
  return JSON.parse(readFileSync(fixturePath, "utf8")) as PatchworkProject;
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object") {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

describe("validateProject (schema + semantic validation)", () => {
  it("validates the canonical fictional volunteer-shifts fixture cleanly without mutating input", () => {
    const fixture = deepFreeze(loadVolunteerFixture());
    const result = validateProject(fixture);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.project.projectId).toBe("proj_volunteer_shifts_demo");
    }
  });

  it("detects duplicate opaque IDs across tables and fields", () => {
    const project = loadVolunteerFixture();
    project.tables[1]!.fields[0]!.id = project.tables[0]!.fields[0]!.id;

    const result = validateProject(project);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.diagnostics.some((d) => d.code === "DUPLICATE_ID" && d.path === "/tables/1/fields/0/id")).toBe(true);
    }
  });

  it("detects dangling table, field, and relation references in forms, views, and actions", () => {
    const project = loadVolunteerFixture();
    project.forms[0]!.fieldIds.push("fld_missing");
    project.views[0]!.groupByRelationId = "rel_missing";
    project.actions[0]!.capacityFieldId = "fld_wrong_cap";

    const result = validateProject(project);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = result.diagnostics.map((d) => d.code);
      expect(codes).toContain("DANGLING_FIELD_REF");
      expect(codes).toContain("DANGLING_RELATION_REF");
      expect(result.diagnostics.some((d) => d.path === "/actions/0/capacityFieldId")).toBe(true);
    }
  });

  it("detects self-referential and multi-hop circular relations", () => {
    const selfCycle = loadVolunteerFixture();
    selfCycle.relations.push({
      id: "rel_self",
      label: "Self Loop",
      fromTableId: "tbl_shifts",
      toTableId: "tbl_shifts",
      cardinality: "many-to-one",
      required: false
    });
    const r1 = validateProject(selfCycle);
    expect(r1.ok).toBe(false);
    if (!r1.ok) {
      expect(r1.diagnostics.some((d) => d.code === "CIRCULAR_RELATION")).toBe(true);
    }

    const multiHop = loadVolunteerFixture();
    multiHop.relations.push({
      id: "rel_back_to_signups",
      label: "Back Loop",
      fromTableId: "tbl_shifts",
      toTableId: "tbl_signups",
      cardinality: "many-to-one",
      required: false
    });
    const r2 = validateProject(multiHop);
    expect(r2.ok).toBe(false);
    if (!r2.ok) {
      expect(r2.diagnostics.some((d) => d.code === "CIRCULAR_RELATION")).toBe(true);
    }
  });

  it("rejects confirm-signup action when status field is not pending/confirmed enum or capacity is not integer", () => {
    const project = loadVolunteerFixture();
    project.actions[0]!.statusFieldId = "fld_signup_name";
    project.actions[0]!.capacityFieldId = "fld_shift_title";

    const result = validateProject(project);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.diagnostics.filter((d) => d.code === "INVALID_ACTION_FIELD_TYPE").length).toBe(2);
    }
  });

  it("reports structured webhook URL diagnostics from the semantic pass", () => {
    const malformed = loadVolunteerFixture();
    malformed.webhooks[0]!.url = "https://not a valid url";
    expect(validateProjectSemantics(malformed)).toContainEqual(
      expect.objectContaining({ code: "INVALID_WEBHOOK_URL", path: "/webhooks/0/url" })
    );
    expect(validateProject(malformed).ok).toBe(false);

    const withCreds = loadVolunteerFixture();
    withCreds.webhooks[0]!.url = "https://user:secret@hooks.example.org/hook";
    expect(validateProjectSemantics(withCreds)).toContainEqual(
      expect.objectContaining({ code: "WEBHOOK_EMBEDDED_CREDENTIALS", path: "/webhooks/0/url" })
    );
    expect(validateProject(withCreds).ok).toBe(false);
  });

  it("schema format and semantic pass agree on every webhook URL", () => {
    const cases = [
      "https://hooks.example.org/signup",
      "http://localhost:8080/hook",
      "https://hooks.example.org?event=signup",
      "http:/hooks.example.org/hook",
      "https://hooks.example.org/a b",
      "https://user@hooks.example.org/hook",
      "ftp://hooks.example.org/hook",
      "https://?x"
    ];
    for (const url of cases) {
      const project = loadVolunteerFixture();
      project.webhooks[0]!.url = url;
      const schemaOk = validateProjectSchema(project).ok;
      const semanticOk = !validateProjectSemantics(project).some((d) => d.path === "/webhooks/0/url");
      expect({ url, semanticOk }).toEqual({ url, semanticOk: schemaOk });
    }
  });

  it("still surfaces schema errors for unknown schemaVersion before semantic checks", () => {
    const badVersion = { ...loadVolunteerFixture(), schemaVersion: 99 };
    const result = validateProject(badVersion);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.diagnostics.some((d) => d.path === "/schemaVersion")).toBe(true);
    }
  });
});
