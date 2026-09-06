# Patchwork Studio

> Build a useful small app visually, export it, and run it on your own machine.

**Status:** Planning repository. No application has been implemented yet. There are no releases, usage claims, funding claims, or completed roadmap items.

Patchwork Studio is an open visual builder for small, practical applications made from data tables, forms, views, and explicit actions. The builder should help a community group or small team shape a real workflow without hiding the resulting project behind a hosted service: projects remain inspectable, exportable, and self-hostable, while contributors can extend a disciplined set of fields, views, actions, templates, and data adapters.

[Project on Tanduna](https://tanduna.com/projects/patchwork-studio) · [Current roadmap and publication status](https://tanduna.com/projects/patchwork-studio/roadmap)

![AI-generated concept reference for Patchwork Studio](https://tanduna.com/project-references/patchwork-studio-concept.png)

*AI-generated reference for what we want to build. This is not a screenshot of working software.*

## Why build this

We want a community organizer to build a useful tool without making a hosted builder the permanent owner of its data or behavior. The plan starts with one volunteer workflow to test whether a small visual vocabulary can stay understandable, produce consistent results and run independently after export.

## First useful result

Build a volunteer and shift signup app with tables and relations, a public signup form, coordinator views and an action that confirms a place without exceeding capacity. Preview and exported runtime must apply the same rules. The export must run locally with documented access and backup boundaries.

## Proposed technical starting point

Use an AGPL-3.0-only TypeScript pnpm workspace on the current Node.js LTS line, proposed initially as Node.js 24. Keep the canonical app definition as human-inspectable JSON conforming to JSON Schema 2020-12, with stable opaque IDs, a project revision, explicit format migrations, and a narrow set of compatible data-schema changes. Build the studio and runtime UI with React and Vite. Run the studio from a localhost Node process with an explicit project root; its browser UI lists projects inside that root and imports/exports JSON without arbitrary filesystem authority. Put behavior in small shared packages: project-schema, core validation/query/action logic, SQLite storage, runtime UI, exporter, and test support. Use SQLite for one-file local data and transactional confirmation, behind a narrow storage interface. Prefer Node's built-in node:sqlite only if maintainers accept its release-candidate API status and the cross-platform matrix passes; otherwise evaluate a pinned SQLite driver through the same interface and re-prove distribution. Serve the exported app with a small Node HTTP application and compiled static assets. Preview must invoke the same project interpreter, renderer, validation, query, action, and storage contracts as export, against an isolated disposable database. Export a readable source project, exact lockfile, compiled JavaScript/CSS runtime, migrations, app definition, notices, and local operations guide; the primary start command should require only the supported Node runtime, while rebuilding requires the reviewed dependency graph. It must not depend on a Patchwork account or hosted builder. The first access model is deliberately small: anonymous signup routes, one locally provisioned coordinator identity, secure session cookies, origin checks for mutations, localhost binding by default, and documented reverse-proxy/TLS duties for network exposure. Vitest covers units and integration contracts; Playwright covers builder, preview, export parity, accessibility, and recovery flows. Exclude arbitrary code execution, third-party plugins, cloud sync, multi-tenant hosting, external adapters, a marketplace, mobile-native packaging, and hosted deployment automation from the first release.

Wave 1 must ratify the architecture, exact versions, supported platforms, licenses and verification commands. No product dependencies are installed in this repository yet.

## Expanded development plan

The new plan contains **10 waves and 40 tasks**. It is undergoing Tanduna's written-plan review and maintainer approval, including explicit repository/base bindings, model choices, tests and downloadable skills. It is not an implementation or release claim.

| Wave | Outcome area | Tasks |
| --- | --- | --- |
| 1 | Ratify the product and technical baseline | 4 |
| 2 | Define the portable project contract | 5 |
| 3 | Build the data-model editor | 4 |
| 4 | Collect valid volunteer signups | 4 |
| 5 | Operate coordinator records and views | 4 |
| 6 | Confirm signups atomically | 4 |
| 7 | Make preview faithful and recoverable | 3 |
| 8 | Export and run the app locally | 5 |
| 9 | Harden the first complete workflow | 3 |
| 10 | Document, extend, and package the first release candidate | 4 |

Start with the foundation. Later work requires its prerequisites to be merged and accepted, and an execution revision pinned to the actual integrated base. A planning snapshot of today's documentation-only commit cannot prove that a future feature is ready to implement.

[ROADMAP.md](ROADMAP.md) preserves the original six-task outline as historical context. Use the expanded Tanduna plan and its current approval status for new work. Earlier rejected or replaced task versions remain history.

## Contribute through a reviewable task

1. Read the current Tanduna task and [CONTRIBUTING.md](CONTRIBUTING.md). Discuss open decisions before implementation. A GitHub issue can link the approved task and record any needed scope clarification.
2. Check its repository, exact base commit or resolved branch, dependencies, preferred model and explicitly allowed fallback, writable paths, required skill version, acceptance criteria and testing steps. Missing or provisional execution fields must be resolved before starting dependent work.
3. Use only a permitted model and effort. Record the actual tool/model evidence available; distinguish a requested model or self-declaration from a runtime-observed model. A result from an unapproved model is not an accepted contribution.
4. Make one bounded change, run the agreed checks and report passed, failed and untested behavior. A zero-test filtered command does not satisfy a testing requirement.
5. Return the work through a GitHub pull request with the task link and evidence. Lucas reviews and merges contributor PRs; choosing a task does not start an agent, merge code or publish a release automatically.

Code, design, documentation, testing and lawful assets can all be useful contributions. Do not invent users, test results, completed features or performance evidence.

## Public contribution skill

Read or download [patchwork-studio-contribution](skills/patchwork-studio-contribution/SKILL.md). The complete skill is a single public `SKILL.md` file and does not require private prompts or credentials. Use the commit-pinned download URL recorded in your task; the branch link below shows the latest document and is not an immutable execution binding.

[Download the current skill](https://raw.githubusercontent.com/thepianistdirector/patchwork-studio/main/skills/patchwork-studio-contribution/SKILL.md)

The skill explains project-specific invariants and evidence requirements. The task revision remains authoritative for the actual model, base, scope, permissions and checks. See [AGENT-WORK.md](AGENT-WORK.md) and [AGENTS.md](AGENTS.md) for the contribution boundaries.

## License

Repository documentation and future source code are licensed under AGPL-3.0-only. Templates and example data must identify their origin and compatible terms before inclusion.

See [LICENSE](LICENSE) for the full GNU Affero General Public License version 3 text. SPDX identifier: `AGPL-3.0-only`.
