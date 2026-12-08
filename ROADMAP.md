# Patchwork Studio Roadmap

> Build a useful small app visually, export it, and run it on your own machine.

**Status:** Planning and launch-readiness baseline ratified on 2026-12-08. Application packages are not implemented yet; no release or usage claim exists. Order below expresses dependencies, not delivery dates.

## 12-Month North Star

Build a **local-first visual builder for exportable small applications** (data tables, forms, views, explicit actions, and outbound webhooks) paired with a small curated library of community templates and repository-reviewed extensions (`owner: 2026-12-08-patchwork-studio-patchwork-studio-north-star-8a4677`). Projects stay human-inspectable JSON and export into self-hostable Node apps that run without any hosted Patchwork service.

## Target Users and First Contributors

- **First users:** Community organizers and small teams who need practical tools without vendor lock-in, starting with a volunteer and shift signup application (`owner: 2026-12-08-patchwork-studio-patchwork-studio-audience-98bc18`).
- **First contributors:** TypeScript, React, SQLite, and Postgres developers contributing via [Tanduna](https://tanduna.com/projects/patchwork-studio) quests or GitHub pull requests.

## What v0.1 Must Prove

The first release (`v0.1`) must prove **full preview-vs-export parity** on the volunteer and shift signup workflow (`owner: 2026-12-08-patchwork-studio-patchwork-studio-first-release-20b981`):

1. A builder defines tables, relations, a public signup form, coordinator saved views, an atomic capacity-checked confirmation action, and optional outbound webhooks in canonical JSON.
2. Preview and exported apps execute the exact same validation, query, action, webhook, and storage contracts.
3. Confirming a volunteer signup runs atomically in SQLite (or external Postgres) and never exceeds shift capacity under concurrent requests.
4. The exported bundle runs locally on Node without Patchwork Studio or any hosted account, with documented local coordinator access and backup boundaries.

## Scope Boundary

- **Included from v0.1 (`owner: 2026-12-08-patchwork-studio-patchwork-studio-out-of-scope-c12d3c`):**
  - Declarative project JSON (JSON Schema 2020-12) with stable opaque IDs and explicit format migrations.
  - SQLite local single-file storage (default) **and** an external Postgres storage adapter implementing the same narrow `StorageAdapter` contract.
  - Declarative outbound webhooks triggered on workflow events (HMAC-signed, SSRF-guarded, isolated from primary storage transactions).
  - Local coordinator authentication (secure session cookies, Origin/CSRF checks, localhost default binding).
- **Explicitly out of scope for v0.1 (`owner: 2026-12-08-patchwork-studio-patchwork-studio-out-of-scope-c12d3c`):**
  - Arbitrary user code execution in project definitions.
  - Unreviewed third-party runtime plugins or dynamic remote package loading.
  - Cloud sync, hosted builder SaaS, multi-tenant hosting, or hosted deployment automation.
  - Extension marketplace or mobile-native packaging.

## Milestones and Observable Outcomes

Each milestone maps to bounded contributor quests in [`tanduna/quests.json`](tanduna/quests.json) and matching GitHub issues labeled `quest`. Historical task IDs (`PS-01`–`PS-06`) are preserved for continuity.

### M1 — Portable Project Contract and Core Validation (`PS-01`, `PS-02`)
**Outcome:** A validated canonical project schema, semantic reference checker, and shared signup validation / edit-policy core exist and pass automated tests.
- `PS-Q01`: Bootstrap TypeScript pnpm workspace and canonical project JSON Schema 2020-12 (`packages/project-schema`).
- `PS-Q02`: Add semantic reference/cycle validator and canonical volunteer-shifts fixture (`packages/project-schema`).
- `PS-Q03`: Implement shared field codecs, signup validation, and server-side edit allowlist (`packages/core`).

### M2 — Coordinator Views, Dual Storage, and Outbound Webhooks (`PS-03`, `PS-04`)
**Outcome:** Coordinator saved views never mutate records; atomic capacity-checked confirmation works identically on SQLite and external Postgres; outbound webhooks fire safely after commit.
- `PS-Q04`: Implement non-mutating coordinator saved-view query evaluator (`packages/core`).
- `PS-Q05`: Implement `StorageAdapter` interface and SQLite `BEGIN IMMEDIATE` atomic confirmation adapter (`packages/storage`).
- `PS-Q06`: Implement external Postgres storage adapter with row-locked atomic confirmation (`packages/storage-postgres`).
- `PS-Q07`: Implement declarative outbound webhook dispatcher with HMAC signing and SSRF guard (`packages/webhooks`).

### M3 — Shared Runtime, Standalone Export, and Parity Proof (`PS-05`)
**Outcome:** One HTTP runtime powers both localhost `PREVIEW` and exported standalone apps, and automated parity tests confirm identical behavior and persisted state across both.
- `PS-Q08`: Build shared HTTP runtime server with anonymous signup routes, coordinator sessions, CSRF/Origin checks, and `PREVIEW` mode (`packages/runtime-server`).
- `PS-Q09`: Build standalone app exporter and automated preview-vs-export parity test suite (`packages/exporter`).

### M4 — Visual Studio UI, Volunteer Template, and Extension Contract (`PS-06`)
**Outcome:** Organizers can assemble or load the volunteer template in the browser studio, preview it live, export a working app, and contributors can add bounded extensions under documented rules.
- `PS-Q10`: Build React + Vite Studio visual editor, fictional volunteer template, Playwright e2e specs, and repo-reviewed extension contract (`apps/studio`, `docs/extensions.md`).

## Completion Evidence

A milestone or quest is marked complete only after its acceptance criteria are demonstrated in the repository, automated checks pass in CI, and the pull request is reviewed and merged. Documentation or local claims alone are never completion evidence.
