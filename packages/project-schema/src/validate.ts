import Ajv2020Import, { type ErrorObject } from "ajv/dist/2020.js";
import { projectJsonSchema } from "./schema.js";
import { webhookUrlProblem } from "./webhook-url.js";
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

ajv.addFormat("webhook-http-url", (value: string): boolean => webhookUrlProblem(value) === null);

const validateFn = ajv.compile<PatchworkProject>(projectJsonSchema);

function mapAjvError(error: ErrorObject): SchemaDiagnostic {
  const path = error.instancePath === "" ? "/" : error.instancePath;
  if (path.endsWith("/options") && error.keyword === "uniqueItems") {
    const index = Math.max(error.params.i, error.params.j);
    return { code: "DUPLICATE_OPTION", path: path + "/" + index, message: "Choose a distinct option name." };
  }
  if (/\/options\/\d+$/.test(path) && error.keyword === "minLength") {
    return { code: "EMPTY_OPTION", path, message: "Give this option a name." };
  }
  if (path.endsWith("/secretEnvVar") && error.keyword === "pattern") {
    return { code: "INVALID_ENV_NAME", path, message: "Use the name of an environment variable." };
  }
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
