# From a checkout form to a tool the group can keep

A librarian starts with a spreadsheet. A second district offers a better way to handle returns. Both libraries should be able to use that improvement, keep their own eligibility rules and leave with working source. Neither should have to send a borrower list.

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

### Parallel desk demonstrations

These are proposed exercises in the same windows. The published signup checks and prerequisites above still apply. A rehearsal with the fixed example cannot close a production quest.

- **W1** Ask the assistant to map one item and two applicants. Correct a wrong ID before saving.
- **W2** Have two desks request one item. Explain the refusal and replay a valid return.
- **W3** Preview a volunteer spreadsheet locally. Correct a duplicate ID and confirm that rejected rows wrote nothing.
- **W4** Show why a proposed return conflicts with a desk role. Keep the local restriction.
- **W5** Run an early desk export with Studio stopped. Let another client inspect a record-free design.
- **W6** Rehearse an upgrade and restore on a populated example. Check the loan after a restart.
- **Q2** Repeat on a second machine with the production storage contract and a different client.

[Run the handoff exercise](docs/handoff.md) and [review the work boundaries](docs/quests.md#evidence-across-milestones).

## Twelve months

### Q1 · Dec 8, 2026–Mar 1, 2027 · Take the signup desk home

Build a volunteer roster visually. Correct a bad email, race for one seat and replay the journey from a fresh export. Compare rows, history and delivery intents on SQLite and Postgres. Six waves group 56 tasks. The release decision depends on evidence. In parallel, correct a local assistant’s wrong column suggestion and export a SQLite lending desk. Keep signed webhooks and external Postgres in the volunteer release checks.

- Project files are checked for broken links and unsafe settings, with plain messages.
- Data lives in one SQLite file or the group's Postgres, and confirming can never overbook a shift.
- Volunteers sign up on a public page; coordinators log in, see lists and confirm people.
- Signed messages reach the group's other tools, never a private address, and never lose a sign-up.
- The browser builder edits tables, forms, lists, the confirm button and messages, starting from a template.
- One click exports a standalone app, and tests prove it matches the preview.

### Q2 · Mar–May 2027 · Trust the next handoff

After a first-time organizer exports the desk, record a loan without Studio. Upgrade the populated app, create an encrypted backup and restore it into an empty database on a second machine. Compare item IDs, active loans and history. Refuse a duplicate loan, then return the item and lend it again. Resume a proposal in a second client. Test a bulk import, a calendar exception and a denied role before restoring on another machine.

- Safe upgrades of apps that already hold records, refusing anything that would lose data unless confirmed.
- One-command encrypted backup and restore, plus export to CSV and JSON.
- Waitlists that promote the next person automatically when a seat frees up.
- Enforce viewer, confirmer and admin permissions on every route.
- Four ready-made apps: volunteer shifts, mutual-aid requests, equipment lending library, workshop booking.

### Q3 · Jun–Aug 2027 · Run a bilingual shift

Complete signup and error recovery by keyboard and with a screen reader in both languages. Review accessibility manually alongside automated checks. Replay a failed notification without duplicating its effect. Switch agents mid-review. Merge one offline return feature into two local editions and surface conflicting edits. Repeat disconnected with only Markdown and JSON.

- Calendar and board views, printable rosters and seats-left counts with no setup.
- English and Spanish throughout the builder and exported apps.
- Check each screen automatically and review focus, errors and announcements manually against WCAG 2.2 AA.
- A queue that retries failed messages and lets coordinators resend them.
- A reviewed extension kit for new field types, views and actions, with no code inside project files.

### Q4 · Sep–Nov 2027 · Prove ownership at scale

Offer at least ten templates. Give a first-time organizer under 15 minutes to adapt the lending desk, export it and restart it without Studio with a saved loan intact. Record every attempt, the first failed step, help and abandonment. Report recovery separately. Verify a clean rebuild and source edit before 1.0. Ask an independent contributor to extend a fork from the handoff alone. Record whether a second organizer can still operate it after an upgrade.

- Ten or more ready-made apps, including pantry inventory, event RSVPs, facility repairs, expense approvals and membership renewals.
- Step-by-step guides for running an app for years on a laptop, a small board or a home server.
- For every release, replay the upgraded desk on SQLite and Postgres at 100,000 records and 100 concurrent users per adapter. Require zero lost rows and zero double loans.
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

### Target for 2036 — a thousand institutions improve one application independently and exchange changes without sharing a single live record.

- A library can adopt offline returns from a district with different eligibility rules. Replay the double-loan conflict against fictional records before accepting the change.
- A new maintainer can change the source, restore the database and operate the service with Studio and the original provider absent.
- Track days from a sheet to the first working service, upgrades that retain local edits, lost records and desks still operating after handoff. Report sample sizes and failures.

The project stays local-first. Project files cannot execute code. Extensions require source review at build time. Hosted services, cloud sync, multi-tenancy, automatic deployment, a plugin marketplace and native mobile packages remain outside scope. See the [structured roadmap](tanduna/roadmap.json).
