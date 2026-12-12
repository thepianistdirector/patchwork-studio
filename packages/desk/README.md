# From a spreadsheet to a working lending desk

Two trusted volunteers can use separate tabs on one computer. The library checks membership. The workshop accepts walk-ins. Both counters use the same SQLite inventory. This fixed local exercise uses fictional data. It has no login, remote access, independent replicas or automatic sync.

## Try the correction

Use Node 24 LTS and the pinned pnpm. From the repository root on the local desk branch, run the following commands. Choose a new, private output directory. The editor refuses an existing path.

```sh
pnpm install --frozen-lockfile
pnpm --filter @patchwork-studio/desk build
node packages/desk/dist/editor.js ./my-desk
```

1. Open the loopback address printed in the terminal. The local assistant suggests **ID** because its header matches a known name. It compares pairs of characters against a small vocabulary. A weak match leaves the field blank for you to choose. It makes no external calls. The repeated Tools ID blocks export.
2. Choose **Barcode** for the item number. Check the three items. Only the two selected columns will be copied. You can also enter a UTF-8 comma-separated sheet with a header and up to 2,000 rows. Give each physical copy a distinct number.
3. Select **Export independent app**. Stop the editor with Ctrl+C. Move only the new folder to a clean directory with Node installed. No install step is needed inside the export.
4. In the folder run `node app.js`. Open its local address in two tabs. Follow [the operator guide](ui/RUN.md). The folder includes readable JavaScript and HTML, a license and the selected inventory. Keep it private and outside version control.
5. Try lending the sewing machine to River without checking membership. Correct the error. Changing the borrower clears the membership check. At the workshop, try lending it to Ash. The first loan survives. Return the machine, lend to Ash and try returning River’s older loan in the stale tab. Refresh to confirm Ash still has it.

## Adopt an improvement

Under **Review a return rule**, copy the design for the intended counter. Only the opaque target, version and policies appear. Use **Suggest inspection after return**, preview the change and confirm it. The desk checks the target, revision and reviewed return mode. A stale proposal must fail even when a restored database has reused the revision. Regenerate older proposals with the current review tool. In inspection mode, even a return at the workshop must be cleared by the lending desk. Quarantine requires both steps at the original desk. Shelf allows immediate reuse. The lending desk’s current policy applies at return time.

Keep the source and SQLite file together. Reopening checks that the IDs and names match the exported inventory in order. Identical inventories can belong to different desks, so also verify the restored data against the original. Stop the app before copying it or running `node app.js upgrade`. The additive upgrade preserves item IDs, rules and outstanding loans. A real backup needs protection and a restore test. Never share the live folder as a design.

## Evidence

`pnpm --filter @patchwork-studio/desk test` builds the package and tests import, SQLite transactions, a standalone HTTP process, origin rejection, restart and upgrade. The independent browser check uses local Playwright and Chromium. With Playwright resolvable by Node, run from the repository root.

```sh
CHROMIUM=$(command -v chromium) node --test packages/desk/test/browser.mjs
```

Only trusted operators should run this loopback example. Its same-origin key prevents unsolicited browser submissions. Any local user able to reach the port can open the UI. Membership is an operator attestation. The example cannot establish production authorization or prove parity for the general v1 project format.
