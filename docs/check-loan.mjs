import assert from "node:assert/strict";
import { validateProjectSchema } from "../packages/project-schema/dist/index.js";

const item = { id: "f1", label: "Item", type: "text", required: "yes" };
const library = {
  schemaVersion: 1, projectId: "p1", name: "Tool library", revision: 1,
  storage: { adapter: "sqlite", sqlite: { filename: "loans.sqlite" } },
  tables: [{ id: "t1", label: "Loans", fields: [
    item, { id: "f2", label: "Borrower", type: "text", required: true }
  ] }],
  forms: [{ id: "form1", label: "Check out", tableId: "t1",
    access: "coordinator", fieldIds: ["f1", "f2"] }],
  relations: [], views: [], actions: [], webhooks: []
};

const result = validateProjectSchema(library);
assert.equal(result.ok, false);
const error = result.diagnostics.find(d => d.path === "/tables/0/fields/0/required");
assert.ok(error);
console.log(error.path, error.message);
item.required = true;
assert.equal(validateProjectSchema(library).ok, true);
console.log("OK:", library.name);
