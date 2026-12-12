import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import reader from '../.github/review-bound.cjs';
const {verify} = reader;

const read = path => readFileSync(new URL('../.github/' + path, import.meta.url), 'utf8');
const hash = s => createHash('sha256').update(s).digest('hex');
const repo = 'thepianistdirector/patchwork-studio';
const owner = {id: 42, login: 'thepianistdirector', type: 'User'};
const repository = {id: 73, full_name: repo, default_branch: 'main', owner};
const astra = 'gpt-6.3-astra', opus = 'claude-opus-5-5', neon = 'gemini-4-neon';
const tip = 'a'.repeat(40);
const body = 'Built-by: ' + astra + '\nBuilt-by-effort: high';
const marker = '<!-- review-bound v1 -->\n```json\n';
const encode = record => marker + JSON.stringify(record) + '\n```';

// Synthetic records only. Exercise the actual entry point without any network calls.
function fixture(number = 119) {
  const archive = JSON.parse(read('grouped-reviews.json'));
  const fixed = number === 111, row = archive.pulls[number] ?? archive.pulls[119];
  const head = row.candidate;
  const pr = {number, body, user: owner, state: 'open', merged: false,
    base: {ref: 'main', repo: repository}, head: {sha: head, repo: repository}};
  const bind = {head_sha: head, base_sha: row.base, author_model: astra, author_effort: 'high',
    target_sha: tip, pr_body_sha256: hash(body), round: 3};
  const vote = (reviewer_model, i) => ({...bind, reviewer_model, effort: 'high',
    verdict: 'APPROVE', findings: [], evidence_sha256: hash('receipt' + i)});
  const final = {...bind, repo, pull_number: number, mode: 'neon-quota-outage',
    quota_evidence_sha256: archive.quotaEvidence, evidence_sha256: row.digest};
  const rows = [];
  const rounds = (fixed ? ['1'.repeat(40), '2'.repeat(40), row.reviewed] : [head]).map((sha, i) => {
    const round = fixed ? i + 1 : 3;
    const step = {head_sha: sha, base_sha: row.base, round};
    const source = archive.sources[round];
    const technical = rows.push({...vote(opus, i), ...step, review_id: source.opus,
      evidence_sha256: row.digest, verdict: round === 3 ? 'APPROVE' : 'CHANGES',
      findings: round === 3 ? [] : ['F' + round]});
    const supplementary = rows.push({...vote(astra, i), ...step, review_id: source.astra,
      evidence_sha256: row.digest, verdict: fixed ? 'FINDINGS' : 'CLEAR',
      findings: fixed ? ['F' + round] : []});
    return {...step, technical, supplementary};
  });
  const proof = (sha, result, i) => ({sha, result, evidence: hash(result + i), command: 'node --test'});
  if (fixed) rows.push({...final, kind: 'builder_correction', verdict: 'BUILDER_FIXED',
    rounds, reviewed_parent: row.reviewed, check_run_id: 77, checks: 'pnpm test', unresolved: [],
    fixes: rounds.map((r, i) => ({id: 'F' + r.round, finding: 'Missing check', correction: 'Validate field',
      test: 'node --test', before: proof(r.head_sha, 'FAIL', i), after: proof(head, 'PASS', i)}))});
  else rows.push({...final, kind: 'grouped_review', verdict: 'RECORDED', technical: 1, supplementary: 2});
  const ordinary = [vote(opus, 1), vote(neon, 2)];
  const run = {id: 77, path: '.github/workflows/ci.yml', event: 'pull_request',
    head_repository: repository, repository, head_sha: head, status: 'completed',
    conclusion: 'success', pull_requests: [{number, head: {sha: head}}]};
  const payload = {repository, issue: {number, pull_request: {}}, action: 'created'};
  const context = {repo: {owner: owner.login, repo: 'patchwork-studio'}, runId: 9,
    sha: tip, eventName: 'issue_comment', payload};
  const f = {context, archive, pr, rows, run, ordinary, base: row.base, tip, head,
    parents: [{sha: row.reviewed}], statuses: [], models: JSON.parse(read('review-models.json'))};
  let reads = 0, lists = 0;
  const data = x => ({data: x});
  const history = [...rounds.map(r => r.head_sha), head];
  const repos = {
    listCommitStatusesForRef() {},
    getBranch: () => data({commit: {sha: f.tip}}),
    getCommit: () => data({sha: head, parents: f.parents}),
    compareCommitsWithBasehead({basehead}) {
      const [a,b] = basehead.split('...');
      if (a === f.tip) return data({merge_base_commit: {sha: f.badBase === b ? tip : f.base}});
      const ahead = !f.detached && history.includes(a) && history.indexOf(b) > history.indexOf(a);
      return data({status: ahead ? 'ahead' : 'diverged', merge_base_commit: {sha: ahead ? a : tip}});
    },
    getContent({path, ref}) {
      assert.equal(ref, f.tip);
      const value = {'.github/review-models.json': f.models, '.github/grouped-reviews.json': f.archive}[path];
      return data({content: Buffer.from(JSON.stringify(value)).toString('base64')});
    },
    createCommitStatus: status => f.statuses.push(status)
  };
  const pulls = {list() {}, get: () => data(structuredClone(++reads > 1 && f.current ? f.current : pr))};
  const issues = {listComments() {}};
  const actions = {getWorkflowRun: () => data(run)};
  f.github = {rest: {repos, pulls, issues, actions}, paginate(method) {
    if (method === repos.listCommitStatusesForRef) {
      if (f.unavailable) throw Error('Cannot read history');
      return f.past ?? [];
    }
    if (method === pulls.list) return f.open ?? (f.duplicate ? [pr, pr] : [pr]);
    assert.equal(method, issues.listComments);
    if (++lists > 1 && f.revoke) f.rows.push({});
    return f.rows.map((record,i) => ({id: f.ids?.[i] ?? i+1, user: f.foreign === i ? {...owner,id: 9} : (f.wrongLogin ? {...owner, login: 'other'} : owner),
      created_at: '2026-12-12T01:00:00Z', updated_at: f.edited === i ? 'later' : '2026-12-12T01:00:00Z',
      body: typeof record === 'string' ? marker + record : encode(record)}));
  }};
  f.core = {setFailed() {}, info() {}};
  return f;
}

async function check(f, expected = 'failure') {
  await verify(f);
  assert.deepEqual(f.statuses.map(s => [s.context, s.state, s.sha]), expected ?
    [['review-bound', expected, f.pr.head.sha]] : []);
}

test('policy snapshot and trusted workflow', () => {
  assert.equal(hash(JSON.stringify(fixture().archive)), '4e2582178b139568f183de8ff6edd69fc3f1203f2cacd9a5de3f1c8649cbd703');
  const yaml = read('workflows/review-bound.yml');
  assert.match(yaml, /issue_comment:\s+types: \[created, edited, deleted\]/);
  assert.match(yaml, /ref: \$\{\{ github.sha \}\}/);
  assert.match(yaml, /persist-credentials: false/);
  assert.deepEqual(yaml.match(/[\w-]+: write/g), ['statuses: write']);
  assert.doesNotMatch(yaml, /pull_request_target|dispatch|download-artifact|github\.event\.comment|pnpm|npm install/);
  const notify = read('workflows/review-metadata.yml');
  assert.match(notify, /permissions: \{\}/);
  assert.doesNotMatch(notify, /checkout|script:|write/);
});

test('positive cases require a trusted reader and actual owner records', async () => {
  for (const n of [111,119]) await check(fixture(n), 'success');
  const f = fixture(121);
  f.rows = f.ordinary;
  await check(f, 'success');
  const external = fixture(121);
  external.pr.user = {id: 10};
  external.pr.body = 'Contributor';
  external.rows = external.ordinary.map(r => ({...r, author_model: 'external', author_effort: undefined,
    pr_body_sha256: hash('Contributor')}));
  await check(external, 'success');
});

test('notifications only wake the reader for the live open head', async () => {
  for (const stale of [true, false]) {
    const f = fixture();
    f.context.eventName = 'workflow_run';
    f.context.payload.workflow_run = {event: 'pull_request', head_sha: stale ? tip : f.head};
    await check(f, stale ? null : 'success');
  }
  for (const state of ['closed', 'merged', 'changed']) {
    const f = fixture();
    if (state === 'changed') f.current = {...f.pr, head: {sha: tip}};
    else if (state === 'closed') f.pr.state = state;
    else f.pr.merged = true;
    await check(f, null);
  }
});

function reject(number, cases) {
  for (const [name, change] of Object.entries(cases)) test(number + ' rejects ' + name, async () => {
    const f = fixture(number);
    if (number === 121) f.rows = f.ordinary;
    change(f, f.rows, f.rows.at(-1));
    await check(f);
  });
}
reject(121, {
  'copied evidence': (_,r) => r[1].evidence_sha256 = r[0].evidence_sha256,
  'partial digest': (_,r) => r[1].evidence_sha256 = 'abc',
  'unknown model': (_,r) => r[0].reviewer_model = 'constructor',
  'same family': (_,r) => r[0].reviewer_model = astra,
  'two Neon models': (_,r) => r[0].reviewer_model = neon + '-high',
  'medium model': (_,r) => r[1].reviewer_model = neon + '-medium',
  'weak effort': (_,r) => r[1].effort = 'medium',
  'non-string': (_,r) => r[1].head_sha = [r[1].head_sha],
  'old literal': (_,r) => r[1].reviewer_model = 'gpt-6.2-astra',
  'unsupported author': f => delete f.models[astra],
  'remapped family': f => f.models[astra] = 'google',
  'changed body': f => f.pr.body += ' ',
  'retired author': f => f.pr.body = 'Built-by: gpt-6.2-astra',
  'unbound effort': f => f.pr.body = 'Built-by: ' + astra,
  'malformed latest record': (_,r) => r.push('{'),
  'objection without effort': (_,r) => r.push({...r[0], effort: undefined, verdict: 'CHANGES'}),
  'objection without identity': (_,r) => r.push({...r[0], reviewer_model: '', verdict: 'REVOKED'}),
  'unresolved findings': (_,r) => r[0].findings.push('F'),
  'wrong target': (_,r) => r[0].target_sha = r[0].base_sha,
  'missing vote': (_,r) => r.pop(),
  'invalid correction': (_,r) => r.push({...r[0],verdict: 'BUILDER_FIXED'})
});
reject(119, {
  'missing comments': f => f.rows = [],
  'empty archive': f => f.archive = {},
  'untrusted technical': f => f.foreign = 0,
  'untrusted supplemental': f => f.foreign = 1,
  'untrusted final': f => f.foreign = 2,
  'edited record': f => f.edited = 0,
  'foreign author': f => f.pr.user = {id: 11},
  'changed author': f => f.current = {...f.pr, user: {id: 11}},
  'ambiguous head': f => f.duplicate = true,
  'revocation during read': f => f.revoke = true,
  'edited body during read': f => f.current = {...f.pr, body: 'changed'},
  'old reader': f => f.tip = f.base,
  'wrong base': f => f.base = tip,
  'wrong repo': f => f.archive.repository = 'another/repo',
  'unverified': (_,r) => r[1].verdict = 'UNVERIFIED',
  'technical finding': (_,r) => r[0].findings.push('F'),
  'self approval': (_,r) => r[1].verdict = 'APPROVE',
  'wrong quota': (_,r,last) => delete last.quota_evidence_sha256,
  'reused source': (_,r) => r[0].review_id = r[1].review_id,
  'another candidate': f => f.archive.pulls[119].candidate = tip,
  'wrong body digest': (_,r) => r[1].pr_body_sha256 = hash('changed'),
  'revoked between votes': (_,r,last) => {
    r.splice(1,0,{...r[0],verdict:'CHANGES'}); last.supplementary++;
  },
  'later objection': (_,r) => r.push({...r[0],verdict:'CHANGES'})
});
reject(111, {
  'wrong candidate': f => f.archive.pulls[111].candidate = tip,
  'partial rounds': (_,r,last) => last.rounds.shift(),
  'unverified earlier audit': (_,r) => r[1].verdict = 'UNVERIFIED',
  'wrong earlier base': (f,r) => f.badBase = r[0].head_sha,
  'missing finding': (_,r) => r[5].findings = [],
  'unresolved': (_,r,last) => last.unresolved.push('F'),
  'unmatched finding': (_,r) => r[1].findings.push('F0'),
  'missing correction': (_,r,last) => last.fixes.pop(),
  'wrong source': (_,r) => r[1].review_id = r[3].review_id,
  'wrong reviewer': (_,r) => r[2].reviewer_model = neon,
  'no approval on parent': (_,r) => r[4].verdict = 'NEEDS_EVIDENCE',
  'invalid before': (_,r,last) => last.fixes[0].before.sha = tip,
  'no regression': (_,r,last) => last.fixes[0].before.result = 'PASS',
  'skipped': (_,r,last) => last.fixes[0].after.result = 'SKIPPED',
  'different command': (_,r,last) => last.fixes[0].after.command = 'other',
  'unproven': (_,r,last) => delete last.fixes[0].after.evidence,
  'detached': f => f.detached = true,
  'merge commit': f => f.parents.push({sha:tip}),
  'other parent': f => f.parents[0].sha = tip,
  'other CI': f => f.run.path = 'another',
  'foreign CI': f => f.run.repository = {full_name:'another/repo'},
  'failed CI': f => f.run.conclusion = 'failure',
  'integration SHA only': f => f.run.head_sha = tip,
  'unrelated PR': f => f.run.pull_requests = [],
  'revocation between parent and supplemental record': (_,r,last) => {
    r.splice(5,0,{...r[4],verdict:'CHANGES'}); last.rounds[2].supplementary++;
  }
});
test('policy PR and unrelated PRs have no historical exception', async () => {
  await check(fixture(120));
  await check(fixture(122));
});

reject(121, {
  'a later same-family objection': (_,r) => r.push({...r[1], reviewer_model: astra, verdict: 'FINDINGS', findings: ['F1']}),
  'unresolved approval': (_,r) => r[0].unresolved = ['F1'],
  'author-only review': f => f.rows = [],
  'incomplete correction with independent approvals': (_,r) => r.unshift({...r[0], verdict:'BUILDER_FIXED'}),
  'stale head': (_,r) => r[0].head_sha = tip,
  'unavailable policy': f => f.github.rest.repos.getContent = () => { throw Error('unavailable'); },
  'wrong branch': f => f.pr.base.ref = 'another',
  'duplicate author': f => f.pr.body += '\nBuilt-by: ' + astra
});
reject(119, {
  'wrong archive digest': (_,r,last) => last.evidence_sha256 = hash('other'),
  'disputed grouped result': (_,r,last) => last.unresolved = ['F1'],
  'unexpected findings on the final receipt': (_,r,last) => last.findings = ['F'],
  'earlier target': (_,r,last) => last.target_sha = last.base_sha,
  'wrong PR': (_,r,last) => last.pull_number++,
  'wrong final verdict': (_,r) => r[0].verdict = 'CHANGES',
  'wrong linked owner login': f => f.wrongLogin = true,
  'supplementary effort missing': (_,r) => delete r[1].effort
});
reject(111, {
  'missing correction digest on a round': (_,r) => delete r[1].evidence_sha256,
  'wrong correction digest on last round': (_,r) => r[5].evidence_sha256 = hash('different'),
  'withdrawal in an earlier round': (_,r,last) => {
    r.splice(1,0,{...r[0],verdict:'REVOKED'});
    for (const step of last.rounds) {
      if (step.technical > 1) step.technical++;
      step.supplementary++;
    }
  },
  'untrusted run event': f => f.run.event = 'push',
  'wrong CI head repository': f => f.run.head_repository = {full_name:'another/repo'}
});

test('fresh independent approval restores only the withdrawn vote', async () => {
  const f = fixture(121);
  const [a,b] = f.ordinary;
  f.rows = [a,b,{...a,verdict:'CHANGES'}, {...a,evidence_sha256:hash('fresh')}];
  await check(f,'success');
});

function advance(f) {
  f.past = [...f.statuses, ...(f.past ?? [])];
  f.statuses = [];
  f.context.eventName = 'workflow_run';
  f.context.payload = {repository, workflow_run: {event: 'pull_request', head_sha: f.head, pull_requests: []}};
}

for (const action of ['edited', 'deleted']) {
  test('withdrawal survives marker loss on ' + action, async () => {
    const f = fixture(121);
    f.rows = f.ordinary;
    const withdrawal = encode({...f.rows[0], verdict: 'REVOKED'});
    // The comment was changed before any reader could see the original.
    f.context.payload = {...f.context.payload, action,
      comment: {id: 3, user: owner, body: action === 'edited' ? 'removed' : withdrawal},
      changes: action === 'edited' ? {body: {from: withdrawal}} : undefined};
    await check(f);
    advance(f);
    await check(f);
    advance(f);
    f.rows = [...f.rows, ...f.ordinary.map((r,i) => ({...r, evidence_sha256:hash('new' + i)}))];
    f.ids = [1,2,4,5];
    await check(f, 'success');
  });
}

test('missing revocation cannot resurrect ordinary votes on a later wake', async () => {
  const f = fixture(121);
  f.rows = [...f.ordinary, {...f.ordinary[0], verdict: 'REVOKED'}];
  await check(f);
  advance(f);
  f.rows.pop();
  await check(f);
  advance(f);
  await check(f);
});

test('missing intervening owner record blocks archived evidence', async () => {
  const f = fixture();
  f.rows.splice(1,0,{...f.rows[0],verdict:'REVOKED'});
  f.rows.at(-1).supplementary = 3;
  await check(f);
  advance(f);
  f.rows.splice(1,1);
  f.ids = [1,3,4];
  await check(f);
});

test('failure to read withdrawal history blocks approval', async () => {
  const f = fixture(121);
  f.rows = f.ordinary;
  f.unavailable = true;
  await check(f);
});

test('main push rechecks an unchanged head against the new target', async () => {
  const f = fixture(121);
  f.rows = f.ordinary;
  await check(f,'success');
  advance(f);
  f.context.eventName = 'push';
  f.context.sha = f.tip = 'd'.repeat(40);
  f.context.ref = 'refs/heads/main';
  f.context.payload = {repository, ref: f.context.ref, after: f.tip};
  await check(f);
});

test('main push schedules all open main PRs and never a different branch', async () => {
  const f = fixture();
  f.context.eventName = 'push';
  f.context.ref = 'refs/heads/main';
  f.context.payload = {repository, ref: f.context.ref, after: tip};
  f.open = [f.pr, {...f.pr, number: 121, head:{sha:'e'.repeat(40)}},
    {...f.pr, number: 122, base:{...f.pr.base,ref:'other'}}];
  assert.deepEqual(await reader.targets(f), [119,121]);
  f.context.ref = f.context.payload.ref = 'refs/heads/other';
  assert.deepEqual(await reader.targets(f), []);
  assert.match(read('workflows/review-bound.yml'), /push:\s+branches: \[main\]/);
});

test('fork CI and comments serialize on the same live PR number', async () => {
  const f = fixture(121);
  f.pr.head.repo = {full_name:'fork/patchwork-studio'};
  const yaml = read('workflows/review-bound.yml');
  assert.match(yaml, /group: review-bound-\$\{\{ matrix.number \}\}/);
  assert.doesNotMatch(yaml, /github\.run_id/);
  assert.deepEqual(await reader.targets(f), [121]);
  advance(f);
  assert.deepEqual(await reader.targets(f), [121]);
});

test('campaign requires High for both Astra and Neon reviews', async () => {
  for (const model of [astra,neon]) {
    const f = fixture(121);
    f.pr.body = 'Built-by: ' + opus + '\nBuilt-by-effort: high';
    f.rows = f.ordinary.map((r,i) => ({...r, author_model: opus, pr_body_sha256: hash(f.pr.body),
      reviewer_model: [astra,neon][i], effort: [astra,neon][i] === model ? 'medium' : 'high'}));
    await check(f);
    advance(f);
    // Fresh records only. Never rewrite a prior review in place.
    f.rows = [...f.rows, ...f.rows.map((r,i) => ({...r, effort: 'high', evidence_sha256: hash('high' + i)}))];
    await check(f,'success');
  }
});

test('guide distinguishes the retired Astra ID from retained Neon identifiers', () => {
  const guide = read('review-bound.md');
  assert.match(guide, /gpt-6\.2-astra/);
  assert.match(guide, /gemini-4-neon-medium/);
  assert.doesNotMatch(guide, /preserves historical spellings/);
});

test('deleted evidence persists even when policy reads fail during delivery', async () => {
  const f = fixture();
  f.context.payload = {...f.context.payload, action:'deleted',
    comment:{id:4, user:owner, body:encode({verdict:'REVOKED'})}};
  const original = f.github.rest.repos.getContent;
  f.github.rest.repos.getContent = () => {throw Error('unavailable');};
  await check(f);
  f.github.rest.repos.getContent = original;
  advance(f);
  await check(f);
});

test('a non-owner deletion cannot invalidate genuine owner evidence', async () => {
  const f = fixture();
  f.context.payload = {...f.context.payload, action:'deleted',
    comment:{id:4, user:{...owner,id:99}, body:encode({verdict:'REVOKED'})}};
  await check(f,'success');
});

test('a failed history lookup cannot give a positive decision on later marked loss', async () => {
  const f = fixture(121);
  f.rows = [...f.ordinary, {...f.ordinary[0],verdict:'CHANGES'}];
  f.unavailable = true;
  await check(f);
  advance(f);
  f.unavailable = false;
  f.rows.pop();
  await check(f);
});

test('relabeling existing comments from medium to high cannot restore votes', async () => {
  const f = fixture(121);
  f.rows = f.ordinary.map(r => ({...r, effort: 'medium'}));
  await check(f);
  advance(f);
  f.rows = f.ordinary;
  await check(f);
});

test('a withdrawal observed only during the final read still prevents resurrection', async () => {
  const f = fixture(121);
  f.rows = [...f.ordinary];
  f.revoke = true;
  await check(f);
  advance(f);
  f.revoke = false;
  f.rows.pop();
  await check(f);
});
