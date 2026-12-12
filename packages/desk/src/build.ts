import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { preview } from "./sheet.js";

export function exportDesk(folder: string, csv: string, id: number, name: number) {
  const items = preview(csv, id, name);
  const root = resolve(import.meta.dirname, "..");
  const files = new Map<string, string>();
  for (const file of ["app.js", "ledger.js", "server.js"]) {
    files.set(file, readFileSync(join(root, "dist", file), "utf8"));
  }
  for (const file of ["desk.html", "desk.js", "request.js", "style.css", "RUN.md"]) {
    files.set(file, readFileSync(join(root, "ui", file), "utf8"));
  }
  files.set("LICENSE", readFileSync(join(root, "../../LICENSE"), "utf8"));
  files.set("package.json", JSON.stringify({ type: "module", private: true, engines: { node: ">=22.13.0" }, license: "AGPL-3.0-only" }));
  files.set("inventory.json", JSON.stringify(items, null, 2) + "\n");
  mkdirSync(folder, { mode: 0o700 });
  for (const [file, contents] of files) {
    writeFileSync(join(folder, file), contents, { flag: "wx", mode: 0o600 });
  }
  return { count: items.length };
}
