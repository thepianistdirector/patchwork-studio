import Ajv2020Import, { type ErrorObject } from "ajv/dist/2020.js";
import { projectJsonSchema } from "./schema.js";
import type { PatchworkProject, SchemaDiagnostic, SchemaValidationResult } from "./types.js";

type Ajv2020Constructor = typeof Ajv2020Import.default;
const Ajv2020: Ajv2020Constructor = (
  typeof Ajv2020Import === "function"
    ? Ajv2020Import
    : (Ajv2020Import as unknown as { default: Ajv2020Constructor }).default
) as Ajv2020Constructor;

const ajv = new Ajv2020({
  allErrors: true,
  strict: true
});

ajv.addFormat("webhook-http-url", (value: string): boolean => {
  if (/\s/.test(value)) return false;
  if (!/^https?:\/\/[^/?#@]/.test(value)) return false;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
  if (!parsed.hostname) return false;
  if (parsed.username !== "" || parsed.password !== "") return false;
  return true;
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
