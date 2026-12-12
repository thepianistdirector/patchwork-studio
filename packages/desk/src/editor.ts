import { resolve } from "node:path";
import { exportDesk } from "./build.js";
import { serve } from "./server.js";
import { infer, preview } from "./sheet.js";

const folder = resolve(process.argv[2] ?? "my-desk");
serve(resolve(import.meta.dirname, "../ui"), "editor", Number(process.argv[3] ?? 4173), input => {
  if (typeof input.csv !== "string") throw Error("Choose a CSV file.");
  if (input.op === "infer") return infer(input.csv);
  if (typeof input.id !== "number" || typeof input.name !== "number") throw Error("Choose two columns.");
  if (input.op === "preview") return preview(input.csv, input.id, input.name);
  if (input.op === "export") return exportDesk(folder, input.csv, input.id, input.name);
  throw Error("Unknown operation.");
});
