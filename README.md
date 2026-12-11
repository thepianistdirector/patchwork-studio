# Patchwork Studio

**Build a small app your group can keep.** Imagine a library with one sewing machine and two borrowers. A volunteer picks the fields, tries the checkout form and takes home readable source. When the next volunteer wants a different label, they can edit the app without opening Studio.

**Today on main** you can check the structure of an app design, find an invalid field and fix it. The visual editor, saved loans and standalone export are goals. There is no release. [Try the library exercise](docs/lending.md) · [Check progress](PROGRESS.md) · [Find work on Tanduna](https://tanduna.com/projects/patchwork-studio)

## Try a broken checkout form

Use Node.js 24 LTS and pnpm with the version pinned in [package.json](package.json). CI also targets Node 22. From a new directory, run the following commands.

```sh
git clone https://github.com/thepianistdirector/patchwork-studio.git
cd patchwork-studio
pnpm install --frozen-lockfile
pnpm build
node docs/check-loan.mjs
```

Expect an error at `/tables/0/fields/0/required` followed by `OK: Tool library`. Open [the example](docs/check-loan.mjs) and rename “Item” to “Equipment”. Keep the field ID so the form still points to it. The example checks JSON structure only. It cannot tell you whether a machine is already on loan.

## Help with the first real app

Our first release target is a volunteer signup desk. The last seat and the last sewing machine share the same question. What happens when two people ask for the same thing?

Start with [PS-Q13 · #21](https://github.com/thepianistdirector/patchwork-studio/issues/21). Compare the [parked validator](https://github.com/thepianistdirector/patchwork-studio/pull/17) with the latest open PRs before editing. Change one form field ID to a missing ID. A useful regression test checks the exact path, then restores the ID and expects no errors. Coordinate on the issue first.

[Contribution guide](CONTRIBUTING.md) · [Quest guide](docs/quests.md) · [Roadmap](ROADMAP.md) · [AGPL-3.0-only](LICENSE)

![Two organizers planning a tool together in a quilt illustration](docs/assets/cover.png)

[Illustration credits](docs/assets/IMAGES.md)
