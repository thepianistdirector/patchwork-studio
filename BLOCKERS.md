# Blockers

Decisions or actions that only the project owner (Lucas) can perform.

## 2026-12-08 — Publish project and quests to tanduna.com via MCP once enabled
Task/PR: Roadmap Launch Readiness (Issue #1)   Branch: `task/T1-contributor-ready`
Blocked on: Tanduna MCP access (`tanduna.*` tools) is not yet announced as ready in this thread; publishing `patchwork-studio` and the 10 quests from `tanduna/quests.json` to `tanduna.com` waits on that signal.
Options: Wait for Lucas's root thread to announce `tanduna.*` MCP availability, then publish automatically from `tanduna/quests.json` / Publish manually on tanduna.com.   Recommendation: Publish via `tanduna.*` MCP as soon as signaled; repo quests and GitHub issues are ready immediately in the meantime.
Evidence: `tanduna/quests.json` validated via `node scripts/validate-quests.mjs`; matching GitHub `quest` issues created.

## 2026-12-08 — Optional GitHub branch protection and `review-bound` required check
Task/PR: Governance setup   Branch: `main`
Blocked on: Hard rule forbids agents from changing GitHub repository settings; enabling branch protection or required status checks (`CI / validate`, `review-bound`) requires owner action.
Options: Leave unprotected and enforce cross-family approval + green CI by working rule / Enable GitHub branch protection on `main`.   Recommendation: Keep working-rule enforcement for launch today; enable branch protection whenever convenient.
Evidence: `.github/review-models.json` and `.github/workflows/ci.yml` added in T1.
