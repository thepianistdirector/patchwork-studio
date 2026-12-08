# Blockers

Decisions or actions that only the project owner (Lucas) can perform.

## 2026-12-08 — Connect the GitHub repository to the Tanduna tasks
Task/PR: Tanduna sync   Branch: `task/T4-tanduna-sync`
Blocked on: The Tanduna project page (https://tanduna.com/projects/patchwork-studio) now carries the roadmap story, links and the 11 open quests (`PS-Q02`–`PS-Q12`) as READY tasks with deliverable, verification and acceptance requirements. Tanduna still marks each task's requirements INCOMPLETE: no connected repository (connecting it needs GitHub authorization in the Tanduna browser flow) and no allowed/recommended models.
Options: Owner authorizes the repository on Tanduna and picks the model policy for contributors / Leave tasks as they are (listed, requirements incomplete; claims go through GitHub issues).   Recommendation: Authorize the repository so tasks pin to a verified base commit; leave models open to any contributor.
Evidence: `tanduna.tasks.set_requirements` responses on 2026-12-08 list `repository MISSING`, `models.allowed MISSING`, `models.recommended MISSING`.

## 2026-12-08 — Optional GitHub branch protection on `main`
Task/PR: Governance setup   Branch: `main`
Blocked on: Configuring GitHub repository branch protection requires owner action.
Options: Enforce green `CI / validate` and cross-family PR review by convention / Enable GitHub branch protection requiring `CI / validate` (and add a `review-bound` workflow before requiring it).   Recommendation: Keep convention-based enforcement for launch; enable branch protection for `CI / validate` whenever convenient.
Evidence: `.github/workflows/ci.yml` (`CI / validate`) and `.github/review-models.json` added in T1.
