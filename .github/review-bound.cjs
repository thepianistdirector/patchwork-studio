'use strict';
// Adapted from Build Commons 83ac4e3. MIT notice in review-bound.md.
const { createHash } = require('node:crypto');

const hash = text => createHash('sha256').update(text).digest('hex');
const digest = value => typeof value === 'string' && !/^0+$/.test(value) && /^[0-9a-f]{64}$/.test(value);
const sha = value => typeof value === 'string' && !/^0+$/.test(value) && /^[0-9a-f]{40}$/.test(value);
const text = value => typeof value === 'string' && value.trim().length > 0;
const high = effort => effort === 'high' || effort === 'xhigh';
const astra = 'gpt-6.3-astra';
const opus = 'claude-opus-5-5';
const absentOrEmpty = list => list === undefined || (Array.isArray(list) && list.length === 0);
const marker = '<!-- review-bound v1 -->';
const project = 'thepianistdirector/patchwork-studio';
const approved = new Map([[astra, 'openai'], [opus, 'anthropic'],
  ['gemini-4-neon', 'google'], ['gemini-4-neon-high', 'google']]);
const family = (models, id) => approved.has(id) && Object.hasOwn(models, id) &&
  models[id] === approved.get(id) ? models[id] : undefined;
const eligible = (model, effort) => high(effort) && (model === astra || effort === 'high');

// The declaration is a consistency check. Only an owner record can attest it.
function declaration(pr, models, ownerId) {
  const body = pr.body || '';
  if (!Number.isSafeInteger(pr.user?.id) || pr.user.id <= 0 || typeof body !== 'string') return;
  const lines = body.split(/\r?\n/).map(line => line.trim());
  if (lines.some(line => /^built-by(?:-effort)?\s*:/i.test(line) && !/^Built-by(?:-effort)?:/.test(line))) return;
  const field = prefix => lines.filter(line => line.startsWith(prefix)).map(line => line.slice(prefix.length).trim());
  const names = field('Built-by:');
  const efforts = field('Built-by-effort:');
  if (!names.length && pr.user?.id && pr.user.id !== ownerId && !efforts.length) {
    return { model: 'external', family: 'external', body: hash(body) };
  }
  const model = names[0];
  const author = family(models, model);
  if (names.length !== 1 || !author || efforts.length !== 1) return;
  if (!eligible(model, efforts[0])) return;
  return { model, family: author, effort: efforts[0], body: hash(body) };
}

function ownerRecords(comments, owner) {
  const result = new Map();
  let last = 0;
  for (const comment of comments) {
    if (comment.user?.id !== owner.id || comment.user.login?.toLowerCase() !== owner.login.toLowerCase()) continue;
    const body = comment.body?.trimStart();
    if (!body?.startsWith(marker)) continue;
    if (!Number.isSafeInteger(comment.id) || comment.id <= last ||
        !text(comment.created_at) || comment.created_at !== comment.updated_at)
      throw new Error('Expected distinct, unedited owner records');
    last = comment.id;
    const block = /^\s*```json\s+([\s\S]*?)\s*```\s*$/.exec(body.slice(marker.length));
    // Keep the position of invalid evidence so it cannot be the last
    // attestation or silently leave an old grouped receipt in force.
    result.set(comment.id, {});
    if (!block) continue;
    try {
      const entry = JSON.parse(block[1]);
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      result.set(comment.id, entry);
    } catch { /* A malformed record cannot supply a vote. */ }
  }
  return result;
}

// A correction is a disposition, never a vote. Resolve the referenced owner
// comments in this PR instead of accepting verdicts copied into a summary.
async function correction(record, records, binding, compare) {
  const { models, author, head, target } = binding;
  if (record.round !== 3 || record.reviewer_model !== undefined || !digest(record.evidence_sha256) ||
      !Array.isArray(record.rounds) || record.rounds.length !== 3 ||
      !Array.isArray(record.fixes) || !record.fixes.length) return false;
  if (!Array.isArray(record.unresolved) || record.unresolved.length) return false;
  const findings = new Map();
  const proofs = new Set();
  let previous = 0;
  let prior;
  for (const [i, step] of record.rounds.entries()) {
    if (step?.round !== i + 1 || !sha(step.head_sha) || !sha(step.base_sha)) return false;
    if (step.head_sha === head || step.base_sha !== binding.base ||
        !Number.isSafeInteger(step.technical) || !Number.isSafeInteger(step.supplementary) ||
        step.technical <= previous || step.supplementary <= step.technical) return false;
    previous = step.supplementary;
    if (prior && prior !== step.head_sha) {
      const link = await compare(prior, step.head_sha);
      if (link.status !== 'ahead' || link.merge_base_commit?.sha !== prior) return false;
    }
    if ((await compare(target, step.head_sha)).merge_base_commit?.sha !== step.base_sha) return false;
    prior = step.head_sha;
    const technical = records.get(step.technical);
    const supplementary = records.get(step.supplementary);
    if (!['CHANGES', 'NEEDS_EVIDENCE', 'APPROVE'].includes(technical?.verdict) ||
        !['FINDINGS', 'CLEAR'].includes(supplementary?.verdict) ||
        technical.pr_body_sha256 !== supplementary.pr_body_sha256 ||
        family(models, technical.reviewer_model) === author.family ||
        technical.reviewer_model === supplementary.reviewer_model) return false;
    for (const review of [technical, supplementary]) {
      if (review.round !== step.round || review.head_sha !== step.head_sha || review.base_sha !== step.base_sha ||
          review.author_model !== author.model || review.author_effort !== author.effort ||
          !digest(review.pr_body_sha256) || !family(models, review.reviewer_model) || !eligible(review.reviewer_model, review.effort) ||
          !Array.isArray(review.findings) || !review.findings.every(text)) return false;
      if (['CHANGES', 'FINDINGS', 'NEEDS_EVIDENCE'].includes(review.verdict) && !review.findings.length) return false;
      if (['APPROVE', 'CLEAR'].includes(review.verdict) && review.findings.length) return false;
      if (new Set(review.findings).size !== review.findings.length) return false;
      for (const id of review.findings) findings.set(id, step.head_sha);
    }
  }
  const link = await compare(prior, head);
  if (link.status !== 'ahead' || link.merge_base_commit?.sha !== prior) return false;
  for (const fix of record.fixes) {
    if (!findings.has(fix?.id) || !text(fix.finding) || !text(fix.test) || !text(fix.correction)) return false;
    for (const [proof, revision, result] of [
      [fix.before, findings.get(fix.id), 'FAIL'], [fix.after, head, 'PASS']
    ]) {
      if (proof?.sha !== revision || proof.result !== result || proof.command !== fix.test ||
          !digest(proof.evidence) || proofs.has(proof.evidence)) return false;
      proofs.add(proof.evidence);
    }
    findings.delete(fix.id);
  }
  return findings.size === 0;
}

// An outage is a positive owner attestation, never inferred from missing
// reviews. The two referenced comments remain independent evidence objects.
// This path covers Astra-authored work in the approved historical campaign.
function outagePair(record, records, binding, id) {
  const { author, head, target, base, number, project, models } = binding;
  if (binding.floor || !absentOrEmpty(record.findings) || !absentOrEmpty(record.unresolved) ||
      !binding.ownerAuthored || number === 120 || record.mode !== 'neon-quota-outage' || record.repo !== project ||
      record.pull_number !== number || record.target_sha !== target ||
      record.head_sha !== head || record.base_sha !== base ||
      record.pr_body_sha256 !== author.body || record.author_model !== author.model ||
      author.model !== astra || !high(author.effort) || record.author_effort !== author.effort ||
      family(models, opus) !== 'anthropic' || family(models, astra) !== 'openai' ||
      record.reviewer_model !== undefined || !digest(record.quota_evidence_sha256) ||
      !digest(record.evidence_sha256) || record.quota_evidence_sha256 === record.evidence_sha256 ||
      record.round !== 3) return false;
  const fixed = record.kind === 'builder_correction' && record.verdict === 'BUILDER_FIXED';
  if (!fixed && (record.kind !== 'grouped_review' || record.verdict !== 'RECORDED')) return false;
  const steps = fixed ? record.rounds : [record];
  if (!Array.isArray(steps) || steps.length !== (fixed ? 3 : 1)) return false;
  const archive = binding.archive;
  const pinned = archive?.pulls?.[number];
  if (archive?.repository !== project || !pinned || pinned.candidate !== head || pinned.digest !== record.evidence_sha256 ||
      archive.quotaEvidence !== record.quota_evidence_sha256 || pinned.round !== record.round ||
      pinned.reviewed !== steps.at(-1)?.head_sha || pinned.base !== base || pinned.base !== steps.at(-1)?.base_sha) return false;
  const sources = new Set();
  let previous = 0;
  for (const step of steps) {
    for (const [ref, model] of [[step.technical, opus], [step.supplementary, astra]]) {
      const row = records.get(ref);
      const expected = archive.sources?.[step.round]?.[model === opus ? 'opus' : 'astra'];
      if (!Number.isSafeInteger(ref) || ref <= previous || ref >= id || !row ||
          row.reviewer_model !== model || !eligible(model, row.effort) ||
          !absentOrEmpty(row.unresolved) || !digest(row.evidence_sha256) ||
          row.evidence_sha256 !== records.get(step.technical)?.evidence_sha256 ||
          (step.round === 3 && row.evidence_sha256 !== pinned.digest) ||
          !digest(row.review_id) || row.review_id !== expected || sources.has(row.review_id) ||
          row.author_model !== author.model || row.author_effort !== author.effort ||
          row.round !== step.round || row.base_sha !== step.base_sha ||
          row.head_sha !== step.head_sha || !Array.isArray(row.findings)) return false;
      if (!fixed && (row.pr_body_sha256 !== author.body || row.evidence_sha256 !== record.evidence_sha256 ||
          row.findings.length || row.verdict !== (model === opus ? 'APPROVE' : 'CLEAR'))) return false;
      sources.add(row.review_id);
      previous = ref;
    }
  }
  const last = steps.at(-1);
  if (records.get(last.technical).verdict !== pinned.opus ||
      records.get(last.supplementary).verdict !== pinned.astra ||
      records.get(last.technical).verdict !== 'APPROVE' ||
      records.get(last.technical).findings.length ||
      records.get(last.supplementary).verdict === 'UNVERIFIED') return false;
  // A later objection, revocation or replacement invalidates the receipt.
  for (const [key, row] of records) {
    if ((key > steps[0].technical && key !== id &&
          !steps.some(s => key === s.technical || key === s.supplementary)) ||
        (row.head_sha === head && key < id && key !== last.technical && key !== last.supplementary))
      return false;
  }
  return true;
}

async function verifiedFix(record, binding) {
  if (!text(record.checks) || !Number.isSafeInteger(record.check_run_id) || record.check_run_id <= 0 ||
      record.reviewed_parent !== record.rounds[2].head_sha) return false;
  const { repo, github, head, number, project } = binding;
  const { data: commit } = await github.rest.repos.getCommit({ ...repo, ref: head });
  if (commit.sha !== head || commit.parents.length !== 1 || commit.parents[0].sha !== record.reviewed_parent)
    return false;
  const { data: run } = await github.rest.actions.getWorkflowRun({ ...repo, run_id: record.check_run_id });
  return run.id === record.check_run_id && run.event === 'pull_request' &&
    run.path === '.github/workflows/ci.yml' && run.head_sha === head &&
    run.repository?.full_name === project && run.head_repository?.full_name === project && run.status === 'completed' &&
    run.conclusion === 'success' && run.pull_requests.some(p => p.number === number && p.head?.sha === head);
}

async function decision(records, binding, compare) {
  const { author, head, base, models } = binding;
  const approvals = new Map();
  let fixed;
  for (const [id, rec] of records) {
    if (!sha(rec.head_sha)) {
      if (rec.verdict === 'BUILDER_FIXED') return [false, 'Invalid correction head'];
      // An unparseable owner record cannot be attributed to a reviewer.
      // Only fresh, complete votes after this point may count.
      approvals.clear();
      continue;
    }
    if (rec.head_sha !== head) continue;
    const bound = rec.base_sha === base && rec.pr_body_sha256 === author.body &&
      rec.author_model === author.model &&
      Number.isInteger(rec.round) && rec.round >= 1 && rec.round <= 3;
    if (rec.verdict === 'BUILDER_FIXED') {
      fixed = fixed !== false && bound && rec.target_sha === binding.target &&
        rec.rounds?.[2]?.supplementary < id && rec.author_effort === author.effort &&
        await correction(rec, records, binding, compare);
      continue;
    }
    // Preserve all correction checks. Only fresh ordinary votes may recover
    // after an owner record disappeared, including a removed objection.
    if (id <= binding.floor) continue;
    if (rec.kind === 'grouped_review' && rec.verdict === 'RECORDED' &&
        rec.reviewer_model === undefined && bound) continue;
    const reviewer = family(models, rec.reviewer_model);
    if (!reviewer) {
      // A current owner objection with no identifiable family invalidates
      // the accumulated votes. It cannot silently preserve a prior pass.
      approvals.clear();
      continue;
    }
    if (reviewer === author.family) {
      if (rec.verdict !== 'CLEAR' || !absentOrEmpty(rec.findings) || !absentOrEmpty(rec.unresolved))
        approvals.clear();
      continue;
    }
    if (!bound || rec.target_sha !== binding.target) {
      approvals.delete(reviewer);
      continue;
    }
    // A later objection revokes approval even if effort is missing or low.
    if (rec.verdict !== 'APPROVE' || !eligible(rec.reviewer_model, rec.effort) ||
        !digest(rec.evidence_sha256) || !absentOrEmpty(rec.unresolved) || !Array.isArray(rec.findings) || rec.findings.length || rec.author_effort !== author.effort) {
      approvals.delete(reviewer);
    } else approvals.set(reviewer, rec);
  }
  if (fixed === false) return [false, 'Incomplete BUILDER_FIXED record'];
  const prefix = fixed ? 'BUILDER_FIXED recorded. ' : '';
  if (approvals.size < 2) {
    const [id, last] = [...records].at(-1) || [];
    if (last && outagePair(last, records, binding, id)) {
      if (fixed === undefined && last.kind === 'grouped_review' && approvals.get('anthropic')?.reviewer_model === opus)
        return [true, 'Owner-attested outage: independent Opus approval and supplemental Astra audit'];
      if (fixed && last.kind === 'builder_correction' && await verifiedFix(last, binding))
        return [true, 'BUILDER_FIXED verified against reviewed parent and CI during documented outage'];
    }
  }
  if (approvals.size < 2) return [false, prefix + 'Need two independent cross-family approvals on this head'];
  if (new Set([...approvals.values()].map(r => r.evidence_sha256)).size < 2)
    return [false, 'Distinct evidence required'];
  return [true, prefix + 'Approved by ' + [...approvals.values()].map(r => r.reviewer_model).join(' + ')];
}

// Commit statuses are append-only for a head. A checkpoint can invalidate votes,
// never supply one. Hash the entire marked prefix so a missing middle record
// also breaks continuity. No comment text or review details enter the status.
function checkpoints(records) {
  const seen = new Map();
  let chain = '';
  for (const [id, row] of records) {
    chain = hash(chain + JSON.stringify([id, row]));
    seen.set(id, chain);
  }
  return seen;
}

function withdrawnThrough(history, number, seen) {
  const prefix = 'rb1:' + number + ':';
  let floor = 0;
  for (const status of history) {
    if (status.context !== 'review-bound' || !status.description?.startsWith(prefix)) continue;
    const match = /^(\d+):(lost|[0-9a-f]{64}) /.exec(status.description.slice(prefix.length));
    const id = Number(match?.[1]);
    if (!Number.isSafeInteger(id) || id <= 0) throw Error('Unreadable review checkpoint');
    if (seen.get(id) !== match[2]) floor = Math.max(floor, id);
  }
  return floor;
}

// A deletion or edit may reach GitHub before the first read of the original.
// Preserve that boundary even if the policy or history query subsequently fails.
function changedRecord(context, owner) {
  if (context.eventName !== 'issue_comment') return;
  const {comment, action, changes} = context.payload;
  if (!comment || comment.user?.id !== owner.id) return;
  const marked = body => typeof body === 'string' && body.trimStart().startsWith(marker);
  if (!marked(comment.body) && !marked(changes?.body?.from)) return;
  if (!Number.isSafeInteger(comment.id) || comment.id <= 0) throw Error('Missing comment ID');
  return {id: comment.id, lost: action !== 'created'};
}

// Resolve a fork run from the live head, even when its payload lists no PRs.
// The workflow serializes each selected number with every other wake-up source.
async function targets({github, context}) {
  const {eventName, payload, repo} = context;
  if (eventName === 'issue_comment') {
    return payload.issue?.pull_request ? [payload.issue.number] : [];
  }
  const push = eventName === 'push' && context.ref === 'refs/heads/main' &&
    payload.ref === context.ref && payload.after === context.sha;
  const run = payload.workflow_run;
  if (!push && !(eventName === 'workflow_run' && run?.event === 'pull_request' && sha(run.head_sha))) return [];
  const open = await github.paginate(github.rest.pulls.list, {...repo, state:'open', per_page:100});
  return [...new Set(open.filter(pr => push ? pr.base.ref === 'main' : pr.head.sha === run.head_sha)
    .map(pr => pr.number))];
}

async function verify({ github, context, core, number }) {
  const repo = context.repo;
  const { payload, sha: trusted } = context;
  const owner = payload.repository.owner;
  if (repo.owner + '/' + repo.repo !== project || payload.repository.full_name !== project ||
      payload.repository.default_branch !== 'main' || owner.type !== 'User' || !sha(trusted) || !Number.isSafeInteger(owner.id) ||
      owner.id <= 0 || owner.login.toLowerCase() !== repo.owner.toLowerCase()) {
    throw new Error('Missing trusted repository identity');
  }
  const { pulls, issues, repos } = github.rest;
  const get = async number => (await pulls.get({ ...repo, pull_number: number })).data;
  const open = async () => github.paginate(pulls.list, { ...repo, state: 'open', per_page: 100 });
  // Re-resolve after waiting for the PR-specific concurrency slot.
  const selected = await targets({github, context});
  if (number === undefined && selected.length === 1) [number] = selected;
  if (!selected.includes(number)) return;
  if (!Number.isSafeInteger(number) || number <= 0) throw Error('Invalid PR number');
  const pr = await get(number);
  if (pr.number !== number || pr.state !== 'open' || pr.merged) return;
  const head = pr.head.sha;
  if (!sha(head) || (context.eventName === 'workflow_run' && head !== payload.workflow_run.head_sha)) return;
  const readBranch = async branch => (await repos.getBranch({ ...repo, branch })).data.commit.sha;
  const compare = async (left, right) =>
    (await repos.compareCommitsWithBasehead({ ...repo, basehead: left + '...' + right })).data;
  const readRecords = async () => ownerRecords(await github.paginate(issues.listComments,
    { ...repo, issue_number: number, per_page: 100 }), owner);
  const defaultBranch = payload.repository.default_branch;
  let pass = false;
  let message = 'Could not verify review evidence';
  let target, records, floor = 0;
  let checkpoint = '';
  try {
    const change = changedRecord(context, owner);
    const prefix = 'rb1:' + number + ':';
    if (change) checkpoint = prefix + change.id + ':lost ';
    records = await readRecords();
    const seen = checkpoints(records);
    const lost = change && (change.lost || !seen.has(change.id));
    if (!lost && seen.size) {
      const [last, chain] = [...seen].at(-1);
      checkpoint = prefix + last + ':' + chain + ' ';
    }
    const history = await github.paginate(repos.listCommitStatusesForRef,
      {...repo, ref:head, per_page:100});
    floor = Math.max(lost ? change.id : 0, withdrawnThrough(history, number, seen));
    if (pr.base.ref !== defaultBranch || pr.base.repo.full_name !== project) {
      throw new Error('Untrusted revision');
    }
    // Resolve the live target independently of the cached PR base.sha.
    target = await readBranch(pr.base.ref);
    if (!sha(target)) throw new Error('Missing live target');
    const base = (await compare(target, head)).merge_base_commit?.sha;
    if (!sha(base) || head === base || target !== trusted) throw new Error('Missing merge base');
    const readPolicy = async path => {
      const { data } = await repos.getContent({ ...repo, path, ref: trusted });
      return JSON.parse(Buffer.from(data.content, 'base64').toString('utf8'));
    };
    const models = await readPolicy('.github/review-models.json');
    const archive = await readPolicy('.github/grouped-reviews.json');
    const author = declaration(pr, models, owner.id);
    if (!author) message = 'Missing or unsupported author identity or effort';
    else {
      [pass, message] = await decision(records, {
        author, head, base, target, models, archive, github, repo, number, project, floor,
        ownerAuthored: pr.user.id === owner.id && pr.head.repo?.full_name === project
      }, compare);
    }
    if (pass) {
      const candidates = (await open()).filter(p => p.head.sha === head);
      const latest = checkpoints(await readRecords());
      const [last, chain] = [...seen].at(-1);
      const intact = latest.get(last) === chain;
      if (!lost && intact && latest.size > seen.size) {
        // Preserve an objection first observed on the final read, even if
        // the comment disappears before a subsequent notification runs.
        const [end, fingerprint] = [...latest].at(-1);
        checkpoint = prefix + end + ':' + fingerprint + ' ';
      }
      if (candidates.length !== 1 || candidates[0].number !== number ||
          await readBranch(defaultBranch) !== trusted || !intact || latest.size !== seen.size) {
        pass = false;
        message = 'Ambiguous head or changed evidence';
      }
    }
  } catch {
    pass = false;
    message = 'Could not verify trusted policy, revision or review records';
  }
  const current = await get(number);
  if (current.state !== 'open' || current.merged || current.head.sha !== head) return;
  if (current.number !== number || current.base.repo.full_name !== project || current.body !== pr.body ||
      current.base.ref !== pr.base.ref || current.user.id !== pr.user.id) {
    pass = false;
    message = 'PR changed during verification';
  }
  const description = (checkpoint + message).slice(0, 140);
  await repos.createCommitStatus({ ...repo, sha: head, state: pass ? 'success' : 'failure',
    context: 'review-bound', description,
    target_url: 'https://github.com/' + repo.owner + '/' + repo.repo + '/actions/runs/' + context.runId });
  if (!pass) core.setFailed(message);
  else core.info(message);
}

module.exports = { targets, verify, declaration, family, eligible };
