# Patchwork Studio

**Turn a spreadsheet into an app your group can keep.** Imagine two libraries sharing a better way to handle returns. Each keeps its own lending rules and borrower records. Each can run and change the app after the original volunteer leaves.

**[Try the working lending desk](https://github.com/thepianistdirector/patchwork-studio/blob/b1a26f93eac958b075a4d5fac058ed81421e5403/examples/lending-desk/README.md)** in [draft #113](https://github.com/thepianistdirector/patchwork-studio/pull/113). Set the borrower label, include notes, correct a blank checkout and export a standalone HTML file. This single-tab example stores fictional loans in the browser. Shared records and the full editor are still ahead.

**On main** you can check an app design and fix a structural error. There is no release. [Library exercise](docs/lending.md) · [Progress](PROGRESS.md) · [Tanduna](https://tanduna.com/projects/patchwork-studio)

The release test goes further. A first-time organizer must adapt the desk, export it, run it without Studio and restore its loans after an upgrade. The browser example covers the handoff only.

[Follow the two-desk walkthrough](docs/handoff.md) · [See the 2036 goal](ROADMAP.md)

## Check a field in a development checkout

Use the documentation branch for this example. The file is absent from the current main branch. Use Node.js 24 LTS and pnpm with the version pinned in [package.json](package.json). CI also targets Node 22. From a new directory, run the following commands.

```sh
git clone --branch docs/ownership-roadmap https://github.com/thepianistdirector/patchwork-studio.git
cd patchwork-studio
pnpm install --frozen-lockfile
pnpm build
node docs/check-loan.mjs
```

Expect an error at `/tables/0/fields/0/required` followed by `OK: Tool library`. Open [the example](docs/check-loan.mjs) and rename “Item” to “Equipment”. Keep the field ID so the form still points to it. The example checks JSON structure only. It cannot tell you whether a machine is already on loan.

## Help with the first real app

Our first release target is a volunteer signup desk. The last seat and the last sewing machine share the same question. What happens when two people ask for the same thing?

A useful first contribution is to reproduce [PS-Q13 · #21](https://github.com/thepianistdirector/patchwork-studio/issues/21) on [draft #111](https://github.com/thepianistdirector/patchwork-studio/pull/111). Change one form field ID to a missing ID. Check whether the diagnostic points to the exact field, then restore the ID. Report any confusing wording with the failing path. Coordinate on the issue before opening a competing implementation.

[Contribution guide](CONTRIBUTING.md) · [Quest guide](docs/quests.md) · [Roadmap](ROADMAP.md) · [AGPL-3.0-only](LICENSE)

![Two organizers planning a tool together in a quilt illustration](docs/assets/cover.png)

[Illustration credits](docs/assets/IMAGES.md)
