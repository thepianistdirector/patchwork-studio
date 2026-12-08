# Patchwork Studio Roadmap

> Build a useful small app visually, export it, and run it on your own machine.

**Status:** Planning and contributor-ready foundation (2026-12-08). Only the project contract package (`packages/project-schema`, `PS-Q01`) is merged; no runnable app, release, user count, or production claim exists. Quarters below represent our ambitious 12-month engineering arc and dependency order, not guaranteed delivery dates.

## Why Patchwork Studio Exists (User Outcome)

Every day, community food banks, mutual-aid networks, local clinics, neighborhood sports leagues, disaster-response teams, schools, cooperatives, and small teams run essential operations on fragile forms taped to spreadsheets—or get trapped in $30/seat/month SaaS builders that hike prices, break workflows without notice, or lock community records behind proprietary clouds. When a volunteer leaves or funding dips, the community loses its tool.

**What changes for people:** Patchwork Studio aims to make small operational software permanently **community-owned**. An organizer builds a real web app visually in minutes, exports a standalone Node bundle with zero dependency on Patchwork Studio, runs it on an old laptop, a Raspberry Pi, a $5 VPS, or their own Postgres database, and keeps owning their data and workflow forever.

## 12-Month Vision (December 2027)

By **December 2027**, our target is that **any non-technical community organizer or small team can assemble a real, production-grade operational web app in under 15 minutes visually, export a self-contained app with zero vendor lock-in, run it on SQLite or external Postgres with transactional integrity and signed outbound webhooks, and safely upgrade it over time as their community grows—without ever losing a single live record** (`owner: 2026-12-08-patchwork-studio-patchwork-studio-north-star-8a4677`, `2026-12-08-patchwork-studio-patchwork-studio-ambition-dire-cdaf47`).

### What Must Be True to Hit This Target

1. **Zero-drift single engine:** One deterministic interpreter powers Studio live preview, local SQLite exports, and external Postgres deployments—making "works in preview, breaks in export" structurally impossible.
2. **Real transactional workflows without writing SQL or code:** Atomic capacity enforcement, multi-step approval state machines, waitlists with automatic seat promotion, role-scoped coordinator views, CSV/JSON import-export, and auditable action logs all live declaratively in versioned JSON Schema 2020-12.
3. **Safe live-data evolution:** An organizer who exports v1 in March and collects 10,000 real records can edit the app visually in June, preview the exact non-destructive migration plan against a data snapshot, and upgrade their running app with one reversible command and encrypted backup.
4. **Sovereign operations out of the box:** Single-file SQLite default for zero-ops local use, external Postgres for multi-coordinator scale, HMAC-signed + SSRF-guarded outbound webhooks to connect to Slack/Discord/email relays/n8n, WCAG 2.2 AA accessibility, and English + Spanish UI.
5. **Ten real community blueprints + repo-reviewed extensions:** A curated library of 10+ remixable templates (with clearly fictional sample data) plus a typed, build-time extension contract so open-source contributors can add new fields, views, and actions without ever turning project JSON into an unsafe script runner.

## Target Users and First Contributors

- **First users:** Community organizers and small teams starting with volunteer shift coordination, expanding across mutual aid, clinics, lending libraries, and neighborhood groups (`owner: 2026-12-08-patchwork-studio-patchwork-studio-audience-98bc18`).
- **First contributors:** TypeScript, React, SQLite, and Postgres developers on [Tanduna](https://tanduna.com/projects/patchwork-studio) and GitHub building bounded, test-first packages and community templates.

## Scope Boundary (Guardrails We Will Not Violate)

- **Included from v0.1 (`owner: 2026-12-08-patchwork-studio-patchwork-studio-out-of-scope-c12d3c`):**
  - Declarative JSON Schema 2020-12 project format with stable opaque IDs and explicit migrations.
  - Local single-file SQLite (default) **and** an external Postgres storage adapter behind one narrow `StorageAdapter` contract.
  - Declarative outbound webhooks triggered on workflow events (HMAC-SHA256 signed, SSRF-guarded, isolated from storage transactions).
  - Local coordinator authentication (secure session cookies, Origin/CSRF checks, localhost default binding).
- **Out of scope (owner-ratified, `owner: 2026-12-08-patchwork-studio-patchwork-studio-out-of-scope-c12d3c`):**
  - Arbitrary user code execution inside project JSON.
  - Third-party runtime plugins or dynamic remote package loading.
  - Cloud sync, Patchwork-hosted builder or runtime, multi-tenant hosting, or hosted deployment automation.
  - Extension marketplace or mobile-native packaging.

## 12-Month Quarterly Arc

### Q1 — v0.1: Proof of Sovereignty & Exact Parity (`M1`–`M4`)

**What v0.1 must prove (`owner: 2026-12-08-patchwork-studio-patchwork-studio-first-release-20b981`):** Full preview-vs-export parity on the volunteer and shift signup application.

**What a user can do at the end of Q1:** Assemble tables, relations, a public signup form, coordinator saved views, an atomic capacity-checked confirmation action, and outbound webhooks in the browser Studio; test everything in an isolated localhost `PREVIEW`; export a standalone Node app; and run it locally on SQLite or external Postgres with zero dependency on Patchwork Studio and zero shift oversubscription under concurrent load.

- **M1 — Portable Project Contract & Core Validation (`PS-01`, `PS-02`):** JSON Schema 2020-12 contract, semantic reference/cycle validator, volunteer fixture, shared field codecs, and server-side edit allowlist (`PS-Q01`–`PS-Q03`).
- **M2 — Coordinator Views, Dual Storage & Outbound Webhooks (`PS-03`, `PS-04`):** Non-mutating saved views, SQLite `BEGIN IMMEDIATE` atomic confirmation, external Postgres `SELECT ... FOR UPDATE` adapter, and HMAC-signed SSRF-guarded webhooks (`PS-Q04`–`PS-Q07`).
- **M3 — Shared Runtime, Standalone Export & Parity Proof (`PS-05`):** Shared HTTP runtime with local coordinator sessions and CSRF/Origin protection, standalone app exporter, and automated preview-vs-export parity test suite (`PS-Q08`–`PS-Q09`).
- **M4 — Visual Studio UI, Volunteer Template & Extension Contract (`PS-06`):** React + Vite visual editor, fictional volunteer template, Playwright e2e coverage, and repo-reviewed extension specification (`PS-Q10`).

### Q2 — v0.3: Live-Data Evolution, Safe Backups & Everyday Workflows (`M5`–`M6`)

**What a user can do at the end of Q2:** Upgrade an already-deployed app after collecting real records without data loss, run one-command encrypted backups and CSV/JSON exports, manage waitlists and cancellations that automatically free or promote seats, and invite multiple coordinators with distinct roles (`admin`, `coordinator`, `viewer`).

- **M5 — Non-Destructive Schema Diff & Live Migrations:** Visual diff between project revisions, automatic safe SQLite/Postgres migration plans (blocking destructive drops unless explicitly confirmed), pre-upgrade snapshot backup, and rollback verification (`PS-Q11`).
- **M6 — Operational Safety, Waitlists & Multi-Coordinator RBAC:** Encrypted backup/restore + CSV/JSON export CLI (`PS-Q12`), CSV/JSON bulk import, declarative multi-state actions (waitlist, cancel-with-seat-release, multi-step approval), local multi-user coordinator RBAC, and 4 tested templates (Volunteer Shifts, Mutual-Aid Dispatch, Equipment Lending Library, Workshop/Clinic Booking).

### Q3 — v0.6: Rich Views, Bilingual UX & Verified Extension Ecosystem (`M7`–`M8`)

**What a user can do at the end of Q3:** View schedules on a calendar or Kanban board, track live remaining-seat rollups with zero custom code, run Studio and exported apps natively in English or Spanish on mobile or screen readers, inspect/replay failed outbound webhook deliveries, and adopt community-contributed repo-reviewed field/view/action extensions.

- **M7 — Rich Views, Declarative Rollups & Bilingual Accessibility:** Calendar and Kanban board views, printable rosters, conditional form fields, pure declarative read-only rollups (counts/remaining seats), English + Spanish i18n, and automated WCAG 2.2 AA accessibility gates.
- **M8 — Webhook Reliability & Build-Time Extension SDK:** Persistent webhook delivery queue with backoff and dead-letter replay UI, plus typed build-time Extension SDK and conformance test harness for repo-reviewed fields, views, and actions.

### Q4 — v1.0: The "15-Minute Sovereign App" & 10+ Community Blueprints (`M9`–`M10`)

**What a user can do at the end of Q4:** Pick from 10+ battle-tested community and small-team blueprints, tailor one visually in under 15 minutes, export a reproducible, auditable, bilingual, accessible app verified under 100k-record / 100-concurrency soak tests, and self-host it for years using documented Caddy/Nginx/Docker Compose TLS recipes—with zero SaaS fees or lock-in.

- **M9 — Blueprint Library & Remix Workflow:** 10+ open-licensed community templates (adding Community Pantry Inventory, Neighborhood Event RSVP, Facility Maintenance Log, Grant/Expense Approval Queue, Membership Renewals, and Cohort Roster), visual app-diff/remix inspector, and zero-lock-in self-hosting operations handbook.
- **M10 — Scale, Security & v1.0 Release Hardening:** 100k-record SQLite WAL & Postgres soak benchmarks, concurrency fuzzing on atomic actions, security/CSRF/SSRF audit pass (with any external paid audit subject to owner approval), reproducible export bundles with license/SBOM notices, and v1.0 release candidate gate.

## Contributor Quests (`tanduna/quests.json`)

Small, well-scoped quests live in [`tanduna/quests.json`](tanduna/quests.json) and matching GitHub issues labeled `quest`. Every quest ladders directly into Q1 (`PS-Q01`–`PS-Q10`) and Q2 (`PS-Q11`–`PS-Q12`). Historical task IDs (`PS-01`–`PS-06`) remain mapped in the catalog.

## Completion Evidence

A milestone or quest is marked complete only after its acceptance criteria are demonstrated in the repository, automated checks pass in CI, and the pull request is reviewed and merged. Documentation or local claims alone are never completion evidence.
