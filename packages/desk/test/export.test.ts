import { it, expect } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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
  const first = await start();
  try {
    const loan = { op: "lend", item: "1", desk: "library", member: true, borrower: "River" };
    expect((await first.call(loan, "https://example.org")).status).toBe(403);
    expect((await first.call(loan)).ok).toBe(true);
    expect((await first.call(loan)).ok).toBe(false);
  } finally { await first.stop(); }
  const html = join(dir, "desk.html");
  writeFileSync(html, readFileSync(html, "utf8").replace("Lending desk", "Tool bench"));
  execFileSync(process.execPath, ["app.js", "upgrade"], { cwd: dir });
  const next = await start();
  try {
    expect(next.page).toContain("Tool bench");
    expect(await (await next.call({ op: "state" })).json()).toMatchObject({
      items: [{ borrower: "River" }], version: 2, history: 1
    });
  } finally { await next.stop(); }
});
