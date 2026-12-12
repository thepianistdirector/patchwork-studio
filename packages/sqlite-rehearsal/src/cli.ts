async function main() {
  const { compareSnapshots, createBackup, restoreBackup } = await import("./index.js");
  const [command, from, to, ...rest] = process.argv.slice(2);
  if (command === "compare" && from && to && !rest.length) {
    const version = await compareSnapshots(from, to);
    console.log("Snapshots match. Schema version", version);
    return;
  }
  if ((command !== "create" && command !== "restore") || !from || !to || rest.length || process.stdin.isTTY) {
    throw Error("Pipe one passphrase on stdin. Usage: node dist/cli.js create|restore SOURCE NEW_FILE");
  }
  process.stdin.setEncoding("utf8");
  let text = "";
  for await (const chunk of process.stdin) {
    text += chunk;
    if (text.length > 1026) throw Error("Input too long.");
  }
  const pass = text.replace(/\r?\n$/, "");
  if (/[\r\n]/.test(pass)) throw Error("Supply a single line.");
  const version = command === "create"
    ? await createBackup(from, to, pass)
    : restoreBackup(from, to, pass);
  console.log(command === "create" ? "Backup created." : "Database restored.", "Schema version", version);
}

main().catch(error => {
  console.error(error instanceof Error && !("code" in error) ? error.message : "Check the source and destination.");
  process.exitCode = 1;
});
