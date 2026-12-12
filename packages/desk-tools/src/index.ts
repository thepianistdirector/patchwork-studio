// The only values that can cross the sharing boundary are enumerated modes.
const modes = ["shelf", "inspect", "quarantine"] as const;
type Mode = typeof modes[number];
const targetId = "^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$";
const mode = { type: "string", enum: modes };
const revision = { type: "integer", minimum: 1, maximum: Number.MAX_SAFE_INTEGER };
function object(properties: Record<string, unknown>, required = Object.keys(properties)) {
  return { type: "object", properties, required, additionalProperties: false };
}
const design = object({
  format: { const: "desk-design/1" }, target: { type: "string", pattern: targetId },
  revision, membersOnly: { type: "boolean" }, returnMode: mode
});
const feature = object({ format: { const: "desk-feature/1" }, base: mode, proposed: mode });

export const operations = [
  { name: "desk_share", description: "Select a return rule for sharing. Exclude the counter identity and records.",
    inputSchema: object({ original: mode, donor: design, include: { type: "array", items: { const: "returnMode" }, minItems: 1, maxItems: 1 } }) },
  { name: "desk_review", description: "Compare a local rule with the shared baseline. Return a proposal, never apply it.",
    inputSchema: object({ local: design, feature, expectedRevision: revision,
      resolution: { enum: ["keep", "adopt"] } }, ["local", "feature", "expectedRevision"]) },
  { name: "desk_replay", description: "Simulate a cross-counter return, a duplicate loan and a late return with fictional IDs.",
    inputSchema: object({ local: design, feature }) }
];

type Dict = Record<string, unknown>;
function fields(value: unknown, shape: ReturnType<typeof object>): Dict {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).some(k => !Object.hasOwn(shape.properties, k)) ||
      shape.required.some(k => !Object.hasOwn(value, k))) {
    throw Error("Check the required fields. Remove all records and extra properties.");
  }
  return value as Dict;
}
function rule(value: unknown): Mode {
  if (value === "shelf" || value === "inspect" || value === "quarantine") return value;
  throw Error("Choose shelf, inspect or quarantine.");
}
function readDesign(value: unknown) {
  const d = fields(value, design);
  if (d.format !== "desk-design/1" || typeof d.target !== "string" ||
      !new RegExp(targetId).test(d.target) || typeof d.membersOnly !== "boolean" ||
      typeof d.revision !== "number" || !Number.isSafeInteger(d.revision) || d.revision < 1) {
    throw Error("Expected a versioned counter design.");
  }
  return { target: d.target, revision: d.revision, membersOnly: d.membersOnly, mode: rule(d.returnMode) };
}

function share(input: Dict) {
  if (!Array.isArray(input.include) || input.include.length !== 1 || input.include[0] !== "returnMode") {
    throw Error("Only returnMode can be shared.");
  }
  const base = rule(input.original);
  const proposed = readDesign(input.donor).mode;
  if (base === proposed) throw Error("There is no improvement to share.");
  const packet = { format: "desk-feature/1", base, proposed };
  return {
    feature: packet,
    markdown: [
      "# Return rule", "", `Original rule: ${base}. Suggested rule: ${proposed}.`,
      "Keep local eligibility. Replay a second checkout and a return at the other counter.",
      "If the local rule has changed, ask the operator which behavior to keep.",
      "", "```json", JSON.stringify(packet, null, 2), "```"
    ].join("\n")
  };
}

function otherCounter(mode: Mode) {
  if (mode === "quarantine") return "take to origin";
  return mode === "inspect" ? "hold for inspection" : "put on shelf";
}

// A dry run on one fictional item. This has no access to the operational database.
function replay(local: ReturnType<typeof readDesign>, proposed: Mode) {
  let active: number | null = null;
  function lend(id: number, member: boolean) {
    if (active !== null || (local.membersOnly && !member)) return "refuse";
    active = id;
    return "allow";
  }
  function takeBack(id: number) {
    if (id !== active) return "refuse";
    active = null;
    return "accept";
  }
  const guest = lend(1, false);
  if (guest === "refuse") lend(1, true);
  const doubleLoan = lend(2, true);
  takeBack(1);
  lend(2, true);
  const lateReturn = takeBack(1);
  return { guest, doubleLoan, lateReturn, otherCounter: {
    before: otherCounter(local.mode), after: otherCounter(proposed)
  } };
}

export function invoke(name: string, data: unknown): Dict {
  const operation = operations.find(op => op.name === name);
  if (!operation) throw Error("Unknown operation.");
  const input = fields(data, operation.inputSchema);
  if (name === "desk_share") return share(input);
  const local = readDesign(input.local);
  const packet = fields(input.feature, feature);
  if (packet.format !== "desk-feature/1") throw Error("Unknown feature format.");
  const base = rule(packet.base), proposed = rule(packet.proposed);
  if (base === proposed) throw Error("Empty change.");
  if (name === "desk_replay") return replay(local, proposed);

  if (input.expectedRevision !== local.revision) throw Error("The design is stale. Fetch a fresh copy.");
  const decision = input.resolution;
  if (decision !== undefined && decision !== "adopt" && decision !== "keep") throw Error("Invalid resolution.");
  const diff = { base, local: local.mode, proposed };
  if (local.mode === proposed) return { outcome: "unchanged", diff, patch: null };
  if (decision === "keep") return { outcome: "kept", diff, patch: null };
  if (base !== local.mode && decision !== "adopt") return { outcome: "conflict", diff, patch: null };
  return { outcome: "proposed", diff, patch: {
    format: "desk-change/1", target: local.target, baseRevision: local.revision, changes: { returnMode: proposed }
  } };
}

// Fetch-compatible embedding boundary. No listener, credentials or filesystem access.
export async function handle(request: Request): Promise<Response> {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const match = /^\/operations\/(desk_[a-z]+)$/.exec(new URL(request.url).pathname);
  if (!match || !operations.some(op => op.name === match[1])) return new Response(null, { status: 404 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  try {
    const text = await request.text();
    if (text.length > 16384) return new Response(null, { status: 413 });
    return Response.json(invoke(match[1]!, JSON.parse(text)));
  } catch {
    return Response.json({ error: "Invalid packet or stale revision. Review the current design." }, { status: 400 });
  }
}
