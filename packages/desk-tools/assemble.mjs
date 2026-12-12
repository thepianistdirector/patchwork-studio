// Inline the compiled, dependency-free registry. The file needs no server or client account.
import { readFileSync, writeFileSync } from "node:fs";

const source = readFileSync("dist/index.js", "utf8");
if (/<\/script/i.test(source)) throw Error("Inline source must not end the script element.");
const template = readFileSync("review.html", "utf8");
writeFileSync("dist/review.html", template.replace("/* registry */", () => source));
