import { BlockList, isIP } from "node:net";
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
const blocked = new BlockList();
blocked.addSubnet("0.0.0.0", 8);
blocked.addSubnet("10.0.0.0", 8);
blocked.addSubnet("127.0.0.0", 8);
blocked.addSubnet("169.254.0.0", 16);
blocked.addSubnet("172.16.0.0", 12);
blocked.addSubnet("192.168.0.0", 16);
blocked.addAddress("::", "ipv6");
blocked.addAddress("::1", "ipv6");
blocked.addSubnet("fc00::", 7, "ipv6");
blocked.addSubnet("fe80::", 10, "ipv6");

export function checkHook(hook: WebhookDef, base: string, issues: Issues) {
  if (!["signup.created", "signup.confirmed"].includes(hook.event)) {
    issues.push({ code: "WEBHOOK_EVENT", path: base + "/event", message: "Choose signup.created or signup.confirmed." });
  }
  if (hook.secretEnvVar !== undefined && !/^[A-Z][A-Z0-9_]{2,63}$/.test(hook.secretEnvVar)) {
    issues.push({ code: "INVALID_ENV_NAME", path: base + "/secretEnvVar",
      message: "Use 3 to 64 uppercase letters, digits or underscores, starting with a letter." });
  }
  if (!URL.canParse(hook.url)) return;
  const url = new URL(hook.url);
  const path = base + "/url";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost" && !hook.enabled)) {
    issues.push({ code: "WEBHOOK_HTTPS", path, message: "Use HTTPS or disable a localhost test hook." });
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const family = isIP(host);
  const loopback = host === "localhost" || host === "localhost.";
  if ((loopback && hook.enabled) || (family && blocked.check(host, family === 6 ? "ipv6" : "ipv4"))) {
    issues.push({ code: "WEBHOOK_ADDRESS", path, message: "Choose a public address for this webhook." });
  }
}

export function checkSecrets(input: unknown): Issues {
  const issues: Issues = [];
  const seen = new WeakSet<object>();
  const pending = [{ value: input, path: "" }];
  while (pending.length) {
    const { value, path } = pending.pop()!;
    if (typeof value === "string" && /\bbearer\s+\S|-----BEGIN/i.test(value)) {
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
