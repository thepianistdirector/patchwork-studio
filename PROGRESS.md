# Progress

Honest snapshot of what is merged, in progress, and ready for contributors.

## Current State (2026-12-08)

- **Repository status:** Contributor-ready launch pack in progress (no application packages merged yet; `packages/*` and `apps/studio` begin immediately after T1 merges).
- **License verification:** `LICENSE` is verbatim GNU AGPL-3.0-only; verified via `gh api repos/thepianistdirector/patchwork-studio/license --jq .license.spdx_id` returning `AGPL-3.0`.
- **Owner direction ratified (2026-12-08):**
  - 12-month north star: local-first visual builder for exportable small apps with community templates and repo-reviewed extensions.
  - First users/contributors: community organizers & small teams (volunteer shifts first); TypeScript/React/SQLite/Postgres developers on Tanduna and GitHub.
  - v0.1 release bar: full preview-vs-export parity on the volunteer signup app with atomic confirmation and local standalone export.
  - Scope: outbound webhooks and external Postgres storage adapter included from v0.1; arbitrary code execution, third-party runtime plugins, cloud sync/hosting, multi-tenant, marketplace, mobile-native packaging, and hosted deployment automation stay out of scope.

## Milestones

| Milestone | Scope | Status |
| --- | --- | --- |
| Launch Readiness | Ratified roadmap, AGENTS, README, CONTRIBUTING, `tanduna/quests.json`, CI validation, GitHub quest issues | In progress (T1) |
| M1 | Workspace bootstrap, canonical JSON Schema 2020-12, semantic validator, core codecs & edit allowlist (`PS-Q01`–`PS-Q03`) | Planned |
| M2 | Coordinator saved views, SQLite adapter, external Postgres adapter, outbound webhooks (`PS-Q04`–`PS-Q07`) | Planned |
| M3 | Shared HTTP runtime server, standalone exporter, preview-vs-export parity tests (`PS-Q08`–`PS-Q09`) | Planned |
| M4 | React + Vite Studio UI, volunteer template, Playwright specs, extension docs (`PS-Q10`) | Planned |

## Ready to Pick Up

- See [`tanduna/quests.json`](tanduna/quests.json) and GitHub issues labeled `quest` / `good first issue`.
- Foundation quest `PS-Q01` has zero prerequisites and unblocks the rest of M1.
