# Blockers

Decisions or actions that only the project owner (Lucas) can perform.

## 2026-12-08 — Optional GitHub branch protection on `main`
Task/PR: Governance setup   Branch: `main`
Blocked on: Configuring GitHub repository branch protection requires owner action.
Options: Enforce green `CI / validate` and cross-family PR review by convention / Enable GitHub branch protection requiring `CI / validate` (and add a `review-bound` workflow before requiring it).   Recommendation: Keep convention-based enforcement for launch; enable branch protection for `CI / validate` whenever convenient.
Evidence: `.github/workflows/ci.yml` (`CI / validate`) and `.github/review-models.json` added in T1.
