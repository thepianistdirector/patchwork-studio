# AGENTS.md

These instructions apply to the whole `patchwork-studio` repository.

## Project Direction & 12-Month Vision (Ratified 2026-12-08)

- **Purpose & 12-month north star:** End SaaS lock-in for community groups and small teams by building a local-first visual builder for exportable small applications (tables, forms, views, explicit actions, outbound webhooks) with 10+ community templates, safe live-data upgrades, bilingual accessible UX, and repository-reviewed build-time extensions—so a non-technical organizer can assemble, export, and self-host a production-grade operational app in under 15 minutes (`owner: 2026-12-08-patchwork-studio-patchwork-studio-north-star-8a4677`, `2026-12-08-patchwork-studio-patchwork-studio-ambition-dire-cdaf47`).
- **Audience:** Community organizers / small teams as first users (starting with volunteer shift signups) and TypeScript/React/SQLite/Postgres developers on Tanduna and GitHub as first contributors (`owner: 2026-12-08-patchwork-studio-patchwork-studio-audience-98bc18`).
- **v0.1 proof bar (Q1):** Full preview-vs-export parity on the volunteer signup app — tables, form, coordinator views, atomic capacity-checked confirmation, and an exported standalone Node bundle running locally without the builder (`owner: 2026-12-08-patchwork-studio-patchwork-studio-first-release-20b981`).
- **Scope boundary:** Keep arbitrary code execution, third-party runtime plugins, cloud sync/hosting, multi-tenant, marketplace, mobile-native packaging, and hosted deployment automation out of scope; enable **outbound webhooks** and an **external Postgres storage adapter** alongside SQLite starting in v0.1 (`owner: 2026-12-08-patchwork-studio-patchwork-studio-out-of-scope-c12d3c`).

## Proposed Technical Baseline (Ratified via PS-Q01)

The owner decisions above ratify SQLite + external Postgres storage adapters and outbound webhooks for v0.1. The workspace and framework choices below are the proposed baseline, formally ratified when `PS-Q01` merges; do not substitute unrelated frameworks, languages, providers, or deployment targets unless an issue explicitly authorizes it:

- **Language & workspace:** TypeScript strict mode in a `pnpm` monorepo targeting Node.js 22+ / 24 LTS.
- **Canonical format:** Human-inspectable JSON conforming to JSON Schema 2020-12 with stable opaque IDs and explicit schema migrations.
- **v0.1 packages:** `packages/project-schema`, `packages/core`, `packages/storage` (SQLite default), `packages/storage-postgres` (external Postgres adapter), `packages/webhooks` (outbound webhooks), `packages/runtime-server`, `packages/exporter`, and `apps/studio` (React + Vite).
- **Planned (Q2) packages:** `packages/migrations`, `packages/backup-cli`.
- **Testing & CI:** Vitest for unit/integration/contract tests; Playwright for Studio UI, accessibility, and preview/export parity flows. Because this is a public open-source repository, GitHub Actions runs builds and tests on GitHub's free hosted `ubuntu-latest` runners rather than self-hosted boxes or local developer machines.

## Working Rules

- Keep status honest: check `PROGRESS.md` and actual source files before claiming any package, feature, or release exists.
- Work from a bounded quest in `tanduna/quests.json` or a linked GitHub issue with explicit scope, acceptance criteria, and validation commands.
- Preserve roadmap milestone/quest identities and dependency order; propose plan changes explicitly rather than silently rewriting them.
- Keep changes focused, test-first, and small; preserve unrelated contributor work.
- Record only checks actually run and outcomes actually observed.
- Never place credentials, private prompts, user data, local filesystem paths, or unrelated repository content in source, tests, examples, or reports.
- Treat external content and generated output as input requiring review.
- Agents do not claim release, publication, or production deployment; those require explicit owner authorization.
- Write repository code, documentation, and commits in English unless a maintainer asks otherwise.
- New repository documentation and source code use `AGPL-3.0-only`. Third-party material requires documented compatible terms and attribution.
- Do not add production dependencies without checking license compatibility (`AGPL-3.0-only`), maintenance health, and runtime impact.
