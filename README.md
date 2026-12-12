# Patchwork Studio

**Turn a spreadsheet into an app your group can keep.** Imagine two libraries sharing a better way to handle returns. Each keeps its own lending rules and borrower records. Each can run and change the app after the original volunteer leaves.

**[Try two lending counters](docs/handoff.md)** with the fictional spreadsheet in [draft #117](https://github.com/thepianistdirector/patchwork-studio/pull/117). Correct a repeated ID, export the app and close Studio. When both counters try to lend the sewing machine, one borrower gets it. You can edit the source yourself.

- [Share a return rule offline · #118](https://github.com/thepianistdirector/patchwork-studio/pull/118) without sending borrower names or changing who can borrow.
- [Restore a loan after an upgrade · #119](https://github.com/thepianistdirector/patchwork-studio/pull/119) and refuse a second checkout.
- **First contribution** — try the wrong ID in the sample. Can you find the right column without help? Describe the first confusing step on [#114](https://github.com/thepianistdirector/patchwork-studio/issues/114).

**On main** you can check the structure of an app design. The drafts above use a fixed example and a local SQLite file. They have no login or remote sync. The general editor and the volunteer signup release are ahead.

[Run the example](docs/handoff.md) · [Progress](PROGRESS.md) · [2036 goal](ROADMAP.md) · [Tanduna](https://tanduna.com/projects/patchwork-studio)

![Barcode and Item selected in the editor, with three fictional items ready to export](docs/assets/desk-preview.png)

*Local Chromium run of draft #117. The Contact column stays behind.*

## Check a field in a development checkout

Use Node.js 24 LTS and Corepack for the pnpm version pinned in [package.json](package.json). CI also targets Node 22. From a new directory, run the following commands.

```sh
git clone --branch main https://github.com/thepianistdirector/patchwork-studio.git
cd patchwork-studio
# Before the documentation lands on main, use its review ref in this fresh clone.
if [ ! -f docs/check-loan.mjs ]; then
  git fetch --no-tags origin refs/pull/110/head && git switch --detach FETCH_HEAD
fi
corepack pnpm install --frozen-lockfile
corepack pnpm build
node docs/check-loan.mjs
```

Expect an error at `/tables/0/fields/0/required` followed by `OK: Tool library`. Open [the example](docs/check-loan.mjs) and rename “Item” to “Equipment”. Keep the field ID so the form still points to it. The example checks JSON structure only. It cannot tell you whether a machine is already on loan.

## Help with the first real app

Our first release target is a volunteer signup desk. The last seat and the last sewing machine share the same question. What happens when two people ask for the same thing?

A useful first contribution is to reproduce [PS-Q13 · #21](https://github.com/thepianistdirector/patchwork-studio/issues/21) on [draft #111](https://github.com/thepianistdirector/patchwork-studio/pull/111). Change one form field ID to a missing ID. Check whether the diagnostic points to the exact field, then restore the ID. Report any confusing wording with the failing path. Coordinate on the issue before opening a competing implementation.

[Contribution guide](CONTRIBUTING.md) · [Quest guide](docs/quests.md) · [Roadmap](ROADMAP.md) · [AGPL-3.0-only](LICENSE)

![Two organizers planning a tool together in a quilt illustration](docs/assets/cover.png)

[Screenshot and illustration credits](docs/assets/IMAGES.md)
