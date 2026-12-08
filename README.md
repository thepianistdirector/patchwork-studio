# Patchwork Studio

> Build a useful small app visually, export it, and run it on your own machine.

Patchwork Studio is an open-source, local-first visual builder (in early foundation) designed to let community groups and small teams assemble small practical applications from data tables, forms, saved views, explicit actions, and outbound webhooks, export them as self-hostable Node apps backed by SQLite or external Postgres, and run them independently without a hosted vendor owning their data or logic.

**Status:** Planning and contributor-ready foundation (2026-12-08). No application packages are merged yet; right now contributors can validate the quest catalog locally (`node scripts/validate-quests.mjs`), and implementation begins with `PS-Q01`. See [PROGRESS.md](PROGRESS.md) for current merged work and [ROADMAP.md](ROADMAP.md) for v0.1 milestones.

[Project on Tanduna](https://tanduna.com/projects/patchwork-studio) · [Roadmap](ROADMAP.md) · [Open Quests (`tanduna/quests.json`)](tanduna/quests.json) · [GitHub Issues](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3Aquest)

![AI-generated concept reference for Patchwork Studio](https://tanduna.com/project-references/patchwork-studio-concept.png)

*AI-generated visual concept reference. Not a screenshot of working software.*

## What v0.1 Proves

The first release (`v0.1`) builds and exports a complete **volunteer and shift signup application** with strict **preview-vs-export parity**:

- **Canonical portable JSON:** Tables, fields, relations, forms, saved views, explicit actions, and outbound webhooks stored as human-inspectable JSON Schema 2020-12 with stable opaque IDs.
- **Atomic capacity confirmation:** Confirming a volunteer signup checks remaining shift capacity inside a single transaction (`BEGIN IMMEDIATE` in SQLite; row-locked transaction in external Postgres) and logs the action result without ever oversubscribing a shift.
- **Dual storage & outbound webhooks:** Local single-file SQLite by default, external Postgres adapter behind the same `StorageAdapter` contract, and HMAC-signed, SSRF-guarded outbound webhooks for workflow events.
- **Standalone local export:** Exported apps run locally with Node and compiled assets, anonymous signup routes, and locally provisioned coordinator sessions—with zero dependency on Patchwork Studio or any cloud account.

**Out of scope for v0.1:** arbitrary code execution, third-party runtime plugins, cloud sync/hosting, multi-tenant SaaS, marketplace, mobile-native packaging, and hosted deployment automation.

## Running Checks Locally

Prerequisites: Node.js 22+ (24 LTS target) and `pnpm`.

```bash
# Validate the Tanduna quest catalog (available now)
node scripts/validate-quests.mjs

# Workspace checks (available once PS-Q01 merges)
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
```

## How to Contribute

You can contribute either through **[Tanduna](https://tanduna.com/projects/patchwork-studio)** or directly via a **GitHub pull request**:

1. Browse open quests in [`tanduna/quests.json`](tanduna/quests.json) or GitHub issues labeled [`quest`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3Aquest) (look for [`good first issue`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) to start fast).
2. Read [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md), and the public contribution skill [`skills/patchwork-studio-contribution/SKILL.md`](skills/patchwork-studio-contribution/SKILL.md).
3. Comment on the issue or pick up the quest on Tanduna, implement a focused branch with tests covering failure modes first, and run the quest's `test_command`.
4. Open a pull request linking the issue/quest, stating exact commands run and observed results, and noting any agent assistance used.

Code, tests, accessibility improvements, documentation, and templates with compatible licenses are all welcome.

## License

Repository documentation and source code are licensed under **`AGPL-3.0-only`**. See [LICENSE](LICENSE) for the full GNU Affero General Public License v3 text.
