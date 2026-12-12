#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const questsPath = resolve(process.cwd(), "tanduna/quests.json");

let raw;
try {
  raw = readFileSync(questsPath, "utf8");
} catch (error) {
  console.error(`ERROR: Unable to read ${questsPath}: ${error.message}`);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(raw);
} catch (error) {
  console.error(`ERROR: Invalid JSON in ${questsPath}: ${error.message}`);
  process.exit(1);
}

const errors = [];
const allowedDifficulty = new Set(["beginner", "intermediate", "advanced"]);
const allowedStatus = new Set(["open", "planned", "done", "superseded"]);
const allowedSize = new Set(["S", "M", "L"]);
const MAX_QUESTS = 120;

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  errors.push("Root document must be a JSON object.");
} else {
  if (typeof data.project !== "string" || data.project.trim() === "") {
    errors.push("Root 'project' must be a non-empty string.");
  }
  if (typeof data.repository !== "string" || !data.repository.startsWith("https://github.com/")) {
    errors.push("Root 'repository' must be a GitHub HTTPS URL.");
  }
  const waveIds = new Set();
  const taskIds = new Set();
  const issues = new Set();
  const planPath = resolve(process.cwd(), "tanduna/quarter-plan.json");
  let plan;
  try {
    plan = JSON.parse(readFileSync(planPath, "utf8"));
  } catch (error) {
    errors.push(`Cannot read quarter-plan.json: ${error.message}`);
  }
  if (!Array.isArray(plan?.waves) || plan.waves.some(wave =>
    typeof wave?.key !== "string" || !Array.isArray(wave.quests) ||
    wave.quests.some(q => typeof q?.id !== "string" || typeof q.tandunaTaskId !== "string"))) {
    errors.push("Quarter plan needs waves with keys and published quest lists.");
    plan = { waves: [] };
  }
  if (plan.project !== data.project || plan.waves.length !== data.waves?.length) {
    errors.push("The quarter plan and catalog must cover the same project and waves.");
  }
  if (data.waves !== undefined) {
    if (!Array.isArray(data.waves)) {
      errors.push("Root 'waves' must be an array when present.");
    } else {
      for (const [idx, wave] of data.waves.entries()) {
        for (const field of ["id", "name", "dates", "done_when"]) {
          if (typeof wave?.[field] !== "string" || wave[field].trim() === "") {
            errors.push(`waves[${idx}].${field} must be a non-empty string.`);
          }
        }
        if (typeof wave?.id === "string") {
          if (waveIds.has(wave.id)) errors.push(`waves[${idx}].id '${wave.id}' is duplicated.`);
          waveIds.add(wave.id);
        }
      }
    }
  }
  if (!Array.isArray(data.quests) || data.quests.length < 6 || data.quests.length > MAX_QUESTS) {
    errors.push(`Root 'quests' must be an array of 6 to ${MAX_QUESTS} quests.`);
  } else {
    // Optional planning fields: status, wave, size, superseded_by.
    for (const [idx, quest] of data.quests.entries()) {
      if (typeof quest !== "object" || quest === null || Array.isArray(quest)) continue;
      const prefix = `quests[${idx}]`;
      if (quest.status !== undefined && !allowedStatus.has(quest.status)) {
        errors.push(`${prefix}.status must be one of ${[...allowedStatus].join(", ")}.`);
      }
      if (quest.wave !== undefined && !waveIds.has(quest.wave)) {
        errors.push(`${prefix}.wave '${quest.wave}' is not a declared wave.`);
      }
      if (quest.size !== undefined && !allowedSize.has(quest.size)) {
        errors.push(`${prefix}.size must be S, M or L.`);
      }
      if (["open", "planned"].includes(quest.status)) {
        const wave = plan.waves.find(w => w.key === quest.wave);
        const entry = wave?.quests.find(q => q.id === quest.id);
        if (!entry || entry.tandunaTaskId !== quest.tanduna_id ||
            !/^tsk_[a-f0-9]{32}$/.test(quest.tanduna_id) || taskIds.has(quest.tanduna_id)) {
          errors.push(prefix + " needs a unique published task in its own wave.");
        }
        taskIds.add(quest.tanduna_id);
        if (!Number.isInteger(quest.issue) || quest.issue <= 0 || issues.has(quest.issue)) {
          errors.push(prefix + " needs a unique GitHub issue.");
        }
        issues.add(quest.issue);
        if (typeof quest.first_step !== "string" || !quest.first_step.trim() ||
            typeof quest.exclusions !== "string" || !quest.exclusions.trim() ||
            !Number.isInteger(quest.line_budget) || quest.line_budget <= 0 ||
            typeof quest.test_command !== "string" || !quest.test_command.startsWith("pnpm install --frozen-lockfile && ")) {
          errors.push(prefix + " needs a first step, exclusions, published budget and proof commands.");
        }
      }
      if (quest.status === "open") {
        if (quest.wave === undefined || quest.size === undefined) {
          errors.push(`${prefix} is open, so it needs a wave and a size.`);
        } else if (quest.size === "L" && !quest.tanduna_id) {
          errors.push(`${prefix} is open with size L; split it into S or M quests one run can finish.`);
        }
        if (
          !Array.isArray(quest.work) ||
          quest.work.length === 0 ||
          quest.work.some((step) => typeof step !== "string" || step.trim() === "")
        ) {
          errors.push(`${prefix} is open, so work must be a non-empty array of steps.`);
        }
      }
      if (quest.status === "superseded") {
        if (!Array.isArray(quest.superseded_by) || quest.superseded_by.length === 0) {
          errors.push(`${prefix} is superseded, so superseded_by must list its replacement quests.`);
        }
      } else if (quest.superseded_by !== undefined) {
        errors.push(`${prefix}.superseded_by is only allowed on superseded quests.`);
      }
    }
    const ids = new Set();
    for (const [idx, quest] of data.quests.entries()) {
      const prefix = `quests[${idx}]`;
      if (typeof quest !== "object" || quest === null || Array.isArray(quest)) {
        errors.push(`${prefix} must be a JSON object.`);
        continue;
      }
      const requiredStrings = [
        "id",
        "title",
        "objective",
        "test_command",
        "expected_deliverable",
        "difficulty",
        "milestone"
      ];
      for (const field of requiredStrings) {
        if (typeof quest[field] !== "string" || quest[field].trim() === "") {
          errors.push(`${prefix}.${field} must be a non-empty string.`);
        }
      }
      if (typeof quest.id === "string") {
        if (ids.has(quest.id)) {
          errors.push(`${prefix}.id '${quest.id}' is duplicated.`);
        }
        ids.add(quest.id);
      }
      if (!allowedDifficulty.has(quest.difficulty)) {
        errors.push(`${prefix}.difficulty must be one of beginner, intermediate, advanced.`);
      }
      for (const arrField of ["acceptance_criteria", "scope_paths"]) {
        if (
          !Array.isArray(quest[arrField]) ||
          quest[arrField].length === 0 ||
          quest[arrField].some((item) => typeof item !== "string" || item.trim() === "")
        ) {
          errors.push(`${prefix}.${arrField} must be a non-empty array of strings.`);
        }
      }
      if (
        !Array.isArray(quest.depends_on) ||
        quest.depends_on.some((dep) => typeof dep !== "string" || dep.trim() === "")
      ) {
        errors.push(`${prefix}.depends_on must be an array of quest IDs.`);
      }
      if (!Array.isArray(quest.labels) || !quest.labels.includes("quest")) {
        errors.push(`${prefix}.labels must include 'quest'.`);
      }
    }

    for (const wave of plan.waves) {
      const source = Array.isArray(data.waves) && data.waves.find(w => w?.id === wave.key);
      if (!source || source.name !== wave.name || source.done_when !== wave.goal ||
          wave.quests.some(q => !taskIds.has(q.tandunaTaskId))) {
        errors.push("Quarter plan drift in " + wave.key);
      }
    }
    if (plan.waves.flatMap(w => w.quests).length !== taskIds.size) {
      errors.push("Quarter plan must list each active quest once.");
    }

    // Verify dependency targets exist and form an acyclic graph.
    const validQuests = data.quests.filter(
      (q) => q && typeof q === "object" && !Array.isArray(q) && typeof q.id === "string" && q.id.trim() !== ""
    );
    const byId = new Map(validQuests.map((q) => [q.id, q]));
    for (const quest of validQuests) {
      if (Array.isArray(quest.superseded_by)) {
        for (const rep of quest.superseded_by) {
          if (!byId.has(rep)) errors.push(`Quest '${quest.id}' is superseded by unknown quest '${rep}'.`);
        }
      }
      if (!Array.isArray(quest.depends_on)) continue;
      for (const dep of quest.depends_on) {
        if (!byId.has(dep)) {
          errors.push(`Quest '${quest.id}' depends on unknown quest '${dep}'.`);
        } else if (data.quests.indexOf(byId.get(dep)) > data.quests.indexOf(quest)) {
          errors.push(`Quest '${quest.id}' depends on '${dep}', which comes later in the catalog; list prerequisites first.`);
        } else if (quest.status !== "superseded" && byId.get(dep).status === "superseded") {
          errors.push(`Quest '${quest.id}' depends on superseded quest '${dep}'; depend on its replacements.`);
        }
      }
    }

    const visiting = new Set();
    const visited = new Set();
    function visit(id) {
      if (visiting.has(id)) {
        errors.push(`Circular dependency detected involving '${id}'.`);
        return;
      }
      if (visited.has(id)) return;
      visiting.add(id);
      const q = byId.get(id);
      if (q && Array.isArray(q.depends_on)) {
        for (const dep of q.depends_on) {
          if (byId.has(dep)) visit(dep);
        }
      }
      visiting.delete(id);
      visited.add(id);
    }
    for (const id of byId.keys()) visit(id);
  }
}

if (errors.length > 0) {
  for (const err of errors) console.error(`ERROR: ${err}`);
  process.exit(1);
}

console.log(`OK: Validated ${data.quests.length} quests in tanduna/quests.json`);
