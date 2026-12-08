import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateProject, type PatchworkProject } from "../src/index.js";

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

  it("rejects malformed webhook URLs and URLs containing embedded credentials", () => {
    const malformed = loadVolunteerFixture();
    malformed.webhooks[0]!.url = "https://not a valid url";
    const r1 = validateProject(malformed);
    expect(r1.ok).toBe(false);
    if (!r1.ok) {
      expect(r1.diagnostics.some((d) => d.code === "INVALID_WEBHOOK_URL" && d.path === "/webhooks/0/url")).toBe(true);
    }

    const withCreds = loadVolunteerFixture();
    withCreds.webhooks[0]!.url = "https://user:secret@hooks.example.org/hook";
    const r2 = validateProject(withCreds);
    expect(r2.ok).toBe(false);
    if (!r2.ok) {
      expect(r2.diagnostics.some((d) => d.code === "WEBHOOK_EMBEDDED_CREDENTIALS")).toBe(true);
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
