import type { FieldDef, SchemaDiagnostic, WebhookDef } from "./types.js";

type Issues = SchemaDiagnostic[];

export function checkLabel(seen: Set<string>, label: string, path: string,
  kind: "TABLE" | "FIELD", issues: Issues) {
  const key = label.trim().toLowerCase();
  if (seen.has(key)) {
    issues.push({ code: `DUPLICATE_${kind}_LABEL`, path,
      message: `Choose a different ${kind.toLowerCase()} name. This one is already in use.` });
  }
  seen.add(key);
}

export function checkOptions(field: FieldDef, base: string, issues: Issues) {
  if (field.type !== "enum") return;
  const seen = new Set<string>();
  for (const [index, option] of field.options.entries()) {
    const path = `${base}/options/${index}`;
    const key = option.trim().toLowerCase();
    if (!key) {
      issues.push({ code: "EMPTY_OPTION", path, message: "Give this option a name." });
    } else if (seen.has(key)) {
      issues.push({ code: "DUPLICATE_OPTION", path, message: "Choose a distinct option name." });
    }
    seen.add(key);
  }
}

// Only literal addresses are known at design time. Delivery must also check DNS.
// The URL parser canonicalizes IPv4 (including shortened forms) and IPv6.
// Use the same address checks in the browser and on the server.
function blockedV4(a: number, b: number) {
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function blockedLiteral(host: string) {
  if (/^\d+([.]\d+){3}$/.test(host)) {
    const [a, b] = host.split(".").map(Number);
    return blockedV4(a!, b!);
  }
  if (!host.startsWith("[")) return false;
  const ip = host.slice(1, -1);
  const mapped = /^::ffff:([0-9a-f]+):[0-9a-f]+$/.exec(ip);
  if (mapped) {
    const high = parseInt(mapped[1]!, 16);
    return blockedV4(high >> 8, high & 255);
  }
  // Unspecified, loopback, IPv4-compatible, translation, unique local,
  // link local, multicast and 6to4 prefixes.
  return /^(::|64:ff9b:(:|1:)|f[cd]|fe[89ab]|ff|2002:)/.test(ip);
}

export function checkHook(hook: WebhookDef, base: string, issues: Issues, validUrl: boolean) {
  if (!["signup.created", "signup.confirmed"].includes(hook.event)) {
    issues.push({ code: "WEBHOOK_EVENT", path: base + "/event", message: "Choose signup.created or signup.confirmed." });
  }
  if (hook.secretEnvVar !== undefined && !/^[A-Z][A-Z0-9_]{2,63}$/.test(hook.secretEnvVar)) {
    issues.push({ code: "INVALID_ENV_NAME", path: base + "/secretEnvVar",
      message: "Use 3 to 64 uppercase letters, digits or underscores, starting with a letter." });
  }
  if (!validUrl) return;
  const url = new URL(hook.url);
  const path = base + "/url";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost" && !hook.enabled)) {
    issues.push({ code: "WEBHOOK_HTTPS", path, message: "Use HTTPS or disable a localhost test hook." });
  }
  const host = url.hostname.replace(/[.]$/, "");
  const loopback = host === "localhost" || host.endsWith(".localhost");
  if ((loopback && hook.enabled) || blockedLiteral(host)) {
    issues.push({ code: "WEBHOOK_ADDRESS", path, message: "Choose a public address for this webhook." });
  }
}

// Explicit authorization values need no minimum length. In display text,
// distinguish a sentence or short label from a token-shaped value.
function embeddedCredential(value: string, path: string) {
  if (/-----BEGIN|\bauthorization\s*[:=]\s*bearer\s+\S|\bbearer\s+[a-z0-9._~+\/-]{20,}/i.test(value)) {
    return true;
  }
  const display = path === "/name" || /\/(label|helpText|confirmationText|options\/\d+)$/.test(path);
  if (!display) return /(?:^|[:=]\s*)bearer\s+\S/i.test(value);
  return /[:=]\s*bearer\s+\S+\s*$|(?:^|[:=]\s*)bearer\s+[a-z-]*[0-9._~+\/=]/i.test(value);
}

export function checkSecrets(input: unknown): Issues {
  const issues: Issues = [];
  const seen = new WeakSet<object>();
  const pending = [{ value: input, path: "" }];
  while (pending.length) {
    const { value, path } = pending.pop()!;
    if (typeof value === "string" && embeddedCredential(value, path)) {
      issues.push({ code: "EMBEDDED_SECRET", path: path || "/",
        message: "Remove the embedded credential. Reference an environment variable instead." });
    } else if (value && typeof value === "object" && !seen.has(value)) {
      seen.add(value);
      for (const [key, child] of Object.entries(value)) {
        pending.push({ value: child, path: path + "/" + key.replaceAll("~", "~0").replaceAll("/", "~1") });
      }
    }
  }
  return issues;
}
