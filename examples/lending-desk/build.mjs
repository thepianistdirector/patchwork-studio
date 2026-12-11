// Package the editor as one offline HTML file. Run from any directory.
import { readFile, writeFile } from "node:fs/promises";

const read = name => readFile(new URL(name, import.meta.url), "utf8");
const css = await read("style.css");
const inline = html => html.replace("/* STYLE */", () => css);
const desk = inline(await read("desk.html"));
const editor = inline(await read("editor.html"))
  .replace("/* TEMPLATE */", () => JSON.stringify(desk).replaceAll("<", "\\u003c"));
const output = process.argv[2] ?? "lending-desk.html";
await writeFile(output, editor, { flag: "wx" });
console.log("Created", output);
