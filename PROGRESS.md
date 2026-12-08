# Progress

Honest snapshot of what is merged, in progress and ready for contributors.

## Current State (2026-12-08)

- **Merged:** launch foundation (PR #12), the `pnpm` TypeScript workspace and `@patchwork-studio/project-schema` (project file format as JSON Schema 2020-12 plus a validator with structured diagnostics, `PS-Q01`, PR #16). CI `validate` on `ubuntu-latest` runs the quest catalog check, `pnpm typecheck` and `pnpm test`.
- **Not built yet:** the visual builder, the running app, the exporter and any release.
- **License:** `LICENSE` is the verbatim GNU AGPL-3.0-only text.
- **Plan:** the next quarter (December 8, 2026 to March 1, 2027) is planned as 6 two-week waves and 52 quests (`PS-Q13` to `PS-Q64`) leading to version 0.1. See [ROADMAP.md](ROADMAP.md) and [`tanduna/quests.json`](tanduna/quests.json).

## Waves for v0.1

| Wave | Done when | Quests | Status |
| --- | --- | --- | --- |
| Wave 1 · Dec 8–21: Project files and rules you can trust | Project files are checked for broken links, unsafe settings and old versions with plain messages, and field values, seats and sign-up states follow one shared set of rules. | PS-Q13, PS-Q14, PS-Q15, PS-Q16, PS-Q17, PS-Q18, PS-Q19, PS-Q20, PS-Q23, PS-Q24 | Open |
| Wave 2 · Dec 22–Jan 4: Data safe on your own computer | Sign-ups are validated, coordinator lists are computed, and records live in one SQLite file where confirming can never overbook a shift. | PS-Q21, PS-Q22, PS-Q25, PS-Q26, PS-Q27, PS-Q28, PS-Q29, PS-Q30 | Open |
| Wave 3 · Jan 5–18: Your own Postgres and trusted messages | Repeated clicks are harmless, the no-overbooking promise holds under load, the same app runs on Postgres with identical results, and outgoing messages are signed. | PS-Q31 to PS-Q38 | Open |
| Wave 4 · Jan 19–Feb 1: Messages out, sign-up page in | Messages reach the group's other tools safely without ever losing a sign-up, volunteers can sign up on a public page, and coordinators can log in securely. | PS-Q39 to PS-Q46 | Open |
| Wave 5 · Feb 2–15: Coordinators at work, builder begins | Coordinators see their lists and confirm people, organizers can try the app in preview mode, and the browser builder edits tables, forms, lists, actions and webhooks. | PS-Q47 to PS-Q55 | Open |
| Wave 6 · Feb 16–Mar 1: Take your app home | One click exports a standalone app that runs with plain Node on SQLite or Postgres, tests prove it matches the preview, and the whole journey is tested in a real browser. | PS-Q56 to PS-Q64 | Open |

## Ready to Pick Up

- Wave 1 quests that depend only on merged work: `PS-Q13` (volunteer example project) and `PS-Q19` (automatic upgrades of old project files). `PS-Q14` and `PS-Q20` follow `PS-Q13`.
- Draft PR #17 holds a first implementation of the reference checks (now `PS-Q13` and `PS-Q14`) with three open review findings; a contributor can finish it or start fresh.
- `PS-Q02` to `PS-Q10` were split into the smaller quests above and are marked `superseded`. `PS-Q11` and `PS-Q12` stay planned for Q2 2027.
