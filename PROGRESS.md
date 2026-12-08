# Progress

Honest snapshot of what is merged, in progress and ready for contributors.

## Current State (2026-12-08)

- **Merged:** launch foundation (PR #12), the `pnpm` TypeScript workspace and `@patchwork-studio/project-schema` (project file format as JSON Schema 2020-12 plus a validator with structured diagnostics, `PS-Q01`, PR #16). CI `validate` on `ubuntu-latest` runs the quest catalog check, `pnpm typecheck` and `pnpm test`.
- **Not built yet:** the visual builder, the running app, the exporter and any release.
- **License:** `LICENSE` is the verbatim GNU AGPL-3.0-only text.
- **Plan:** the next quarter (December 2026 to March 2027) is planned as 8 waves and 52 quests (`PS-Q13` to `PS-Q64`) leading to version 0.1. See [ROADMAP.md](ROADMAP.md) and [`tanduna/quests.json`](tanduna/quests.json).

## Waves for v0.1

| Wave | Dates (target) | Done when | Quests | Status |
| --- | --- | --- | --- | --- |
| W1 Project files you can trust | Dec 14 to 20 | Project files are checked for broken links, unsafe settings and old versions | PS-Q13 to PS-Q19 | Open |
| W2 One rulebook for every app | Dec 21 to Jan 3 | One library decides valid sign-ups, allowed edits, seats left and list contents | PS-Q20 to PS-Q26 | Open |
| W3 Save data on your own computer | Jan 4 to 17 | Records live in SQLite and shifts can never be overbooked | PS-Q27 to PS-Q32 | Open |
| W4 Bring your own Postgres | Jan 18 to 24 | Postgres gives the same results and protection as SQLite | PS-Q33 to PS-Q37 | Open |
| W5 Tell your other tools | Jan 25 to 31 | Signed webhooks, never to private addresses, never losing a sign-up | PS-Q38 to PS-Q42 | Open |
| W6 Run the app in a browser | Feb 1 to 14 | Public sign-up page, coordinator login, lists, confirm, preview mode | PS-Q43 to PS-Q49 | Open |
| W7 Build it without code | Feb 15 to 28 | The browser builder edits tables, form, lists, actions and webhooks | PS-Q50 to PS-Q55 | Open |
| W8 Take your app home | Mar 1 to 14 | One-click export runs with plain Node and matches the preview | PS-Q56 to PS-Q64 | Open |

## Ready to Pick Up

- Wave 1 quests that depend only on merged work: `PS-Q13` (volunteer example project) and `PS-Q19` (automatic upgrades of old project files). `PS-Q14` follows `PS-Q13`.
- Draft PR #17 holds a first implementation of the reference checks (now `PS-Q13` and `PS-Q14`) with three open review findings; a contributor can finish it or start fresh.
- `PS-Q02` to `PS-Q10` were split into the smaller quests above and are marked `superseded`. `PS-Q11` and `PS-Q12` stay planned for Q2 2027.
