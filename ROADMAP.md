# Patchwork Studio Roadmap

> Build a useful small app visually, export it, and run it on your own machine.

**Where we are (2026-12-08):** the project file format and its checker exist. There is no builder, no running app and no release yet. Everything below is the plan, not a record of delivery. Dates are targets.

## What Patchwork Studio changes

Food banks, mutual-aid groups, clinics, sports leagues and small teams run their daily work on spreadsheets and shared forms, or rent online app builders that charge per person, change without warning and keep the group's records on someone else's servers. When the money or the volunteer who set it up goes away, the group loses its tool and often its data.

Patchwork Studio lets an organizer build the small app their group needs (sign-up forms, lists, a confirm button, messages to their other tools) by clicking, not coding. They then take the finished app home: one folder that runs on an old laptop, a small single-board computer or the group's own server, with the data in a file they own. Nothing depends on us staying around (`owner: 2026-12-08-patchwork-studio-patchwork-studio-north-star-8a4677`, `2026-12-08-patchwork-studio-patchwork-studio-ambition-dire-cdaf47`).

**Who it is for:** community organizers and small teams first, starting with volunteer shift sign-ups; TypeScript, React, SQLite and Postgres developers as the first contributors (`owner: 2026-12-08-patchwork-studio-patchwork-studio-audience-98bc18`).

## Next 3 months: the first complete app (December 2026 to March 2027)

The goal of the quarter is version 0.1: an organizer builds a volunteer shift sign-up app in the browser, tries it with test data, exports it and runs it on SQLite or Postgres, and automated tests prove the exported app behaves exactly like the preview (`owner: 2026-12-08-patchwork-studio-patchwork-studio-first-release-20b981`). The work is split into eight waves of one to two weeks and 52 small quests, each sized for one focused contribution. Every quest is in [`tanduna/quests.json`](tanduna/quests.json) and on [Tanduna](https://tanduna.com/projects/patchwork-studio).

### Month 1 (mid-December to mid-January): the rules and the data

We start with the parts every app relies on. First the project file, the plain text file that describes an app, gets a checker that finds broken links and unsafe settings and explains each problem in plain words. Then one shared rulebook decides what a valid sign-up is, who may edit what and how many seats are left. The month ends with the data stored in a single SQLite file and the central promise of v0.1 proven under load: a shift never gets more confirmed volunteers than it has seats.

- **Wave 1, Project files you can trust (Dec 14 to 20):** a project file for the volunteer app is checked for broken links, unsafe settings and old versions, and every problem names its exact spot. 7 quests.
- **Wave 2, One rulebook for every app (Dec 21 to Jan 3):** one shared library decides whether a sign-up is valid, who may change which field, how many seats are left and what a coordinator list shows. 7 quests.
- **Wave 3, Save data on your own computer (Jan 4 to 17):** records live in one SQLite file, and two coordinators pressing confirm at the same moment can never overbook a shift. 6 quests.

### Month 2 (mid-January to mid-February): connect and run

The same app learns to use a group's existing Postgres database with identical results, and to send signed messages to the group's chat or automation tools when someone signs up or is confirmed, never to a private network address. At the end of the month the app runs in a browser: volunteers sign up on a public page, and coordinators log in, see their lists and confirm people, all served by one small program on the organizer's own machine.

- **Wave 4, Bring your own Postgres (Jan 18 to 24):** the same app on Postgres gives the same results and the same overbooking protection as SQLite. 5 quests.
- **Wave 5, Tell your other tools (Jan 25 to 31):** sign-ups and confirmations send signed messages, never to private addresses, and a failed delivery never loses a sign-up. 5 quests.
- **Wave 6, Run the app in a browser (Feb 1 to 14):** public sign-up page, coordinator login, lists and confirm buttons, plus a safe preview mode with test data. 7 quests.

### Month 3 (mid-February to mid-March): build it, take it home

Now the organizer gets the visual builder: tables, the sign-up form, coordinator lists, the confirm button and messages are set up by clicking, starting from the volunteer template. One click shows a live preview, and one click exports a standalone app with a plain-language operations guide. Browser tests walk the whole journey from template to running app and check accessibility on every main screen. The quarter closes with a release checklist that ties each v0.1 promise to the test that proves it; the maintainer decides when to call it released.

- **Wave 7, Build it without code (Feb 15 to 28):** tables, form, lists, confirm button and webhooks are built in the browser builder from the volunteer template. 6 quests.
- **Wave 8, Take your app home (Mar 1 to 14):** one click exports a standalone app that runs with plain Node on SQLite or Postgres, and automated tests prove it matches the preview. 9 quests.

## 12 months (to December 2027)

### Q1, December to March: build, try and take home one real app

At the end of the quarter an organizer can do what nobody can do with Patchwork Studio today: build a volunteer sign-up app in the browser, try it safely, export it and run it on their own machine with no account anywhere. The app never overbooks a shift, keeps a history of every confirmation and notifies the group's other tools.

### Q2, March to June: keep the app running for years

An app that holds real people's data must be able to change without losing anything. By June an organizer can change an app that already holds records and upgrade it safely with a preview of exactly what will change, take an encrypted backup with one command, export everything to spreadsheet files, run waitlists that promote people automatically when a seat frees up, and give several coordinators different permissions. Four ready-made apps ship: volunteer shifts, mutual-aid requests, an equipment lending library and workshop booking.

### Q3, June to September: calendars, Spanish and everyone included

By September people can see shifts on a calendar or a board, track seats left without any setup, and use both the builder and the exported apps in English or Spanish, on a phone, with a keyboard only or with a screen reader, checked automatically against WCAG 2.2 AA. Coordinators can see and resend messages that failed to deliver, and contributors can add new field types, views and actions through a reviewed extension kit.

### Q4, September to December: ten ready-made apps and version 1.0

By December an organizer can pick one of ten or more ready-made apps (pantry inventory, event RSVPs, facility repairs, expense approvals, membership renewals and more), adapt it in under 15 minutes and run it for years with step-by-step hosting guides. Version 1.0 is tested with 100,000 records and 100 people using it at once, passes a security review and produces exports that anyone can rebuild and verify.

## 3 years (December 2029)

Patchwork Studio is the usual way a community group gets the software it needs without renting it. More than a hundred ready-made apps, written and maintained by organizers and contributors, cover intake, scheduling, lending, inventory, membership, small grants and emergency response. Apps work fully offline on a laptop in a shelter or a rural hall and move to the group's own server with one command when they grow. The builder and apps work in English, Spanish, Portuguese and French and meet accessibility standards out of the box. An app built in 2027 still opens, upgrades and runs in 2029 without losing a record, and a group can hand a working app to a sister organization as a single folder.

## 5 years (December 2031)

The project file format is an open, documented standard with more than one independent implementation, so community apps outlive any single tool, including this one. Thousands of groups run apps they fully own on hardware that costs less than one month of a typical software subscription. Networks of food banks, tenant unions or clinics share the same app designs and exchange data in the same open format without any central service in the middle. Many of the people who maintain Patchwork Studio come from the organizations that use it, and a non-technical organizer anywhere can go from an idea to a running, accessible, bilingual app their group owns in an afternoon.

## What we will not build

- Arbitrary code inside project files, or plugins loaded at runtime from the internet.
- Cloud sync, a hosted Patchwork builder or runtime, multi-tenant hosting, or automatic deployment to hosting providers.
- An extension marketplace, or native mobile packaging.

(`owner: 2026-12-08-patchwork-studio-patchwork-studio-out-of-scope-c12d3c`)

From v0.1 we do build: SQLite by default and an external Postgres option behind one storage contract, signed outbound webhooks that refuse private addresses, and local coordinator login.

## How quests and waves work

Each wave has a name and one sentence saying what is true once it is done. Each quest inside it has a goal, concrete work, checkable acceptance criteria, the paths it may change and the command that proves it. Quests list the quests they depend on; build only on merged work. Earlier, larger quests (`PS-Q02` to `PS-Q10`) were split into the quarter's 52 quests and are marked `superseded` in the catalog. `PS-Q11` (safe live upgrades) and `PS-Q12` (backups and exports) remain planned for Q2.

## Completion evidence

A wave or quest is complete only when its acceptance criteria are shown in the repository, CI passes and the pull request is reviewed and merged. Documentation and local claims alone are never evidence.
