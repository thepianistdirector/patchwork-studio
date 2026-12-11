export type WebhookUrlProblem = "malformed" | "protocol" | "hostname" | "credentials";

/**
 * Single source of truth for outbound webhook URL safety, shared by the
 * `webhook-http-url` JSON Schema format and the semantic validator.
 * Returns null when the URL is acceptable.
 */
export function webhookUrlProblem(value: string): WebhookUrlProblem | null {
  if (/\s/.test(value)) return "malformed";
  const authority = /^https?:\/\/([^/?#]*)/.exec(value)?.[1];
  if (authority?.includes("@")) return "credentials";
  if (authority === "" || value.includes("\\\\")) return "hostname";
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return "malformed";
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "protocol";
  if (!/^https?:\/\/[^/?#@]/.test(value)) {
    return "hostname";
  }
  if (!parsed.hostname) return "hostname";
  if (parsed.username !== "" || parsed.password !== "") return "credentials";
  return null;
}
