# Patchwork Studio

> Build a useful small app visually, export it, and run it on your own machine.

![Two organizers building an app on a laptop, drawn as a stitched paper quilt](docs/assets/cover.png)

*Illustration made with an image model, not a screenshot. See [docs/assets/IMAGES.md](docs/assets/IMAGES.md).*

## What it changes

Community groups and small teams (food banks, mutual-aid crews, clinics, sports leagues, tenant unions) run their daily work on spreadsheets and shared forms, or rent online app builders that charge per person, change without warning and keep the group's records on someone else's servers. When the money or the volunteer who set it up goes away, the group loses its tool.

Patchwork Studio lets an organizer build the small app their group needs, such as a volunteer sign-up sheet with a seat limit and a confirm button, by clicking instead of coding. Then they take it home: one folder that runs on an old laptop, a small single-board computer or the group's own server, with the data in a file they own. Nothing depends on this project or any online account.

**Who it is for:** organizers of community groups and small teams, starting with volunteer shift sign-ups. Developers who know TypeScript, React, SQLite or Postgres are our first contributors.

## What works today, and what does not exist yet

- **Works today:** the project file format (the plain text file that describes an app's tables, forms, lists, confirm button and messages) and a checker that rejects malformed files with exact error locations. That is all.
- **Does not exist yet:** the visual builder, the running app, the export, and any release. Version 0.1, planned for the end of February 2027, is the first complete app. See [PROGRESS.md](PROGRESS.md) for what is merged.

## Roadmap

![A builder screen drawn as quilt patches: a table, a form and a confirm button stitched together](docs/assets/builder.png)

- **Next 3 months (December 2026 to February 2027):** version 0.1. An organizer builds a volunteer sign-up app in the browser, tries it with test data, exports it and runs it on SQLite or Postgres, and tests prove the export behaves exactly like the preview. Six two-week waves: project files and rules you can trust; data safe on your own computer; your own Postgres and trusted messages; messages out, sign-up page in; coordinators at work and the builder begins; take your app home.
- **12 months (to December 2027):** safe upgrades of apps that already hold data, encrypted backups, waitlists and coordinator roles (Q2); calendars, Spanish and automatic accessibility checks (Q3); ten ready-made apps and version 1.0 tested with 100,000 records (Q4).
- **3 years:** the usual way a community group gets its software without renting it: more than a hundred ready-made apps, offline use, four languages, and apps from 2027 that still upgrade without losing a record.
- **5 years:** the project file becomes an open standard with independent implementations, and networks of groups share app designs and data with no central service.

The full roadmap, month by month and wave by wave, is in [ROADMAP.md](ROADMAP.md), and as data in [`tanduna/roadmap.json`](tanduna/roadmap.json).

![The app being packed into a fabric parcel and unpacked on a small home computer next to its data](docs/assets/export.png)

## How to help

The work is split into small quests, each with a goal, concrete steps, checkable acceptance criteria and one command that proves it. Browse them on **[Tanduna](https://tanduna.com/projects/patchwork-studio)**, in [`tanduna/quests.json`](tanduna/quests.json), or as GitHub issues labeled [`quest`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3Aquest) (start with [`good first issue`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)).

1. Pick an open quest whose dependencies are merged, and comment on its GitHub issue to claim it.
2. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).
3. Work test-first on a branch and run the quest's command.
4. Open a pull request that links the issue, lists the commands you ran and what you saw, and says whether a coding agent helped.

Code, tests, accessibility fixes, documentation, translations and ready-made app templates with compatible licenses are all welcome.

![Volunteers at a food bank; one signs up for a shift on a phone next to a wall board of shift slots](docs/assets/volunteers.png)

## Running the checks

Prerequisites: Node.js 22 or newer and `pnpm`.

```bash
node scripts/validate-quests.mjs   # check the quest catalog
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
```

## License

Code and documentation are licensed under **`AGPL-3.0-only`**. See [LICENSE](LICENSE).
