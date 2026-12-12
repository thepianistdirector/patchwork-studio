import { readFileSync } from "node:fs";
import { join } from "node:path";
import { openLedger } from "./ledger.js";
import { serve } from "./server.js";

const dir = import.meta.dirname;
const inventory = JSON.parse(readFileSync(join(dir, "inventory.json"), "utf8"));
const db = openLedger(join(dir, "desk.sqlite"), inventory);
const arg = process.argv[2];
if (arg === "upgrade") {
  db.upgrade();
  db.close();
  console.log("Desk format 2. New history entries now include a timestamp.");
} else {
  serve(dir, "desk", Number(arg ?? 4175), input => {
    if (input.op === "state") return db.state();
    if (input.op === "review" && (input.desk === "library" || input.desk === "workshop")) {
      return db.review(input.desk, input.patch);
    }
    return db.run(input);
  });
}
