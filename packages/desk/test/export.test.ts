import { it, expect } from "vitest";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { exportDesk } from "../src/index.js";

it("runs edited source away from Studio, enforces origin and survives upgrade", async () => {
  const dir = join(mkdtempSync(join(tmpdir(), "clean-")), "desk");
  exportDesk(dir, "Code,Item,Private\n1,Saw,NotSelected", 0, 1);
  for (const name of readdirSync(dir)) {
    expect(readFileSync(join(dir, name), "utf8")).not.toContain("NotSelected");
  }
  const start = async () => {
    const child = spawn(process.execPath, ["app.js", "0"], { cwd: dir });
    const [chunk] = await once(child.stdout, "data");
    const url = String(chunk).trim();
    const page = await (await fetch(url)).text();
    const nonce = page.match(/name="desk-key" content="(.*?)"/)![1]!;
    const call = (input: object, origin = url) => fetch(url + "/run", {
      method: "POST", headers: { "Content-Type": "application/json", "X-Desk": nonce, Origin: origin },
      body: JSON.stringify(input)
    });
    return { page, call, stop: async () => { child.kill(); await once(child, "exit"); } };
  };
  let winner: string;
  const first = await start();
  try {
    const loan = { op: "lend", item: "1", desk: "library", member: true, borrower: "River" };
    expect((await first.call(loan, "https://example.org")).status).toBe(403);
    const other = await start();
    try {
      const race = await Promise.all([first.call(loan), other.call({ ...loan, desk: "workshop", borrower: "Ash" })]);
      expect(race.filter(r => r.ok)).toHaveLength(1);
      expect(await race.find(r => !r.ok)!.json()).toMatchObject({ error: expect.stringMatching(/Already on loan/) });
      winner = race[0]!.ok ? "River" : "Ash";
    } finally { await other.stop(); }
    expect((await first.call(loan)).ok).toBe(false);
  } finally { await first.stop(); }
  const html = join(dir, "desk.html");
  writeFileSync(html, readFileSync(html, "utf8").replace("Lending desk", "Tool bench"));
  execFileSync(process.execPath, ["app.js", "upgrade"], { cwd: dir });
  const next = await start();
  try {
    expect(next.page).toContain("Tool bench");
    expect(await (await next.call({ op: "state" })).json()).toMatchObject({
      items: [{ borrower: winner }], version: 2, history: 1
    });
  } finally { await next.stop(); }
  expect(JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).engines.node).toBe(">=22.13.0");
  expect(() => execFileSync(process.execPath, ["--input-type=module", "-e",
    "Object.defineProperty(process.versions,'node',{value:'22.12.0'});await import('./app.js')", "upgrade"],
    { cwd:dir, stdio:"pipe", timeout:2000 })).toThrow(/22.13/);
});

it.each(["missing", "empty"])("upgrade leaves a %s restore destination untouched", kind => {
  const dir = join(mkdtempSync(join(tmpdir(), "clean-")), "desk");
  exportDesk(dir, "Code,Item\n1,Saw", 0, 1);
  const file = join(dir, "desk.sqlite");
  if (kind === "empty") writeFileSync(file, "");
  expect(() => execFileSync(process.execPath, ["app.js", "upgrade"], { cwd: dir, stdio: "pipe" }))
    .toThrow(/existing initialized desk/);
  if (kind === "empty") expect(readFileSync(file).length).toBe(0);
  else expect(existsSync(file)).toBe(false);
});
