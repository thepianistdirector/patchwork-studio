# Patchwork Studio

> Build a useful small app visually, export it, and run it on your own machine.

Patchwork Studio aims to end SaaS lock-in for community groups and small teams: an open-source, local-first visual builder designed so any organizer can assemble a real operational web app (tables, forms, saved views, atomic actions, and signed outbound webhooks) in minutes, export a standalone self-hostable Node app backed by SQLite or external Postgres, and run it forever on their own hardware with full data ownership.

**Status:** Foundation stage (2026-12-08). The `pnpm` workspace and `@patchwork-studio/project-schema` (the canonical JSON Schema 2020-12 project contract and its validator, quest `PS-Q01`, PR #16) are merged. There is no runnable builder or exported app yet. The next quest is `PS-Q02` (issue #3). See [PROGRESS.md](PROGRESS.md) for current merged work and [ROADMAP.md](ROADMAP.md) for the full 12-month vision and quarterly arc.

[Project on Tanduna](https://tanduna.com/projects/patchwork-studio) · [12-Month Roadmap](ROADMAP.md) · [Open Quests (`tanduna/quests.json`)](tanduna/quests.json) · [GitHub Issues](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3Aquest)

![AI-generated concept reference for Patchwork Studio](https://tanduna.com/project-references/patchwork-studio-concept.png)

*AI-generated visual concept reference. Not a screenshot of working software.*

## Why It Matters & Where We Are Going (12-Month Arc)

Community food banks, mutual-aid crews, local clinics, sports leagues, and small teams rely on brittle spreadsheets or expensive per-seat cloud builders that hold their data hostage. Our 12-month target (see [ROADMAP.md](ROADMAP.md)) is **a 15-minute sovereign app workflow**:

- **Q1 (`v0.1` — Proof of Sovereignty & Parity):** Build and export a complete volunteer & shift signup app with exact preview-vs-export parity, atomic capacity-checked confirmation in SQLite and external Postgres, and HMAC-signed, SSRF-guarded outbound webhooks.
- **Q2 (`v0.3` — Live-Data Evolution):** Visual schema diff & non-destructive migrations for upgrading running apps without losing records, encrypted backup/restore + CSV/JSON CLI, waitlists/approvals, and multi-coordinator RBAC.
- **Q3 (`v0.6` — Rich Views & Bilingual UX):** Calendar/Kanban views, declarative rollups, English + Spanish i18n, WCAG 2.2 AA accessibility gates, webhook retry/dead-letter inspection, and a build-time Extension SDK.
- **Q4 (`v1.0` — 10+ Community Blueprints):** Ten remixable operational templates, 100k-record soak verification, reproducible export bundles, and documented self-hosting recipes.

**Strict architectural guardrails:** No arbitrary code execution in project JSON, no third-party runtime plugins, no cloud sync or Patchwork-hosted builder/runtime, no multi-tenant SaaS, no marketplace, no mobile-native packaging, and no hosted deployment automation.

## Running Checks Locally

Prerequisites: Node.js 22+ (24 LTS target) and `pnpm`.

```bash
# Validate the Tanduna quest catalog (available now)
node scripts/validate-quests.mjs

# Workspace checks
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
```

## How to Contribute

Browse the quests on **[Tanduna](https://tanduna.com/projects/patchwork-studio)** (each open quest is a task there with its requirements) or on GitHub, and contribute with a **GitHub pull request**:

1. Browse open quests in [`tanduna/quests.json`](tanduna/quests.json) or GitHub issues labeled [`quest`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3Aquest) (start with [`good first issue`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) for beginner-friendly entry points).
2. Read [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md), and [`skills/patchwork-studio-contribution/SKILL.md`](skills/patchwork-studio-contribution/SKILL.md).
3. Comment on the quest's GitHub issue to claim it, implement a focused test-first branch, and run the quest's `test_command`.
4. Open a pull request linking the issue/quest, stating exact commands run and observed results, and disclosing any coding-agent assistance.

Code, tests, accessibility improvements, documentation, and templates with compatible licenses are all welcome.

## License

Repository documentation and source code are licensed under **`AGPL-3.0-only`**. See [LICENSE](LICENSE) for the full GNU Affero General Public License v3 text.
