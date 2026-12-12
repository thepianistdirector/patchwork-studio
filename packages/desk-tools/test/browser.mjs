import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright");

test("review a change without a service, correct a guess and preserve a local edit", async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, viewport: { width: 360, height: 770 } });
  page.setDefaultTimeout(3500);
  const requests = [];
  page.on("request", r => requests.push(r.url()));
  await page.setContent(readFileSync(new URL("../dist/review.html", import.meta.url), "utf8"));
  const click = name => page.getByRole("button", { name, exact: true }).click();
  const field = name => page.getByLabel(name, { exact: true });
  await field("Describe a return").fill("Only at the original counter");
  await click("Suggest a rule");
  assert.equal(await page.locator("#mode").inputValue(), "quarantine");
  await page.locator("#mode").selectOption("inspect");
  await click("Prepare feature");
  const data = JSON.parse(await field("Feature JSON").inputValue());
  assert.deepEqual(data, { format: "desk-feature/1", base: "shelf", proposed: "inspect" });
  const download = async name => {
    const event = page.waitForEvent("download");
    await click(name);
    return readFileSync(await (await event).path(), "utf8");
  };
  const json = await download("Save feature JSON");
  const guide = await download("Save instructions");
  assert.deepEqual(JSON.parse(json), data);
  assert.match(guide, /Keep local eligibility/);
  assert.doesNotMatch(json + guide, /membersOnly|target|revision|Only at the original counter/);
  await field("Feature JSON").fill("{}");
  assert(await page.getByRole("button", {name:"Save feature JSON"}).isDisabled());
  const loadFile = text => page.locator('input[type="file"]').setInputFiles({
    name: "rule.json", mimeType: "application/json", buffer: Buffer.from(text)
  });
  await loadFile(JSON.stringify({...data, borrower:"River"}));
  await page.getByRole("alert").getByText(/fields/).waitFor();
  assert.equal(await field("Feature JSON").inputValue(), "");
  assert(!(await page.locator("body").innerText()).includes("River"));
  await loadFile(json);
  await page.getByText(/Loaded a return rule/).waitFor();
  assert.deepEqual(JSON.parse(await field("Feature JSON").inputValue()), data);
  await click("Compare rules");
  await page.getByText(/Both desks changed/).waitFor();
  assert.equal(await field("Patch for the operator").inputValue(), "");
  await click("Keep local rule");
  const report = await page.locator("#report").innerText();
  assert.match(report, /Kept your local rule.*take to origin/);
  assert.doesNotMatch(report, /would change|hold for inspection/);
  assert.equal(await field("Patch for the operator").inputValue(), "");
  await click("Compare rules");
  await click("Propose incoming rule");
  assert.match(await page.locator("#report").innerText(), /take to origin.*hold for inspection/);
  const patch = JSON.parse(await field("Patch for the operator").inputValue());
  assert.deepEqual(patch.changes, { returnMode: "inspect" });
  await field("Local design").fill("{}");
  assert.equal(await field("Patch for the operator").inputValue(), "");
  await click("Compare rules");
  await page.getByRole("alert").getByText(/fields/).waitFor();
  assert.deepEqual(requests, []);
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
});
