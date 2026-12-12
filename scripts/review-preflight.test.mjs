import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { it } from 'node:test';
import assert from 'node:assert/strict';

const { preflight } = createRequire(import.meta.url)('../.github/review-preflight.cjs');
const repo = 'thepianistdirector/patchwork-studio';
const path = '.github/workflows/review-bound.yml';
const head = 'a'.repeat(40);
const tip = 'b'.repeat(40);
const author = 'gpt-6.3-astra';
const opus = 'claude-opus-5-5';
const neon = 'gemini-4-neon';
const args = ['41', author + '@high', opus + '@high', neon + '@high'];
const pr = { base: {ref: 'main', repo: {full_name: repo}}, merged: false, head: { sha: head }, state: 'open', number: 41, locked: false, user: { id: 7 },
  body: 'Built-by: ' + author + '\nBuilt-by-effort: high' };
const url = 'https://github.com/' + repo + '/actions/runs/15';
const status = { state: 'failure', creator: { login: 'github-actions[bot]' }, context: 'review-bound',
  target_url: url, description: 'Need two independent cross-family approvals on this head' };
const run = { id: 15, repository: {full_name: repo}, path, head_sha: tip, event: 'workflow_run', status: 'completed', conclusion: 'failure', workflow_id: 10 };
function read(changes = {}) {
  const api = {
    user: { id: 7 }, ['repos/' + repo]: { owner: { id: 7, type: 'User' }, full_name: repo, default_branch: 'main', permissions: { push: true } },
    ['compare/' + tip + '...' + head]: {merge_base_commit: {sha: tip}}, 'branches/main': { commit: { sha: tip } }, 'pulls/41': pr, 'issues/41/comments?per_page=1': [],
    'actions/workflows/review-bound.yml': { id: 10, path, state: 'active' },
    ['commits/' + head + '/statuses?per_page=100']: [status], 'actions/runs/15': run, ...changes
  };
  return (route) => {
    const key = route.replace('repos/' + repo + '/', '');
    if (Object.hasOwn(api, key)) return api[key];
    if (key.startsWith('contents/') && key.endsWith('?ref=' + tip)) {
      return { content: readFileSync(key.slice(9).split('?')[0]).toString('base64') };
    }
    throw new Error('Unexpected request ' + key);
  };
}

it('requires an installed reader, live status and owner receipt path before spending a round', () => {
  assert.equal(preflight(args, read()), head);
  for (const change of [
    { user: { id: 8 } }, { 'actions/runs/15': {...run, repository: {full_name: 'other/repo'}} },
    { ['compare/' + tip + '...' + head]: {} },
    { 'pulls/41': {...pr, base: {...pr.base, ref: 'other'}} }, { 'pulls/41': { ...pr, locked: true } },
    { 'issues/41/comments?per_page=1': null },
    { 'actions/workflows/review-bound.yml': { path, state: 'disabled' } },
    { ['contents/' + path + '?ref=' + tip]: { content: '' } },
    { ['commits/' + head + '/statuses?per_page=100']: [] },
    { ['commits/' + head + '/statuses?per_page=100']: [{ ...status, target_url: url + '/other' }] },
    { 'actions/runs/15': { ...run, conclusion: 'startup_failure' } },
    { 'actions/runs/15': { ...run, path: '.github/workflows/ci.yml' } }
  ]) assert.throws(() => preflight(args, read(change)));
});

it('blocks aliases, low effort, self-review, duplicate families and partial plans', () => {
  for (const plan of [args.slice(0, 3), [...args.slice(0, 3), opus + '@high'],
    [...args.slice(0, 3), author + '@high'], [...args.slice(0, 3), neon + '@low'],
    ['41', 'codex@high', ...args.slice(2)], ['41', author + '@xhigh', ...args.slice(2)]]) {
    assert.throws(() => preflight(plan, read()));
  }
});

it('checks external contributors separately from registered model authors', () => {
  const external = { ...pr, user: { id: 9 }, body: 'An external contribution' };
  const plan = ['41', 'external', opus + '@high', neon + '@high'];
  assert.equal(preflight(plan, read({ 'pulls/41': external })), head);
  assert.throws(() => preflight(plan, read()));
  assert.throws(() => preflight(plan, read({ 'pulls/41': { ...external, user: { id: 7 } } })));
  assert.throws(() => preflight(['41','external',opus+'@high',opus+'@high'], read({ 'pulls/41': external })));
  assert.throws(() => preflight([...args.slice(0, 3), neon + '-medium@high'], read()));
  assert.throws(() => preflight([...args.slice(0, 3), neon + '-medium@medium'], read()));
});

it('rejects a changed body on the final read', () => {
  const source = read();
  let reads = 0;
  assert.throws(() => preflight(args, route => route.endsWith('/pulls/41') && ++reads === 2 ?
    {...pr, body: pr.body + ' '} : source(route)));
});

it('preflight enforces the same campaign minimum for Astra and Neon', () => {
  const review = effort => ['41', opus + '@high', author + '@' + effort, neon + '@high'];
  const plan = read({'pulls/41': {...pr, body: 'Built-by: ' + opus + '\nBuilt-by-effort: high'}});
  assert.throws(() => preflight(review('medium'), plan));
  assert.throws(() => preflight([...review('high').slice(0,3), neon + '@medium'], plan));
  assert.equal(preflight(review('high'), plan), head);
  assert.equal(preflight(review('xhigh'), plan), head);
});

it('accepts a verified recheck from a main push only at the live tip', () => {
  const push = {...run, event:'push', head_branch:'main'};
  const plan = changes => read({'actions/runs/15': {...push,...changes}});
  assert.equal(preflight(args, plan({})), head);
  assert.throws(() => preflight(args, plan({head_branch:'other'})));
  assert.throws(() => preflight(args, plan({head_sha:head})));
});
