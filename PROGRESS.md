# Progress

Honest snapshot of what is merged, in progress, and ready for contributors.

## Current State (2026-12-08)

- **Repository status:** Contributor-ready launch foundation merged in PR #12 (`1950880`). `PS-Q01` merged in PR #16 (`d43c07c`): `pnpm` TypeScript workspace plus `@patchwork-studio/project-schema` (JSON Schema 2020-12 contract, `Ajv2020` validator with structured diagnostics, built ESM package). CI `validate` on `ubuntu-latest` runs `pnpm typecheck` and `pnpm test` (8 tests). No runnable builder or exported app yet.
- **License verification:** `LICENSE` is verbatim GNU AGPL-3.0-only; verified via `gh api repos/thepianistdirector/patchwork-studio/license --jq .license.spdx_id` returning `AGPL-3.0`.
- **Owner direction & 12-month ambition ratified (2026-12-08):**
  - 12-month vision: end SaaS lock-in for community groups and small teams so any organizer can assemble, export, self-host, and safely evolve a production-grade operational app in under 15 minutes.
  - First users/contributors: community organizers & small teams (volunteer shifts first); TypeScript/React/SQLite/Postgres developers on Tanduna and GitHub.
  - Q1 (`v0.1`) proof bar: full preview-vs-export parity on the volunteer signup app with atomic confirmation in SQLite/external Postgres, signed SSRF-guarded outbound webhooks, and local standalone export.
  - Guardrails: arbitrary code execution, third-party runtime plugins, cloud sync/hosting, multi-tenant, marketplace, mobile-native packaging, and hosted deployment automation stay out of scope.

## 12-Month Milestones

| Quarter / Milestone | Scope | Status |
| --- | --- | --- |
| Launch Readiness | Ratified direction, README, ROADMAP, AGENTS, CONTRIBUTING, `tanduna/quests.json`, CI validation, GitHub quest issues | Merged (PR #12, `1950880`) |
| Q1 · M1 | Workspace bootstrap, canonical JSON Schema 2020-12, semantic validator, core codecs & edit allowlist (`PS-Q01`–`PS-Q03`) | In progress (`PS-Q01` merged in PR #16; `PS-Q02`–`PS-Q03` open) |
| Q1 · M2 | Coordinator saved views, SQLite adapter, external Postgres adapter, outbound webhooks (`PS-Q04`–`PS-Q07`) | Planned |
| Q1 · M3 | Shared HTTP runtime server, standalone exporter, preview-vs-export parity tests (`PS-Q08`–`PS-Q09`) | Planned |
| Q1 · M4 | React + Vite Studio UI, volunteer template, Playwright specs, extension docs (`PS-Q10`) | Planned |
| Q2 · M5–M6 | Non-destructive live schema diff & migrations (`PS-Q11`), encrypted backup/restore & CSV/JSON CLI (`PS-Q12`), waitlists/approvals, multi-coordinator RBAC, 4 templates | Planned |
| Q3 · M7–M8 | Calendar/Kanban views, declarative rollups, English + Spanish i18n, WCAG 2.2 AA gates, webhook retry/DLQ UI, build-time Extension SDK | Planned |
| Q4 · M9–M10 | 10+ community blueprints, visual remix/diff, 100k-record soak & concurrency fuzzing, reproducible bundles, v1.0 release candidate | Planned |

## Ready to Pick Up

- See [`tanduna/quests.json`](tanduna/quests.json) (12 bounded quests) and GitHub issues labeled `quest` / `good first issue`.
- `PS-Q02` (Issue #3, `good first issue`) is unblocked. Draft PR #17 holds a first implementation with three open review findings listed on the PR; a contributor can finish it or start fresh.
- Every later quest depends on `PS-Q02` or `PS-Q03`, directly or transitively (see `depends_on` in the catalog).
