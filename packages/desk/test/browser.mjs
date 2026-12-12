import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtempSync } from "node:fs";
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
  await page.getByRole("combobox", { name: "Item number" }).selectOption({ index: 1 });
  await page.getByText("A01 · Sewing machine").waitFor();
  await button(page, "Export independent app").click();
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
  await label(page, "Borrower").fill("River");
  await button(page, "Check out").click();
  await page.getByText(/requires a verified member/).waitFor();
  await label(page, "I verified membership").check();
  await button(page, "Check out").click();
  await page.getByText(/Out to River/).waitFor();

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
