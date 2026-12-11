# From a checkout form to a tool the group can keep

A volunteer should be able to build a checkout form, lend a sewing machine and hand the next volunteer a folder of readable source. The group should still be able to change that form and recover its records years after the original organizer leaves.

All dates, capacities, adoption goals and timings below are targets. [Progress](PROGRESS.md) records observed results. [Owner decisions](AGENTS.md) keep volunteer shifts as the v0.1 proof. The [library exercise](docs/lending.md) explains why a group needs the same guarantees for its equipment.

## Six demos toward v0.1 and one recovery rehearsal

Keep published IDs and dates. Use each demonstration to decide what can advance. The 56 Q1 tasks include parallel work on templates and accessibility. A place in a wave does not guarantee delivery. Prioritize checked files → shared rules → transactional storage → local runtime → visual editing → portable export. Hold dependent work until its prerequisites merge.

| Window | Demo | Pass when | Tasks |
| --- | --- | --- | --- |
| W1 · Dec 8–21, 2026 | Repair the signup sheet | Break a field link, follow its diagnostic, fix the file and reject a forged status before saving. | 4 |
| W2 · Dec 22, 2026 – Jan 4, 2027 | Protect the last seat | Race two confirmations in SQLite, refresh the grouped list and find one winner and one history entry. | 7 |
| W3 · Jan 5–18, 2027 | Move the desk to Postgres | Replay the race on Postgres, compare committed rows and promote the oldest waiting volunteer after cancellation. | 7 |
| W4 · Jan 19 – Feb 1, 2027 | Accept a signup from a browser | Correct a bad email, save once and inspect a signed delivery attempt after commit. A timeout must leave the row intact. | 7 |
| W5 · Feb 2–15, 2027 | Hand the list to a coordinator | Reorder fields visually, sign in, confirm the last seat and reload. A viewer must still be unable to confirm. | 12 |
| W6 · Feb 16 – Mar 1, 2027 | Leave Studio behind | Run a clean export without the builder, change a label and compare both databases with preview. Try lending the same item twice once the template is ready. | 19 |
| Q2 · Mar 2–May 31, 2027 | Recover after a mistake | Rehearse an upgrade, reject a damaged backup, then restore a clean archive into an empty database and compare every row and history entry. | 2 |

See [all first checks and exclusions](docs/quests.md), the [catalog](tanduna/quests.json) and [wave map](tanduna/quarter-plan.json).

## Twelve months

### Q1 · Dec 8, 2026–Mar 1, 2027 · Take the signup desk home

Build a volunteer roster visually. Correct a bad email, race for one seat and replay the journey from a fresh export. Compare rows, history and delivery intents on SQLite and Postgres. Six waves group 56 tasks. The release decision depends on evidence.

- Project files are checked for broken links and unsafe settings, with plain messages.
- Data lives in one SQLite file or the group's Postgres, and confirming can never overbook a shift.
- Volunteers sign up on a public page; coordinators log in, see lists and confirm people.
- Signed messages reach the group's other tools, never a private address, and never lose a sign-up.
- The browser builder edits tables, forms, lists, the confirm button and messages, starting from a template.
- One click exports a standalone app, and tests prove it matches the preview.

### Q2 · Mar–May 2027 · Trust the next handoff

Move an equipment library to a second laptop. Reject a duplicate loan, record a return, rehearse a rename and verify restored IDs, loans and history against the original.

- Safe upgrades of apps that already hold records, refusing anything that would lose data unless confirmed.
- One-command encrypted backup and restore, plus export to CSV and JSON.
- Waitlists that promote the next person automatically when a seat frees up.
- Enforce viewer, confirmer and admin permissions on every route.
- Four ready-made apps: volunteer shifts, mutual-aid requests, equipment lending library, workshop booking.

### Q3 · Jun–Aug 2027 · Run a bilingual shift

Complete signup and error recovery by keyboard and with a screen reader in both languages. Review accessibility manually alongside automated checks. Replay a failed notification without duplicating its effect.

- Calendar and board views, printable rosters and seats-left counts with no setup.
- English and Spanish throughout the builder and exported apps.
- Check each screen automatically and review focus, errors and announcements manually against WCAG 2.2 AA.
- A queue that retries failed messages and lets coordinators resend them.
- A reviewed extension kit for new field types, views and actions, with no code inside project files.

### Q4 · Sep–Nov 2027 · Prove ownership at scale

Target ten or more templates. Time first-time organizers from selection to standalone launch and report sample size, failures and environment. Verify a clean rebuild, a source edit and a restore before considering 1.0.

- Ten or more ready-made apps, including pantry inventory, event RSVPs, facility repairs, expense approvals and membership renewals.
- Step-by-step guides for running an app for years on a laptop, a small board or a home server.
- A 100,000-record, 100-concurrent-user test on SQLite and Postgres passes on every release.
- A security review of login, forged-request protection and message sending, with findings fixed.
- Version 1.0 release candidate with exports anyone can rebuild and verify.

For the timing study, start with a fresh machine meeting the documented requirements. Stop when a saved entry survives a standalone restart. Record help, abandoned attempts and accessibility barriers alongside successful times. For load tests record hardware, versions, dataset, latency distribution and any lost or duplicate rows. Never infer a result from a target.

## Beyond the first year

### Target for December 2029 — share a working app offline across groups and upgrade a 2027 archive without losing a row.

- More than 100 ready-made apps, maintained by organizers and contributors, cover intake, scheduling, lending, inventory, membership, small grants and emergency response.
- Apps run fully offline on one laptop and move to the group's own server with one command when they grow.
- The builder and every exported app work in English, Spanish, Portuguese and French.
- Combine automated checks with keyboard and screen reader reviews against WCAG 2.2 AA.
- A group can hand a working app, with or without its data, to a sister organization as one folder.

### Target for December 2031 — exchange a design between independent implementations without a central service.

- The project file format is published as an open standard with at least two independent implementations that pass the same conformance suite.
- An app built in 2027 opens, upgrades and runs in 2031 without losing a record.
- Networks of food banks, tenant unions or clinics exchange data between their own apps in the shared open format, with no central service.
- A non-technical organizer goes from an idea to a running, accessible, bilingual app their group owns in one afternoon.
- Most maintainers of the project come from the organizations that use it.

The project stays local-first. Project files cannot execute code. Extensions require source review at build time. Hosted services, cloud sync, multi-tenancy, automatic deployment, a plugin marketplace and native mobile packages remain outside scope. See the [structured roadmap](tanduna/roadmap.json).
