# Contributing to Patchwork Studio

Start with the [library exercise](docs/lending.md). Then try one failing case from the [quest guide](docs/quests.md). You can help by checking that the first error tells a volunteer exactly what to fix.

## Finding work

1. Match the task ID on [Tanduna](https://tanduna.com/projects/patchwork-studio) to the [catalog](tanduna/quests.json) and linked issue. Read the current revision, claims, scope, exclusions, commands and line budget. Preserve the published limits. Check the [known dependency discrepancies](docs/quests.md#proposed-dependency-repairs).
2. Check merged prerequisites on main and look for overlapping [pull requests](https://github.com/thepianistdirector/patchwork-studio/pulls). An open issue alone cannot establish readiness. Coordinate before touching someone else’s work.
3. Read [AGENTS.md](AGENTS.md) and the [contribution skill](skills/patchwork-studio-contribution/SKILL.md). Use fictional data. Run the [quickstart](README.md#check-a-field-in-a-development-checkout), then `node scripts/validate-quests.mjs`, `pnpm typecheck` and `pnpm test`.

## Pull Request Flow

1. Fork the repository (or branch if you have push access) from the latest `main`.
2. Coordinate on the GitHub issue. For Tanduna submissions, claim the current quest with the linked account and include its exact Quest URL in the PR. An issue comment alone cannot establish a Tanduna claim.
3. Write a failing test or check first whenever practical, then implement the smallest coherent change that meets the acceptance criteria.
4. Run the quest's `test_command` plus `node scripts/validate-quests.mjs` if you modified `tanduna/quests.json`.
5. Open a pull request that:
   - Links the quest ID and GitHub issue (`Closes #<n>` or `Refs #<n>`).
   - Summarizes the problem and solution concisely.
   - Lists the exact commands run and observed pass/fail/not-run outcomes.
   - Discloses any coding-agent assistance and what you personally verified.
6. Keep work in draft until CI and two independent approvals cover the exact current head. For OpenAI-authored work, require Opus 5.5 and Gemini 4 Neon. For other authors, verify the two eligible reviewer families under the trusted base policy before proceeding. Exclude the author’s family and count each reviewer family once. If identity, effort or eligibility cannot be verified, keep the draft blocked. Maintainers check acceptance and approve before merge.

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
