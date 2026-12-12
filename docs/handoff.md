# Two libraries, one improvement

A neighborhood library lends a sewing machine to members. A workshop across town accepts walk-ins. Both want to inspect a machine before lending it again. Sharing that one improvement should never change who can borrow or expose a borrower.

## Run the drafts locally

Use Node 24 LTS, Corepack with the pinned pnpm version, Git, tar and Bash on a private machine. Use fictional data throughout. These examples have no user accounts. Both counters must use the same local database. You can stop after the first exercise. The others need neither an AI account nor MCP.

Open a fresh Bash shell in an empty directory. Review the drafts before running their code. The setup checks that each pinned revision belongs to its PR and extracts it separately. Keep this shell open and save the printed workspace path. Ctrl+C stops a running app so you can continue in the same shell. If setup fails, the shell exits. Stop on any unexpected error.

```bash
set -o pipefail
set +e
git clone https://github.com/thepianistdirector/patchwork-studio.git studio || exit 1
cd studio || exit 1
lab=$(mktemp -d) || exit 1
printf 'Workspace %s\n' "$lab"
prepare() {
  git fetch --no-tags origin "refs/pull/$3/head" &&
    git merge-base --is-ancestor "$2" FETCH_HEAD &&
    mkdir "$lab/$1" &&
    git archive "$2" | tar -xf - -C "$lab/$1" &&
    (cd "$lab/$1" && corepack pnpm install --frozen-lockfile && corepack pnpm build)
}
prepare editor 82a137031e208d389bab6be4d22b4936472d1ba2 117 || exit 1
node "$lab/editor/packages/desk/dist/editor.js" "$lab/desk"
```

### 1. Find the right column and leave with an app

Open the address printed by [the editor · #117](https://github.com/thepianistdirector/patchwork-studio/pull/117). The assistant picks **ID**, but two rows say Tools. See the error on row 3. Select **Barcode** under **Item number**. Check **Item** under **Item name**. You should see A01, A02 and B01. The contact names stay out of the export.

Select **Export independent app**, then stop the editor with Ctrl+C. Before the first launch, save a clean copy of the source and sample inventory for the restore. Keep both copies private.

```bash
cp -R "$lab/desk" "$lab/restored" || exit 1
node "$lab/desk/app.js"
```

Open the new address twice. At **Library**, try checking out the sewing machine to River without checking membership. Correct the error. At **Workshop**, try lending A01 to Ash. Refresh the inventory. River still holds the machine. Leave the loan open and stop the app with Ctrl+C.

### 2. Share a rule and resolve a conflict

```bash
prepare exchange 90378ec92432350cf6955408fea659cede709f98 118 || exit 1
echo "$lab/exchange/packages/desk-tools/dist/review.html"
node "$lab/desk/app.js"
```

**Reload both desk tabs at the newly printed address after every restart.** Each launch creates a new request key. Older tabs cannot submit changes.

Open [the review page · #118](https://github.com/thepianistdirector/patchwork-studio/pull/118) from the printed file path in a separate tab. If your browser blocks local files, use the [local review server](#local-review-server). The page can work offline once loaded.

1. At **Workshop** in the running app, open **Review a return rule**. Select **Suggest inspection after return**, **Preview change**, then **Apply reviewed change**. At **Library**, repeat the suggestion but replace `"inspect"` with `"quarantine"` before previewing and applying. Both counters started with `shelf`. The library now also requires returns at the original counter.
2. On the offline page, set **Original rule** to Shelf. Describe “Check for damage” and choose **Suggest a rule**. Verify Inspect, then **Prepare feature**. Save the JSON and instructions. Inspect them before sharing. Only the rule and its baseline should travel. Keep the app folder, counter designs, patch and database local.
3. Open the saved JSON with **Open a shared rule**. Copy the library’s **Current design** from the running app into **Local design**. **Compare rules** should report a conflict. Try **Keep local rule** and check that no patch appears.
4. Compare again and **Propose incoming rule**. Paste **Patch for the operator** into the library’s **Proposed change**. Preview the change from quarantine to inspect. The current `desk-change/2` patch includes the reviewed return mode. Regenerate earlier patches instead of editing their format. Membership stays required. Apply it once and try previewing the same patch again. It must be refused as stale. Stop the running app.

### 3. Upgrade, restore and change the source

Use a private filesystem that supports hard links. The [recovery tool · #119](https://github.com/thepianistdirector/patchwork-studio/pull/119) briefly stages plaintext and supports SQLite files up to 64 MiB. Use a unique test passphrase and keep it separately. Turn off shell tracing. Stop on any error and preserve the original.

```bash
prepare recovery 54bc5452eec2273ff2631858c7e63a161d1a66b6 119 || exit 1
tool="$lab/recovery/packages/sqlite-rehearsal/dist/cli.js"
cp -R "$lab/desk" "$lab/before-upgrade" || exit 1
node "$lab/desk/app.js" upgrade || exit 1
read -rs -p 'Test passphrase (12 or more characters) ' pass || exit 1
printf '\n'
printf '%s' "$pass" | node "$tool" create "$lab/desk/desk.sqlite" "$lab/sealed.pw" || exit 1
printf '%s' "$pass" | node "$tool" restore "$lab/sealed.pw" "$lab/restored/desk.sqlite" || exit 1
unset pass
node "$tool" compare "$lab/desk/desk.sqlite" "$lab/restored/desk.sqlite" || exit 1
echo "$lab/restored/desk.html"
```

Expect **Snapshots match** and schema version 2. Edit the `h1` in the printed HTML file to say “Saturday desk”. Run `node "$lab/restored/app.js"`. Reload both desk tabs at the restored app’s address. No workspace packages or editor are needed. Confirm the heading, the outstanding loan, the library membership check and four events. Try lending A01 again. The app should refuse.

Open a second tab while River still has the machine. Return it at the workshop in the first tab. Clear the inspection at the library. Lend it to Ash at the workshop. Try River’s old **Return** button in the second tab. Refresh and verify Ash still holds A01. Keep the original intact until the check passes. Temporary folders are unsuitable for long-term storage.

### Local review server

If needed, stop the desk temporarily and run the following in the same shell. This serves only the review page on loopback. Open the printed address. Once the page loads, stop the server with Ctrl+C and restart `node "$lab/desk/app.js"`. Reload both desk tabs at the new address, leaving the separate review tab open.

```bash
node --input-type=module - "$lab/exchange/packages/desk-tools/dist/review.html" <<'NODE'
import { createServer } from "node:http"
import { readFileSync } from "node:fs"
const page = readFileSync(process.argv[2])
const server = createServer((request, response) => {
  response.setHeader("Content-Type", "text/html")
  response.end(page)
})
server.listen(0, "127.0.0.1", () => console.log("http://127.0.0.1:" + server.address().port))
NODE
```

## Repeat the checks

Run these commands after all three builds. The first test suite starts two independent Node processes and submits competing loans against one SQLite file. Exactly one checkout should succeed. The second suite checks replay and selective exchange. The third checks archive integrity and restoration.

```bash
(cd "$lab/editor" && corepack pnpm --filter @patchwork-studio/desk test) || exit 1
(cd "$lab/exchange" && corepack pnpm --filter @patchwork-studio/desk-tools test) || exit 1
(cd "$lab/recovery" && corepack pnpm --filter @patchwork-studio/sqlite-rehearsal test) || exit 1
```

From the same clone, use the documentation check below. If it has not reached main, fetch the documentation PR first. Read [the script](check-handoff.mjs) before running it. It imports the three builds above and uses a new temporary folder with fictional records.

```bash
if [ ! -f docs/check-handoff.mjs ]; then
  git fetch --no-tags origin refs/pull/110/head && git switch --detach FETCH_HEAD
fi
node docs/check-handoff.mjs "$lab"
```

Expect two confirmations. First, a restored copy with the same target and revision but a different rule refuses the old proposal at preview and application. Second, the offline replay agrees with the SQLite desk for all three return rules. Each refusal must have the expected cause. An unexpected storage error fails the exercise.

## Work that can be reviewed independently

The editor and review page exchange desk-change/2 proposals. Test the pair together whenever either revision changes. Keep recovery checks tied to the desk that produced the database.

The three issues below use the merged TypeScript workspace. They are separate from the published v1 milestones. Each issue limits its own paths and lists the checks to run. From the corresponding extracted repository root run `pnpm install --frozen-lockfile` before the focused check.

| Exercise | First failing check | Scope and proof | Outside scope |
| --- | --- | --- | --- |
| [Sheet to local desk #114](https://github.com/thepianistdirector/patchwork-studio/issues/114) | Reuse one number in two rows. Reject export until corrected. | `packages/desk` · `pnpm --filter @patchwork-studio/desk test` plus a browser replay | No v1 project import or production identity |
| [Exchange an improvement #115](https://github.com/thepianistdirector/patchwork-studio/issues/115) | Submit a stale proposal and a packet carrying a borrower. Reject both. | `packages/desk-tools` · `pnpm --filter @patchwork-studio/desk-tools test` | No live record access or unattended writes |
| [Recovery drill #116](https://github.com/thepianistdirector/patchwork-studio/issues/116) | Damage a backup. Keep the destination absent. | `packages/sqlite-rehearsal` · `pnpm --filter @patchwork-studio/sqlite-rehearsal test` | No destructive replace, Postgres or v1 archive |

## How the assistant fits

The intended sequence is **infer → preview → replay a conflict → export**. A typed operation should give a human, callable module, CLI, API or MCP client the same answer to the same input. Reading a suggestion grants no authority to save it. The operator decides which fields to share, sees a diff and confirms against the current revision. A file handoff must work without MCP. Use Markdown for instructions, versioned JSON for proposals and editable source for the application. Keep records and encrypted backups on a separate path.

Start on the device. A future remote option needs explicit consent to the provider, data and price on each request. Keep sign-in local to each compatible client. Codex, Claude Code, Antigravity and T3 Code are interoperability targets. An embedded SDK or hosted interface needs a supported provider route of its own. Never relay consumer tokens, assume API credits or fall back silently.

## What to measure

Ask a first-time organizer to work from a fresh environment. Count help requests, time to a usable service, the first failure and whether they recover. Include abandoned attempts in the denominator. Time the standalone restart separately from backup recovery. Check that local edits survive the upgrade and that losses, double loans and unintended disclosures stay at zero. The [roadmap](../ROADMAP.md) defines the larger trial. No human study or load result is implied.
