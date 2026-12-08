import Ajv2020Import, { type ErrorObject } from "ajv/dist/2020.js";
import { projectJsonSchema } from "./schema.js";
import type { PatchworkProject, SchemaDiagnostic, SchemaValidationResult } from "./types.js";

const Ajv2020 = Ajv2020Import as unknown as typeof Ajv2020Import.default;

const ajv = new Ajv2020({
  allErrors: true,
  strict: true
});

const validateFn = ajv.compile<PatchworkProject>(projectJsonSchema);

function mapAjvError(error: ErrorObject): SchemaDiagnostic {
  const path = error.instancePath === "" ? "/" : error.instancePath;
  return {
    code: `SCHEMA_${error.keyword.toUpperCase()}`,
    path,
    message: error.message ?? `Schema validation failed (${error.keyword})`
  };
}

export function validateProjectSchema(input: unknown): SchemaValidationResult {
  if (validateFn(input)) {
    return {
      ok: true,
      project: input
    };
  }

  const diagnostics = (validateFn.errors ?? []).map(mapAjvError);
  return {
    ok: false,
    diagnostics:
      diagnostics.length > 0
        ? diagnostics
        : [{ code: "SCHEMA_INVALID", path: "/", message: "Project definition failed schema validation" }]
  };
}
