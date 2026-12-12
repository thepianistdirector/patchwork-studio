import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtemp, readFile, writeFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { once } from "node:events";

async function serve(t, file) {
  const server = createServer(async (request, response) => {
    if (request.url !== "/") return response.writeHead(404).end();
    response.writeHead(200, { "Content-Type": "text/html", "Cache-Control": "no-store" });
    response.end(await readFile(file));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  return { url: "http://127.0.0.1:" + server.address().port, server };
}

const { chromium } = createRequire(import.meta.url)("playwright");
const label = (page, text) => page.getByLabel(text, { exact: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function journey(page) {
  await label(page, "Due date").fill("2030-01-15");
  await button(page, "Check out").click();
  assert.match(await page.getByRole("alert").innerText(), /who is borrowing/i);
  assert.equal(await label(page, "Member").evaluate(e => e === document.activeElement), true);
  assert.equal(await page.getByRole("listitem").count(), 0);
  await label(page, "Member").fill("River");
  await label(page, "Notes").fill("<em>carry case</em>");
  await button(page, "Check out").click();
  assert.equal(await page.locator("li em").count(), 0);
  assert.match(await page.locator("li").innerText(), /<em>carry case<\/em>/);
  await label(page, "Member").fill("Ash");
  await label(page, "Due date").fill("2030-01-16");
  await button(page, "Check out").click();
  assert.match(await page.getByRole("alert").innerText(), /already out/);
  assert.equal(await page.getByRole("listitem").count(), 1);
  await button(page, "Return Sewing machine").click();
  await button(page, "Check out").click();
  assert.match(await page.locator("li").innerText(), /Ash/);
  return page.locator("li").innerText();
}

test("configure, correct, return, export, run on loopback and edit source", async t => {
  const root = await mkdtemp(join(tmpdir(), "desk-"));
  const editor = join(root, "editor.html");
  execFileSync(process.execPath, ["build.mjs", editor], { cwd: import.meta.dirname });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const context = await browser.newContext();
  await context.route("**/*", route => {
    if (new URL(route.request().url()).hostname === "127.0.0.1") return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const host = await serve(t, editor);
  await page.goto(host.url);
  await label(page, "Desk name").fill("Repair club");
  await label(page, "Borrower label").fill("Member");
  await label(page, "Include notes").check();
  await label(page, "Items, one per line").fill("Sewing machine\nsewing MACHINE");
  assert.equal(await button(page, "Export HTML").isDisabled(), true);
  await label(page, "Items, one per line").fill("Sewing machine\nToolbox");
  const preview = page.frameLocator("iframe");
  const row = await journey(preview);
  await page.reload();
  assert.equal(await preview.locator("li").innerText(), row);
  const download = page.waitForEvent("download");
  await button(page, "Export HTML").click();
  const file = await download;
  await file.saveAs(join(root, "library.html"));
  await page.close();
  host.server.close();

  // The export gets its own Git history. Only the downloaded source is tracked.
  const git = (...args) => execFileSync("git", args, { cwd: root });
  git("init", "-q");
  git("add", "library.html");
  git("-c", "user.email=example@example.org", "-c", "user.name=Example", "commit", "-qm", "Export desk");
  git("worktree", "add", "--quiet", "--detach", "clean", "HEAD");
  const clean = join(root, "clean");
  assert.deepEqual(await readdir(clean), [".git", "library.html"]);
  const source = join(clean, "library.html");
  const html = await readFile(source, "utf8");
  assert.doesNotMatch(html, /River|Ash|<iframe|Export HTML/);
  const app = await context.newPage();
  app.setDefaultTimeout(3000);
  app.on("pageerror", error => errors.push(error.message));
  await app.goto((await serve(t, source)).url);
  assert.equal(await app.locator("li").count(), 0);
  assert.equal(await journey(app), row);
  await writeFile(source, html.replace("Repair club", "Saturday desk"));
  await app.reload();
  assert.equal(await app.locator("h1").innerText(), "Saturday desk");
  assert.equal(await app.locator("li").innerText(), row);
  const other = await context.newPage();
  await other.goto(app.url());
  other.setDefaultTimeout(3000);
  await other.locator("#item").selectOption("Toolbox");
  await label(other, "Member").fill("River");
  await label(other, "Due date").fill("2030-01-17");
  await button(other, "Check out").click();
  await button(app, "Return Toolbox").waitFor();
  await button(app, "Return Sewing machine").click();
  await other.reload();
  assert.match(await other.locator("li").innerText(), /Toolbox.*River/);
  await app.reload();
  const unchanged = await app.evaluate(() => {
    const key = "patchwork:desk:loans:1";
    const changed = localStorage.getItem(key).replace("River", "Sage");
    localStorage.setItem(key, changed);
    document.querySelector("li button").click();
    return localStorage.getItem(key) === changed;
  });
  assert(unchanged);
  assert.match(await app.getByRole("alert").innerText(), /changed/i);
  await app.setViewportSize({ width: 360, height: 800 });
  assert.equal(await app.evaluate(() => document.body.scrollWidth <= innerWidth), true);
  assert.deepEqual(errors, []);
});

test("keyboard checkout, literal design text and damaged data recovery", async t => {
  const root = await mkdtemp(join(tmpdir(), "desk-"));
  const output = join(root, "editor.html");
  execFileSync(process.execPath, ["build.mjs", output], { cwd: import.meta.dirname });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
  page.setDefaultTimeout(3000);
  await page.goto((await serve(t, output)).url);
  const title = "Tools </script> & $& <b>more</b>";
  await label(page, "Desk name").fill(title);
  await label(page, "Require a due date").uncheck();
  const frame = page.frameLocator("iframe");
  await frame.getByRole("heading", { name: title }).waitFor();
  assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true);
  await label(frame, "Borrower").fill("River");
  await label(frame, "Borrower").press("Enter");
  assert.match(await frame.locator("li").innerText(), /River/);
  const preserved = await frame.locator("li button").evaluate(button => {
    localStorage.setItem("patchwork:desk:preview:1", "broken");
    button.click();
    return localStorage.getItem("patchwork:desk:preview:1");
  });
  assert.equal(preserved, "broken");
  await page.reload();
  assert.match(await frame.getByRole("alert").innerText(), /Cannot read/);
  await button(frame, "Check out").click();
  assert.equal(await page.evaluate(() => localStorage.getItem("patchwork:desk:preview:1")), "broken");
});

test("invalid or unsaved designs cannot keep lending through the old preview", async t => {
  const root = await mkdtemp(join(tmpdir(), "desk-"));
  const output = join(root, "editor.html");
  execFileSync(process.execPath, ["build.mjs", output], { cwd: import.meta.dirname });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(3000);
  await page.goto((await serve(t, output)).url);
  await label(page, "Require a due date").uncheck();
  const preview = page.frameLocator("iframe");
  const items = label(page, "Items, one per line");
  const storage = () => page.evaluate(() => localStorage.getItem("patchwork:desk:preview:1"));
  for (const cause of ["duplicate", "empty", "storage"]) {
    await label(preview, "Borrower").fill("River");
    if (cause === "storage") {
      await page.evaluate(() => {
        Storage.prototype.setItem = () => { throw Error("storage unavailable"); };
      });
    }
    await items.fill(cause === "duplicate" ? "Saw\nsaw" : cause === "empty" ? "" : "Toolbox");
    assert(await button(page, "Export HTML").isDisabled());
    const stale = button(preview, "Check out");
    if (await stale.isVisible()) await stale.click();
    assert.equal(await storage(), null);
    assert.equal(await page.locator("iframe").isVisible(), false);
    if (cause === "storage") await page.reload();
    await items.fill("Cordless drill");
    await label(preview, "Borrower").waitFor();
  }
  await label(preview, "Borrower").fill("Ash");
  await button(preview, "Check out").click();
  assert.match(await storage(), /Cordless drill.*Ash/);
});

test("keeps a damaged saved design byte-for-byte until a valid copy is restored", async t => {
  const root = await mkdtemp(join(tmpdir(), "desk-"));
  const file = join(root, "editor.html");
  execFileSync(process.execPath, ["build.mjs", file], { cwd: import.meta.dirname });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(3000);
  await page.goto((await serve(t, file)).url);
  const key = "patchwork:desk:design:1";
  const good = { name: "Local", borrower: "Member", items: ["Saw"], notes: false, due: true };
  for (const broken of [{items:["Saw"]}, null, {...good, name: 1}, {...good, borrower: ""},
    {...good, items: [null]}, {...good, items: ["Saw", "saw"]}, {...good, items: []},
    {...good, notes: "false"}, {...good, due: null}, {...good, items: ["Saw\nDrill"]}]) {
    const raw = JSON.stringify(broken);
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw]);
    await page.reload();
    assert.equal(await page.evaluate(k => localStorage.getItem(k), key), raw);
    assert.match(await page.getByRole("alert").innerText(), /Cannot open/);
    assert(await button(page, "Export HTML").isDisabled());
    assert.equal(await page.locator("iframe").count(), 0);
  }
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(good)]);
  await page.reload();
  assert.equal(await label(page, "Desk name").inputValue(), "Local");
  assert(await button(page, "Export HTML").isEnabled());
});
