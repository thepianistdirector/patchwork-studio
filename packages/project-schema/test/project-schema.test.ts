import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  PROJECT_SCHEMA_VERSION,
  projectJsonSchema,
  validateProjectSchema,
  type PatchworkProject
} from "../src/index.js";

function makeValidVolunteerProject(): PatchworkProject {
  return {
    schemaVersion: 1,
    projectId: "proj_volunteer_01",
    name: "Community Volunteer Shifts",
    revision: 1,
    storage: {
      adapter: "sqlite",
      sqlite: {
        filename: "data/volunteer-shifts.sqlite"
      }
    },
    tables: [
      {
        id: "tbl_shifts",
        label: "Shifts",
        fields: [
          { id: "fld_shift_title", label: "Title", type: "text", required: true },
          { id: "fld_shift_capacity", label: "Capacity", type: "integer", required: true }
        ]
      },
      {
        id: "tbl_signups",
        label: "Signups",
        fields: [
          { id: "fld_signup_name", label: "Volunteer Name", type: "text", required: true },
          { id: "fld_signup_email", label: "Email", type: "email", required: true },
          {
            id: "fld_signup_status",
            label: "Status",
            type: "enum",
            required: true,
            options: ["pending", "confirmed"]
          }
        ]
      }
    ],
    relations: [
      {
        id: "rel_signup_shift",
        label: "Selected Shift",
        fromTableId: "tbl_signups",
        toTableId: "tbl_shifts",
        cardinality: "many-to-one",
        required: true
      }
    ],
    forms: [
      {
        id: "frm_public_signup",
        label: "Public Volunteer Signup",
        tableId: "tbl_signups",
        access: "anonymous",
        fieldIds: ["fld_signup_name", "fld_signup_email"],
        relationIds: ["rel_signup_shift"]
      }
    ],
    views: [
      {
        id: "vw_coordinator_signups",
        label: "Coordinator Signups",
        tableId: "tbl_signups",
        access: "coordinator",
        visibleFieldIds: ["fld_signup_name", "fld_signup_email", "fld_signup_status"],
        groupByRelationId: "rel_signup_shift"
      }
    ],
    actions: [
      {
        id: "act_confirm_signup",
        label: "Confirm Signup",
        kind: "confirm-signup",
        targetTableId: "tbl_signups",
        shiftRelationId: "rel_signup_shift",
        statusFieldId: "fld_signup_status",
        capacityFieldId: "fld_shift_capacity",
        confirmationText: "Confirm this volunteer for the selected shift?"
      }
    ],
    webhooks: [
      {
        id: "wh_signup_confirmed",
        label: "Notify Coordinator Channel",
        event: "signup.confirmed",
        url: "https://hooks.example.org/volunteer-confirmed",
        enabled: true,
        secretEnvVar: "PATCHWORK_WEBHOOK_SECRET"
      }
    ]
  };
}

describe("@patchwork-studio/project-schema", () => {
  it("exports a JSON Schema 2020-12 root document", () => {
    expect(PROJECT_SCHEMA_VERSION).toBe(1);
    expect(projectJsonSchema.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
    expect(projectJsonSchema.type).toBe("object");
  });

  it("accepts a valid volunteer signup project using SQLite storage", () => {
    const result = validateProjectSchema(makeValidVolunteerProject());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.project.projectId).toBe("proj_volunteer_01");
      expect(result.project.storage.adapter).toBe("sqlite");
    }
  });

  it("accepts a valid project configured with the external Postgres storage adapter", () => {
    const project = makeValidVolunteerProject();
    project.storage = {
      adapter: "postgres",
      postgres: {
        connectionStringEnvVar: "DATABASE_URL",
        schema: "public"
      }
    };

    const result = validateProjectSchema(project);
    expect(result.ok).toBe(true);
  });

  it("rejects unknown schemaVersion with structured diagnostics", () => {
    const project = { ...makeValidVolunteerProject(), schemaVersion: 2 };
    const result = validateProjectSchema(project);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.diagnostics.length).toBeGreaterThan(0);
      expect(result.diagnostics.some((d) => d.path === "/schemaVersion")).toBe(true);
      expect(result.diagnostics.every((d) => d.code.length > 0 && d.message.length > 0)).toBe(true);
    }
  });

  it("rejects missing stable opaque IDs on tables, fields, relations, forms, views, actions, and webhooks", () => {
    const cases: Array<{ expectedPath: string; mutate: (p: Record<string, any>) => void }> = [
      { expectedPath: "/tables/0", mutate: (p) => { delete p.tables[0].id; } },
      { expectedPath: "/tables/0/fields/0", mutate: (p) => { delete p.tables[0].fields[0].id; } },
      { expectedPath: "/relations/0", mutate: (p) => { delete p.relations[0].id; } },
      { expectedPath: "/forms/0", mutate: (p) => { delete p.forms[0].id; } },
      { expectedPath: "/views/0", mutate: (p) => { delete p.views[0].id; } },
      { expectedPath: "/actions/0", mutate: (p) => { delete p.actions[0].id; } },
      { expectedPath: "/webhooks/0", mutate: (p) => { delete p.webhooks[0].id; } }
    ];

    for (const { expectedPath, mutate } of cases) {
      const candidate = makeValidVolunteerProject();
      mutate(candidate);
      const result = validateProjectSchema(candidate);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(
          result.diagnostics.some(
            (d) =>
              d.path === expectedPath &&
              d.code === "SCHEMA_REQUIRED" &&
              d.message.includes("id")
          )
        ).toBe(true);
      }
    }
  });

  it("rejects invalid opaque IDs, unsupported webhook events, and malformed webhook URLs", () => {
    const badId = makeValidVolunteerProject();
    badId.tables[0]!.id = "has spaces";
    expect(validateProjectSchema(badId).ok).toBe(false);

    const badWebhookEvent = makeValidVolunteerProject();
    badWebhookEvent.webhooks[0]!.event = "arbitrary.code" as never;
    expect(validateProjectSchema(badWebhookEvent).ok).toBe(false);

    const queryWebhook = makeValidVolunteerProject();
    queryWebhook.webhooks[0]!.url = "https://hooks.example.org?event=signup";
    expect(validateProjectSchema(queryWebhook).ok).toBe(true);

    for (const badUrl of [
      "https://?",
      "https:///no-host",
      "https://hooks.example.org:99999",
      "https://[abc]/",
      "https://user:pass@hooks.example.org/hook",
      "https://not a url"
    ]) {
      const candidate = makeValidVolunteerProject();
      candidate.webhooks[0]!.url = badUrl;
      const result = validateProjectSchema(candidate);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.diagnostics.some((d) => d.path === "/webhooks/0/url")).toBe(true);
      }
    }
  });

  it("can be imported by package name in plain Node ESM after build", () => {
    const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
    const stdout = execFileSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        [
          "import { PROJECT_SCHEMA_VERSION, projectJsonSchema, validateProjectSchema } from '@patchwork-studio/project-schema';",
          "if (PROJECT_SCHEMA_VERSION !== 1 || projectJsonSchema.type !== 'object') process.exit(2);",
          "const bad = validateProjectSchema({});",
          "if (bad.ok !== false || !Array.isArray(bad.diagnostics) || bad.diagnostics.length === 0) process.exit(3);",
          "console.log('NODE_ESM_OK');"
        ].join(" ")
      ],
      { cwd: pkgDir, encoding: "utf8" }
    );
    expect(stdout.trim()).toBe("NODE_ESM_OK");
  });

  it("rejects sqlite storage config when postgres adapter is selected without postgres block", () => {
    const mismatch: Record<string, unknown> = {
      ...makeValidVolunteerProject(),
      storage: {
        adapter: "postgres",
        sqlite: { filename: "wrong.sqlite" }
      }
    };
    expect(validateProjectSchema(mismatch).ok).toBe(false);
  });
});
