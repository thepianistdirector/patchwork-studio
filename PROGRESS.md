# What you can run

At [fd0b5aba](https://github.com/thepianistdirector/patchwork-studio/commit/fd0b5aba9ad0f6974d710fab56af99243e842c85) on December 11, 2026, main has one workspace package. [#16](https://github.com/thepianistdirector/patchwork-studio/pull/16) delivered PS-Q01, the versioned JSON schema and structural diagnostics. The baseline suite has eight tests. There is no released builder, database adapter, runtime or exporter.

[Draft #17](https://github.com/thepianistdirector/patchwork-studio/pull/17#issuecomment-7519786415) contains prior work on the replaced PS-Q02. Check unsupported events, long chains and missing URL hosts before reusing it. The current scope is [#21](https://github.com/thepianistdirector/patchwork-studio/issues/21). Check [open PRs](https://github.com/thepianistdirector/patchwork-studio/pulls) before claiming work.

## Try the drafts separately

- [#111](https://github.com/thepianistdirector/patchwork-studio/pull/111) adapts #17 for PS-Q13. The example and validation suite passed 70 local tests. Gauntlet reports `no_claim`. Leave this draft blocked and preserve its review history.
- [#113](https://github.com/thepianistdirector/patchwork-studio/pull/113) is a separate [executable example](https://github.com/thepianistdirector/patchwork-studio/blob/b1a26f93eac958b075a4d5fac058ed81421e5403/examples/lending-desk/README.md) for [#112](https://github.com/thepianistdirector/patchwork-studio/issues/112). Two local browser tests exercise the single-tab handoff. It does not satisfy PS-Q92 or prove shared database behavior.
- [#117](https://github.com/thepianistdirector/patchwork-studio/pull/117) imports a sheet and exports editable Node source. The two counters work on one SQLite file. Operators attest membership locally.
- [#118](https://github.com/thepianistdirector/patchwork-studio/pull/118) compares two edited rules against a common baseline. It exports a selected rule and instructions without records. A local suggestion is optional.
- [#119](https://github.com/thepianistdirector/patchwork-studio/pull/119) protects a small SQLite snapshot and compares the restored database with the original before use.

### Local rehearsal

At the [three pinned revisions](docs/handoff.md), a temporary workspace passed 35 tests including the eight baseline checks. Two separate Chromium tests covered the desk and offline exchange. In a separate replay, two Node processes attempted the same loan. One succeeded. A stale rule patch failed. After the upgrade, a wrong passphrase left no database. The correct restore matched the original tables. The copied app started with a new heading, refused another checkout, accepted a return and rejected an older ticket after a new loan.

This was one machine with fictional data. No draft is a release, evidence of user timing, a production migration or a demonstration of v1 parity. The checks do not complete any Tanduna quest.

## Why the numbers differ

The [public project](https://tanduna.com/projects/patchwork-studio) showed 0 of 58 current quests complete and nine replaced on December 11. No active quest showed a claimant. Q01 predates that counter. The story still describes eight waves and the old repository plan listed 52 tasks. The linked issues and individual public briefs agree on **56 tasks across six Q1 waves, plus two Q2 tasks**. Three displayed as available. Only Q13 has its prerequisites on main. See [the dependency repairs](docs/quests.md#proposed-dependency-repairs).

Review requires CI and independent Opus 5.5 and Gemini 4 Neon approvals on the current commit, followed by maintainer approval. Keep unverified work in draft. Only record completion after merge and a check against every criterion. Release remains a separate owner decision.
