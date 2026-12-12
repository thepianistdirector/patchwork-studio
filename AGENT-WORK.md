# Agent work guide

This repository welcomes coding-agent assistance within reviewed GitHub pull requests. Check `PROGRESS.md` for current repository state before starting, and do not invent undocumented stacks, paths, commands, or completion claims.

## Minimum task brief

A runnable task is a quest from [`tanduna/quests.json`](tanduna/quests.json) paired with its linked GitHub issue (or a maintainer-approved Tanduna task revision), specifying:

- **Objective:** the observable result to produce.
- **Scope:** `scope_paths` the task may change.
- **Dependencies:** prerequisite quest IDs (`depends_on`) that must already be merged.
- **Acceptance criteria:** concrete behavior and evidence required.
- **Validation:** `test_command` and any additional checks required for the task.
- **Expected deliverable:** patch, tests, documentation, or other reviewable artifact.

If a required field is unclear or a prerequisite is unmerged, surface the gap on the GitHub issue before implementing dependent work.

## Agent workflow

1. Read [AGENTS.md](AGENTS.md), the linked issue, and only the roadmap context needed for the task.
2. Confirm the task's dependencies and current repository state from source.
3. Make the smallest coherent change that satisfies the approved scope.
4. Run the agreed validation. Fix relevant failures before reporting.
5. Return a concise summary of changed files, checks run, results, limitations, and follow-up work.
6. Return work through a focused branch and GitHub pull request as described in [CONTRIBUTING.md](CONTRIBUTING.md); leave merge, release, publication, deployment, credentials, and repository settings to maintainers unless explicitly authorized.

## Evidence language

Use precise states: **planned**, **implemented**, **checked locally**, **reviewed**, **merged**, and **released** mean different things. A generated file is not a passing build. A local passing test is not a merged contribution. A merged contribution is not a release.

## Review identity

Before spending a review round, run the [read-only preflight](.github/review-bound.md) from trusted main. Stop if the deployed consumer, owner receipt path, revision or model plan cannot be verified.

For current OpenAI work, use exactly `gpt-6.3-astra` at high effort or higher. Record the actual author and model in `Built-by`. Keep earlier attributions unchanged. An older identifier or a generic GPT label cannot establish current eligibility.

Use the [family map](.github/review-models.json) to distinguish independent reviewers. A same-family review cannot approve its own family's work. Verify the author, reviewer identity, effort and exact current head SHA separately. The map alone grants no approval.

## Pull-request handoff template

```markdown
## What changed

## Why

## Validation
- [ ] Command or check — result

## Agent assistance
- Tool or agent used:
- Human verification performed:

## Known limitations
```
