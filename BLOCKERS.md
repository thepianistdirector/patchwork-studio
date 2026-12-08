# Blockers

Decisions or actions that only the project owner (Lucas) can perform.

## 2026-12-08 — Publish project and quests to tanduna.com
Task/PR: Roadmap Launch Readiness (Issue #1)   Branch: `task/T1-contributor-ready`
Blocked on: Publishing `patchwork-studio` and the 12 quests in `tanduna/quests.json` to `tanduna.com` waits on Tanduna MCP publication access (`tanduna.*` tools) or manual owner import.
Options: Publish via Tanduna MCP once enabled / Import `tanduna/quests.json` manually on tanduna.com.   Recommendation: Publish via Tanduna MCP once available; repository quests and GitHub `quest` issues are ready immediately.
Evidence: `tanduna/quests.json` validated via `node scripts/validate-quests.mjs`; matching GitHub `quest` issues (#2–#11, #13–#14) created.
Update 2026-12-08 14:17Z: the `tanduna` MCP server is connected, but `tanduna.projects.search` returned Cloudflare Error 1102 (Worker exceeded resource limits, "do not retry, owner action required"). At 14:19Z `tanduna.projects.get patchwork-studio` returned NOT_FOUND: the project does not exist there yet, and creating it waits on the owner's go-ahead for Tanduna writes. The project page and quests are not on tanduna.com yet; `tanduna/quests.json` is the ready-to-load source.

## 2026-12-08 — Optional GitHub branch protection on `main`
Task/PR: Governance setup   Branch: `main`
Blocked on: Configuring GitHub repository branch protection requires owner action.
Options: Enforce green `CI / validate` and cross-family PR review by convention / Enable GitHub branch protection requiring `CI / validate` (and add a `review-bound` workflow before requiring it).   Recommendation: Keep convention-based enforcement for launch; enable branch protection for `CI / validate` whenever convenient.
Evidence: `.github/workflows/ci.yml` (`CI / validate`) and `.github/review-models.json` added in T1.
