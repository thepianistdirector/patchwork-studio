export const PROJECT_SCHEMA_VERSION = 1 as const;
export const projectJsonSchema: Record<string, unknown> = {};

export function validateProjectSchema(_input: unknown): {
  ok: boolean;
  project?: unknown;
  diagnostics?: Array<{ code: string; path: string; message: string }>;
} {
  return {
    ok: false,
    diagnostics: [{ code: "NOT_IMPLEMENTED", path: "/", message: "Schema validator not implemented" }]
  };
}
