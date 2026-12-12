import { invoke } from "./index.js";

try {
  let input = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 16384) throw Error("Packet too large.");
  }
  const result = invoke(process.argv[2] ?? "", JSON.parse(input));
  const field = process.argv[3];
  if (!field) console.log(JSON.stringify(result, null, 2));
  else if (field === "--markdown" && result.markdown) console.log(result.markdown);
  else if (field === "--feature" && result.feature) console.log(JSON.stringify(result.feature, null, 2));
  else if (field === "--patch" && result.patch) console.log(JSON.stringify(result.patch, null, 2));
  else throw Error("No such output. Inspect the full result before exporting.");
} catch (error) {
  console.error(error instanceof SyntaxError ? "Expected valid JSON." : (error as Error).message);
  process.exitCode = 1;
}
