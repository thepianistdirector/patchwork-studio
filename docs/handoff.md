# Two libraries, one improvement

A neighborhood library lends a sewing machine to members. A workshop across town accepts walk-ins. Both want to inspect a machine before lending it again. Sharing that one improvement should never change who can borrow or expose a borrower.

## What an organizer should be able to do

1. Choose a CSV from a spreadsheet. Check the assistant’s proposed item number against two rows. If it picked a repeated category, select the barcode instead. Review which columns leave the sheet before accepting.
2. Start the desk without Studio. Two counters try the same barcode. Keep the first loan. Explain the second refusal. A return for an older loan must never clear a newer one.
3. Send only the inspection rule and its fictional replay to another maintainer. Review the proposed change beside local policy. If someone edited the desk during review, start from the new version. Reject a proposed change to eligibility.
4. Upgrade the populated copy. Restore an authenticated backup into an empty directory. With Studio still closed, check the original loan and history, attempt a duplicate, return the machine and lend it again.

These are acceptance checks. A passing schema check proves structure. Independent operation requires the exported process and a persisted record. Recovery requires a fresh target, an integrity check and a successful replay.

## Work that can be reviewed independently

The three issues below use the merged TypeScript workspace. They are separate from the published v1 milestones. Each issue limits its own paths and lists the checks to run. Start from its branch once available. From the repository root run `pnpm install --frozen-lockfile` before the focused check.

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
