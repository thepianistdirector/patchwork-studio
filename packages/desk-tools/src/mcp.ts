import { createInterface } from "node:readline";
import { invoke, operations } from "./index.js";

const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
let ready = false;
let initialized = false;

function receive(line: string) {
  let request;
  try { request = JSON.parse(line); }
  catch { return { id: null, error: { code: -32700, message: "Invalid JSON." } }; }
  if (!request || request.jsonrpc !== "2.0" || typeof request.method !== "string") {
    return { id: null, error: { code: -32600, message: "Invalid request." } };
  }
  const { id, method, params } = request;
  if (id === undefined) {
    if (method === "notifications/initialized" && initialized) ready = true;
    return;
  }
  if (typeof id !== "string" && typeof id !== "number") {
    return { id: null, error: { code: -32600, message: "Invalid ID." } };
  }
  const fail = (code: number, message: string) => ({ id, error: { code, message } });
  if (method === "ping") return { id, result: {} };
  if (method === "initialize" && !initialized) {
    initialized = true;
    return { id, result: {
      protocolVersion: versions.includes(params?.protocolVersion) ? params.protocolVersion : versions[0],
      capabilities: { tools: {} }, serverInfo: { name: "patchwork-desk-tools", version: "0.1.0" }
    } };
  }
  if (!ready) return fail(-32600, "Initialize the session first.");
  if (method === "tools/list") {
    return { id, result: { tools: operations.map(op => ({
      ...op, annotations: { readOnlyHint: true, openWorldHint: false }
    })) } };
  }
  if (method !== "tools/call") return fail(-32601, "Unknown method.");
  if (!operations.some(op => op.name === params?.name)) return fail(-32602, "Unknown tool.");
  try {
    const result = invoke(params.name, params.arguments);
    return { id, result: { structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }] } };
  } catch (error) {
    return { id, result: { isError: true, content: [{ type: "text", text: (error as Error).message }] } };
  }
}

for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  const response = line.length <= 16384 ? receive(line)
    : { id: null, error: { code: -32600, message: "Packet too large." } };
  if (response) console.log(JSON.stringify({ jsonrpc: "2.0", ...response }));
}
