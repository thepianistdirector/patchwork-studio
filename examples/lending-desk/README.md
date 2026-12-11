# Lend a sewing machine and keep the source

Use this offline example to design a checkout form and try a loan with fictional names. You can change the downloaded app in a text editor. There is no account, installation step or network dependency for the app.

This is an executable example for one browser tab. Its settings are specific to this exercise. [The full lending template](https://github.com/thepianistdirector/patchwork-studio/issues/106) still needs linked records, time-zone-aware overdue lists and parity on SQLite and Postgres. The example does not read or write v1 project files.

## Build your desk

Use Node 22.16+ or 24, Python 3 for a static file server and Chromium. From the repository root on Linux or macOS, create an empty directory for the editor.

```sh
desk=$(mktemp -d)
node examples/lending-desk/build.mjs "$desk/index.html"
python3 -m http.server 4173 --bind 127.0.0.1 --directory "$desk"
```

Open [the editor](http://127.0.0.1:4173/). Only this machine can reach the server. The editor and preview share one file.

1. Name the desk **Repair club**. Keep **Sewing machine** first. Give identical items distinct copy numbers. Change Borrower to **Member** and select **Include notes**. Finish editing before entering data. Each design change redraws the form and clears unsaved input.
2. In Preview, choose a due date and press **Check out** with Member blank. Focus returns to the missing field. Enter **River**, add **Carry case** and press Enter. Refresh the browser. One item should be out.
3. Try **Ash** with the same item and another date. The desk should explain why it cannot lend the same item twice. Tab to **Return**, activate it and submit again. Ash now has the machine.
4. Choose **Export HTML**. Save the download as `library.html` in a separate empty folder. Stop the editor with Ctrl+C.

## Run without Studio and make a change

Open a terminal in the folder containing only the download. Use a different port for this app.

```sh
python3 -m http.server 4174 --bind 127.0.0.1
```

Open [the standalone desk](http://127.0.0.1:4174/library.html). On a fresh origin the loan list is empty. Repeat the steps above. Open `library.html` in a text editor, find `"name": "Repair club"` inside the design block and replace Repair club with **Saturday desk**. Save and reload the same address. The heading changes. Ash still has the machine.

The download contains HTML, CSS, a JSON design and the same checkout code used in preview. The browser keeps current loans in local storage for that profile, host and port. Use a separate port for each desk. Clearing site data loses records. Changing an item name creates a different item. Returning an item removes its loan. No history, backup, shared locking, login or encryption is provided. Keep this on loopback with made-up data.

## Reproduce the proof

The browser test requires Git, Playwright and Chromium. It uses a temporary local Git history containing just the download. It closes the editor server, checks out the export in an empty worktree, compares the two journeys, changes the source and checks the saved row. The second test covers keyboard use, a narrow viewport, literal markup in a name and damaged browser storage.

With Playwright available to Node and Chromium on your path, run from the repository root.

```sh
CHROMIUM=$(command -v chromium) node --test examples/lending-desk/test.mjs
```

If Playwright is missing, install it for the test in a temporary directory first.

```sh
test_tools=$(mktemp -d)
npm install --prefix "$test_tools" --no-save playwright@1.62.1
export NODE_PATH="$test_tools/node_modules"
```

The example adds no dependencies to the workspace. Its browser checks are separate from the root unit suite. All example source and copy are original to this repository and covered by [AGPL-3.0-only](../../LICENSE).
