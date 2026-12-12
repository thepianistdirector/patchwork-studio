# Review evidence for Patchwork Studio

## Before requesting a review

Run this read-only preflight from a trusted checkout of the deployed `main` with Node 22+ and GitHub CLI. Replace the PR number and use the actual author and proposed reviewers. For example, an Astra author could use this plan.

```sh
node .github/review-preflight.cjs "$PR_NUMBER" gpt-6.3-astra@high claude-opus-5-5@high gemini-4-neon@high
```

Stop before spending a review round if any check fails. The owner needs an existing comment path, a live unlocked PR targeting this repository’s main branch and a completed run of the deployed reader for this head. The preflight compares its local files with the exact default revision, checks the live merge base, model plan and current status producer, then rereads the PR and branch. A normal failure asking for two approvals shows the reader ran. A missing status or startup failure blocks review. Repeat after a change to the head, target or description. Preflight grants no approval. Run `node --test scripts/*.test.mjs` for local regressions without contacting GitHub.

## Where the decision runs

The [reader](workflows/review-bound.yml) runs from the default branch on PR conversation comment creation, editing or deletion. CI completion and the [permissionless PR edit notification](workflows/review-metadata.yml) also wake it. A push to `main` schedules a fresh decision for every open PR targeting it. CI notifications, including those for forks with empty PR lists, are matched by live head SHA. All triggers share a concurrency group per PR number. Each job resolves the open PR again after waiting for its turn, fetches its target and real merge base, and reads the policy at the trusted commit. It never checks out the proposal, loads its artifacts or executes evidence. It checks again before success. A closed or superseded head gets no new decision.

The only write is one `review-bound` commit status on the actual head. The status can fail if evidence changes or two open PRs share a head. Check the current target and integration result again before merging. CI, Gauntlet and independent review requirements remain separate. A policy draft cannot install its own reader or authorize itself.

## Withdrawal history

Each status with marked records starts with `rb1:<PR>:<last comment ID>:<digest>`. The digest chains the ordered IDs and parsed owner records through that ID. A removed marker or deleted record can also produce a `lost` checkpoint from the event itself. The reader checks the paginated status history on this head on every wake. Missing or changed prefixes invalidate votes through the affected boundary and block the historical exception. Recovery requires fresh independent owner records after the boundary. A checkpoint can only withhold approval. An unreadable history fails verification.

GitHub delivers events asynchronously. A green status can predate a push or an objection. Confirm the latest run used the current target and head, and never rely on a stale success while a recheck is queued or failed. A comment removed before any reader or change event observes it cannot be reconstructed from the live list. Preserve original comments and submit withdrawals as new records.

## Recording ordinary reviews

Keep original authorship and earlier literal identities intact. Use one `Built-by:` line with the exact verified model and one `Built-by-effort:` line. The [flat registry](review-models.json) retains `gemini-4-neon-medium` for family identification only. The retired `gpt-6.2-astra` remains in historical credits and is absent from the current registry. The reader accepts `gpt-6.3-astra` at `high` or `xhigh`, and `claude-opus-5-5`, `gemini-4-neon` or `gemini-4-neon-high` at `high`. Neon variants share one family. Generic labels, the earlier Astra identifier and medium Neon cannot qualify. A non-owner with no model declaration can use `external` in the author position alone and omit author effort. Unverified attribution stays blocked.

Only the repository owner can attest verified records. Use separate original PR comments beginning with `<!-- review-bound v1 -->` followed by exactly one fenced JSON object tagged `json`. Add corrections and revocations in new comments. An edited record fails verification. Never publish reports, personal details, credentials or session links. The owner must verify the underlying reports and their authors. The software verifies the bindings and digests, with no access to private reports.

- Bind each vote to `author_model`, `author_effort`, `head_sha`, `base_sha` (actual merge base), `target_sha` (live main), `round` (1 through 3) and `pr_body_sha256`. Hash the exact UTF-8 body returned by GitHub, including whitespace, using an empty string for a null description. Use full lowercase SHA-1 commit IDs and SHA-256 digests.
- Include `reviewer_model`, `effort`, `verdict`, `findings` and the distinct `evidence_sha256` of the review. Two current `APPROVE` votes with empty findings from different families outside the author family are required. A later objection withdraws a vote even with missing effort. A summary in a PR body supplies no vote.
- A correction record describes a disposition. Ordinary corrections still require two independent votes on the corrected head. Never relabel an unresolved or unverified finding.

## Historical receipts

[The archive](grouped-reviews.json) is limited to the two pinned candidates and the contemporaneous Neon quota evidence. Missing pins cannot authorize an exception. Only an owner-authored Astra PR in this repository is eligible. The owner must match the PR to the actual row of each original report. A digest alone cannot prove a verdict.

Each round has two separate owner comments in order. Include the reviewed head, its merge base, the original description digest, author fields, round, exact reviewer, effort, actual verdict, stable finding IDs in `findings`, the round’s shared `evidence_sha256` and the reviewer’s pinned `review_id` from `sources`. Final-round evidence must match the PR digest. Opus can report `APPROVE`, `CHANGES` or `NEEDS_EVIDENCE`. Supplemental Astra can report `CLEAR` or `FINDINGS` and never votes. Record every finding. A later objection, including one between the two results, invalidates the historical path.

The final owner comment binds the live author, effort, body, target, head and merge base as above. Include `repo`, numeric `pull_number`, `round` 3, `mode` equal to `neon-quota-outage`, `quota_evidence_sha256` and the pinned `evidence_sha256`. Omit `reviewer_model`.

- **Unchanged candidate (#119).** Use `kind` of `grouped_review`, `verdict` of `RECORDED` and the two numeric comment IDs in `technical` and `supplementary`. Both comments must bind the exact current body. Only Opus APPROVE plus Astra CLEAR with empty findings qualifies.
- **Corrected candidate (#111).** Use `kind` of `builder_correction`, `verdict` of `BUILDER_FIXED`, an empty `unresolved` array and three ordered `rounds`. Each step contains `round`, `head_sha`, `base_sha`, `technical` and `supplementary`. All six comments, their ancestry and actual merge bases must agree. The last reviewed head needs Opus APPROVE and the pinned supplemental result. Supply it as `reviewed_parent`, the sole parent of the corrected commit.
- Give every distinct finding exactly one entry in `fixes` with `id`, `finding`, `correction`, regression command `test` and two proof objects `before` and `after`. Each contains `sha`, the same `command`, `result` and a separate full digest in `evidence`. Show FAIL on the last revision reporting that finding and PASS on the corrected head. Include a `checks` summary and numeric `check_run_id` for a successful GitHub Actions **workflow run** of this repository’s `.github/workflows/ci.yml` on that PR and exact corrected head. An integration SHA alone is insufficient.

## Attribution

Adapted the reader, preflight, workflows and tests from [Build Commons at 83ac4e3](https://github.com/thepianistdirector/build-commons/tree/83ac4e327a241276479d77bacda5b25272d54f85). The upstream MIT notice follows. Changes here are AGPL-3.0-only.

```text
MIT License

Copyright (c) 2026 thepianistdirector

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
