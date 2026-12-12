import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// This repository publishes a family map. No review workflow runs here.
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const models = JSON.parse(read("../.github/review-models.json"));

test("only the exact current Astra identifier selects OpenAI", () => {
  assert.equal(models["gpt-6.3-astra"], "openai");
  for (const name of ["gpt-6.2-astra", "gpt", "GPT", "gpt-6.3", "gpt-6.3-astra-high"]) {
    assert.equal(Object.hasOwn(models, name), false);
  }
  assert.deepEqual(Object.keys(models).filter(key => models[key] === "openai"), ["gpt-6.3-astra"]);
});

test("family comparisons cannot count a second Astra or a Neon variant as independent", () => {
  const astra = models["gpt-6.3-astra"];
  assert.equal(astra, "openai");
  assert.equal(models["claude-opus-5-5"], "anthropic");
  for (const name of ["gemini-4-neon","gemini-4-neon-high","gemini-4-neon-medium"]) {
    assert.equal(models[name], "google");
    assert.equal(models[name], models["gemini-4-neon"]);
  }
  const families = names => new Set(names.map(name => {
    if (!Object.hasOwn(models, name)) throw Error("Unknown model");
    return models[name];
  })).size;
  for (const name of ["gpt-6.2-astra", "gpt", "unknown", "constructor"]) {
    assert.throws(() => families([name, "claude-opus-5-5"]), /Unknown model/);
  }
  assert.equal(families(["gpt-6.3-astra", "gpt-6.3-astra", "claude-opus-5-5"]), 2);
  assert.equal(families(["gemini-4-neon-high", "gemini-4-neon", "claude-opus-5-5"]), 2);
  assert.equal(new Set([astra, models["claude-opus-5-5"], models["gemini-4-neon"]]).size, 3);
});

test("the earlier illustration credit remains historical", () => {
  assert.match(read("../docs/assets/IMAGES.md"), /model `gpt-6\.2-astra`, reasoning effort high/);
});
