# What you can run

At [fd0b5aba](https://github.com/thepianistdirector/patchwork-studio/commit/fd0b5aba9ad0f6974d710fab56af99243e842c85) on December 11, 2026, main has one workspace package. [#16](https://github.com/thepianistdirector/patchwork-studio/pull/16) delivered PS-Q01, the versioned JSON schema and structural diagnostics. The baseline suite has eight tests. There is no released builder, database adapter, runtime or exporter.

[Draft #17](https://github.com/thepianistdirector/patchwork-studio/pull/17#issuecomment-7519786415) contains prior work on the replaced PS-Q02. Check unsupported events, long chains and missing URL hosts before reusing it. The current scope is [#21](https://github.com/thepianistdirector/patchwork-studio/issues/21). Check [open PRs](https://github.com/thepianistdirector/patchwork-studio/pulls) before claiming work.

## Try the drafts separately

- [#111](https://github.com/thepianistdirector/patchwork-studio/pull/111) adapts #17 for PS-Q13. The implementations overlap. Review the expanded Q13 work in #111 on its own. Preserve #17 and its authorship. Check Gauntlet and independent reviews on the current head.
- [#113](https://github.com/thepianistdirector/patchwork-studio/pull/113) is a separate [executable example](https://github.com/thepianistdirector/patchwork-studio/blob/78f93c97aa6cef2cf62e48b55686cec46ab6d5fc/examples/lending-desk/README.md) for [#112](https://github.com/thepianistdirector/patchwork-studio/issues/112). Local browser tests cover invalid previews, stale returns and the standalone handoff. It does not satisfy PS-Q92 or prove shared database behavior.
- [#117](https://github.com/thepianistdirector/patchwork-studio/pull/117) imports a sheet and exports editable Node source. The two counters work on one SQLite file. Operators attest membership locally.
- [#118](https://github.com/thepianistdirector/patchwork-studio/pull/118) compares two edited rules against a common baseline. It exports a selected rule and instructions without records. A local suggestion is optional.
- [#119](https://github.com/thepianistdirector/patchwork-studio/pull/119) protects a small SQLite snapshot and compares the restored database with the original before use.

### Local rehearsal

The [pinned checks](docs/handoff.md#repeat-the-checks) cover the two-process race, replay and archive recovery. A separate local Chromium exercise used the editor, changed a heading, refused a duplicate checkout and rejected an old ticket after a new loan. Run the [operator walkthrough](docs/handoff.md) to repeat it. Browser exercises are separate from the repository CI job.

This was one machine with fictional data. No draft is a release, evidence of user timing, a production migration or a demonstration of v1 parity. The checks do not complete any Tanduna quest.

## Why the numbers differ

The [public project](https://tanduna.com/projects/patchwork-studio) lists 56 first-quarter quests across six waves and two second-quarter quests. Nine earlier tasks were replaced. Q01 predates that counter. The older repository plan listed 52 tasks. Check claims and availability on the current board. An available flag does not prove that required packages have merged. See the [proposed dependency repairs](docs/quests.md#proposed-dependency-repairs).

Follow the [review rules](CONTRIBUTING.md#pull-request-flow) for the actual author family. These OpenAI drafts require CI and independent Opus 5.5 and Gemini 4 Neon approvals on the exact current commit, followed by maintainer approval. Keep unverified work in draft. Only record completion after merge and a check against every criterion. Release remains a separate owner decision.
