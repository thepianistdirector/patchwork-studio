# Contributing to Patchwork Studio

Welcome! Patchwork Studio is an open-source (`AGPL-3.0-only`) local-first visual builder for small, exportable applications. Quests are listed as tasks on **[Tanduna](https://tanduna.com/projects/patchwork-studio)** and as GitHub issues; contributions arrive as **GitHub pull requests**.

## Finding Work

1. Pick an open quest from [`tanduna/quests.json`](tanduna/quests.json) or the [GitHub issues labeled `quest`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3Aquest).
2. New to the codebase? Start with issues labeled [`good first issue`](https://github.com/thepianistdirector/patchwork-studio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
3. Check the quest's `depends_on` list and [PROGRESS.md](PROGRESS.md) so you build on merged prerequisites. Quests are grouped into waves (see `waves` in the catalog and [ROADMAP.md](ROADMAP.md)); quests marked `superseded` were split into smaller ones and are no longer open.
4. Read [AGENTS.md](AGENTS.md), [ROADMAP.md](ROADMAP.md), and [`skills/patchwork-studio-contribution/SKILL.md`](skills/patchwork-studio-contribution/SKILL.md) for core invariants (portable JSON, atomic capacity confirmation, preview/export parity, local security boundaries).

## Pull Request Flow

1. Fork the repository (or branch if you have push access) from the latest `main`.
2. Comment on the linked GitHub issue to claim the quest and avoid duplicated work.
3. Write a failing test or check first whenever practical, then implement the smallest coherent change that meets the acceptance criteria.
4. Run the quest's `test_command` plus `node scripts/validate-quests.mjs` if you modified `tanduna/quests.json`.
5. Open a pull request that:
   - Links the quest ID and GitHub issue (`Closes #<n>` or `Refs #<n>`).
   - Summarizes the problem and solution concisely.
   - Lists the exact commands run and observed pass/fail/not-run outcomes.
   - Discloses any coding-agent assistance and what you personally verified.
6. Address review feedback cleanly; maintainers merge once CI and review checks pass.

## Working with Coding Agents

Coding agents are welcome for design, implementation, testing, and documentation—and contributors remain responsible for every line submitted. See [AGENT-WORK.md](AGENT-WORK.md) for the minimum task brief and evidence rules.

- Never fabricate test runs, builds, benchmarks, or user evidence.
- Never commit secrets, local machine paths, private prompts, or unrelated repository content.
- Keep diffs focused on one quest or issue.

## Quality Standards

- **Portable data first:** Keep project definitions declarative JSON with stable opaque IDs and explicit failure diagnostics.
- **Atomic invariants:** Capacity confirmation must stay transactional in both SQLite (`BEGIN IMMEDIATE`) and external Postgres (`SELECT ... FOR UPDATE`).
- **Security by default:** Enforce server-side edit allowlists, local coordinator session boundaries, Origin/CSRF checks, and SSRF guards on outbound webhooks.
- **Accessibility:** Keyboard navigation and screen-reader labels/errors are required on all user-facing forms and views.
- **Dependencies:** Only add well-known, actively maintained dependencies with `AGPL-3.0-only`-compatible licenses, and justify them in the PR description.

## Licensing Contributions

By submitting a contribution, you agree that it may be distributed under **`AGPL-3.0-only`**, the repository license. Third-party code, templates, or sample data must document their origin and compatible license before inclusion.
