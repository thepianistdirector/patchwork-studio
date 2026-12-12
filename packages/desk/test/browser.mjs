import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright");
const button = (page, name) => page.getByRole("button", { name, exact: true });
const label = (page, text) => page.getByLabel(text, { exact: true });

test("correct a suggested column, stop Studio and reconcile two desks", async t => {
  const folder = join(mkdtempSync(join(tmpdir(), "desk-browser-")), "app");
  async function start(args, cwd) {
    const child = spawn(process.execPath, [...args, "0"], { cwd });
    t.after(() => { if (child.exitCode === null) child.kill(); });
    const [data] = await once(child.stdout, "data");
    return { url: String(data).trim(), stop: async () => { child.kill(); await once(child, "exit"); } };
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const context = await browser.newContext();
  context.setDefaultTimeout(4000);
  const editor = await start(["dist/editor.js", folder], join(import.meta.dirname, ".."));
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.goto(editor.url);
  await page.getByText(/Row 3 repeats/).waitFor();
  assert(await button(page, "Export independent app").isDisabled());
  const sheet = page.locator("#csv");
  const sample = await sheet.inputValue();
  await sheet.fill("ZZZ,YYY\nx,y");
  await button(page, "Suggest columns").click();
  await page.getByText(/No close match/).waitFor();
  assert(await button(page, "Export independent app").isDisabled());
  await sheet.fill(sample);
  await button(page, "Suggest columns").click();
  await page.getByText(/Row 3 repeats/).waitFor();
  await page.getByRole("combobox", { name: "Item number" }).selectOption({ index: 1 });
  await page.getByText("A01 · Sewing machine").waitFor();
  let resume;
  const paused = new Promise(resolve => { resume = resolve; });
  await page.route("**/run", async route => { await paused; await route.continue(); }, { times: 1 });
  await button(page, "Export independent app").click();
  const frozen = await page.locator("#file,#number,#name,#csv,#infer").evaluateAll(nodes => nodes.every(n => n.disabled));
  resume();
  assert(frozen);
  await page.getByText(/App saved/).waitFor();
  await editor.stop();

  const app = await start(["app.js"], folder);
  await page.goto(app.url);
  await page.locator("li").first().waitFor();
  await page.locator("summary").click();
  await button(page, "Suggest inspection after return").click();
  await button(page, "Preview change").click();
  await page.getByText(/Membership requirements stay unchanged/).waitFor();
  await button(page, "Apply reviewed change").click();
  await page.getByText(/revision 2/).waitFor();
  await label(page, "Borrower").fill("Ash");
  await label(page, "I verified membership").check();
  await label(page, "Borrower").fill("River");
  assert.equal(await label(page, "I verified membership").isChecked(), false);
  await button(page, "Check out").click();
  await page.getByText(/requires a verified member/).waitFor();
  await label(page, "I verified membership").check();
  // Intercept the response, after the server has already taken its snapshot.
  async function delayResponse(action) {
    await page.evaluate(() => {
      const fetchOnce = window.fetch;
      window.fetch = async (...args) => {
        window.fetch = fetchOnce;
        const response = await fetchOnce(...args);
        await new Promise(resolve => { window.releaseResponse = resolve; });
        return response;
      };
    });
    await action();
    await page.waitForFunction(() => !!window.releaseResponse);
    const release = await page.evaluateHandle(() => {
      const release = window.releaseResponse;
      delete window.releaseResponse;
      return release;
    });
    return () => release.evaluate(resume => {
      resume();
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
  }
  const refresh = await delayResponse(() => button(page, "Refresh inventory").click());
  const checkout = await delayResponse(() => button(page, "Check out").click());
  await label(page, "Borrower").fill("Next volunteer");
  await checkout();
  await page.getByText(/Out to River/).waitFor();
  await refresh();
  assert.deepEqual([await label(page, "Borrower").inputValue(), await page.getByText(/Out to River/).count()],
    ["Next volunteer", 1]);

  const second = await context.newPage();
  second.on("pageerror", err => errors.push(err.message));
  await second.goto(app.url);
  await second.getByText(/Out to River/).waitFor();
  await second.getByRole("combobox", { name: "Current counter" }).selectOption("workshop");
  await label(second, "Borrower").fill("Ash");
  await button(second, "Check out").click();
  await second.getByText(/Already on loan/).waitFor();
  await button(second, "Return Sewing machine A01").click();
  await second.getByText(/Inspection required at library/).waitFor();
  await button(page, "Refresh inventory").click();
  await button(page, "Clear inspection Sewing machine A01").click();
  await page.getByText(/Inspection cleared/).waitFor();
  await button(second, "Check out").click();
  await second.getByText(/Out to Ash/).waitFor();
  await page.reload();
  await page.getByText(/Out to Ash/).waitFor();
  await page.setViewportSize({ width: 360, height: 760 });
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
});

test("a delayed or unreadable file cannot export the previous inventory", async t => {
  const folder = join(mkdtempSync(join(tmpdir(), "desk-files-")), "app");
  const editor = spawn(process.execPath, ["dist/editor.js", folder, "0"], { cwd: join(import.meta.dirname, "..") });
  t.after(() => editor.kill());
  const [address] = await once(editor.stdout, "data");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(3500);
  await page.goto(String(address).trim());
  await page.getByText(/Row 3 repeats/).waitFor();
  const upload = (name, row) => page.locator("#file").setInputFiles({
    name, mimeType: "text/csv", buffer: Buffer.from("ID,Item\n" + row)
  });
  await upload("first.csv", "A1,Saw");
  await page.getByText("A1 · Saw").waitFor();
  await page.evaluate(() => {
    const read = File.prototype.text;
    File.prototype.text = async function () {
      if (this.name === "failed.csv") throw Error("unreadable");
      if (this.name === "slow.csv") await new Promise(resolve => { window.resumeRead = resolve; });
      return read.call(this);
    };
  });
  await upload("slow.csv", "B2,Drill");
  await page.waitForFunction(() => !!window.resumeRead);
  await page.locator("#infer").evaluate(button => button.click());
  await page.evaluate(() => window.resumeRead());
  await page.locator("#list li").first().waitFor();
  assert.equal(await page.locator("#list").innerText(), "B2 · Drill");
  await upload("slow.csv", "C3,Hammer");
  assert(await page.locator("#csv,#infer,#name,#number,#save").evaluateAll(all => all.every(c => c.disabled)));
  await upload("failed.csv", "D4,Tape");
  await page.getByText(/Could not read/).waitFor();
  await page.evaluate(() => window.resumeRead());
  assert.equal(await page.locator("#csv").inputValue(), "");
  assert(await page.locator("#save").isDisabled());
  await upload("last.csv", "E5,Plane");
  await page.getByText("E5 · Plane").waitFor();
  await button(page, "Export independent app").click();
  await page.getByText(/App saved/).waitFor();
  assert.deepEqual(JSON.parse(readFileSync(join(folder, "inventory.json"), "utf8")), [{ id: "E5", name: "Plane" }]);
});
