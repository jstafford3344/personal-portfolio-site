import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, ALIASES } from '../src/data.js';
import { escapeHtml, buildPattern, searchRoles, rolesMatching, skillDepth, queryToHash, hashToQuery } from '../src/search.js';

test('kubernetes matches only the SRE role and marks GKE', () => {
  const r = searchRoles(ROLES, 'kubernetes', ALIASES);
  assert.deepEqual(r.matchedIndices, [0]);
  const html = r.roles[0].bullets.join(' ');
  assert.match(html, /<mark>Kubernetes<\/mark>/);
  assert.match(html, /<mark>GKE<\/mark>/);
});

test('FIX matches Trading Ops and Nasdaq Client Services, not "fixed"', () => {
  assert.deepEqual(rolesMatching(ROLES, 'FIX', ALIASES), [1, 4]);
  assert.equal(buildPattern('fix', ALIASES).test('Nasdaq Fixed Income'), false);
});

test('blank query returns every role with no hits', () => {
  for (const q of ['', '   ']) {
    const r = searchRoles(ROLES, q, ALIASES);
    assert.equal(r.roles.length, 8);
    assert.equal(r.hits, 0);
    assert.deepEqual(r.matchedIndices, []);
  }
  assert.equal(buildPattern('  ', ALIASES), null);
});

test('no-match query returns empty results', () => {
  const r = searchRoles(ROLES, 'zzzz', ALIASES);
  assert.equal(r.roles.length, 0);
  assert.deepEqual(r.matchedIndices, []);
});

test('regex metacharacters in a query never throw', () => {
  for (const q of ['c++', '(', '[', '.*', '\\']) assert.doesNotThrow(() => searchRoles(ROLES, q, ALIASES), q);
  assert.equal(searchRoles(ROLES, '.*', ALIASES).roles.length, 0);
});

test('escapeHtml escapes markup and bullets render escaped', () => {
  assert.equal(escapeHtml('<b>&"'), '&lt;b&gt;&amp;&quot;');
  const roles = [{ bullets: ['a <script> b'] }];
  assert.equal(searchRoles(roles, '', {}).roles[0].bullets[0], 'a &lt;script&gt; b');
  assert.equal(searchRoles(roles, 'script', {}).roles[0].bullets[0], 'a &lt;<mark>script</mark>&gt; b');
});

test('hashToQuery rejects markup and malformed escapes', () => {
  assert.equal(hashToQuery('#%3Cimg%20src%3Dx%3E'), '');
  assert.equal(hashToQuery('#%E0%A4%A'), '');
  assert.equal(hashToQuery('#disaster-recovery'), 'disaster recovery');
  assert.equal(hashToQuery(''), '');
});

test('queryToHash round-trips through hashToQuery', () => {
  assert.equal(queryToHash(''), '');
  assert.equal(hashToQuery('#' + queryToHash('Disaster Recovery')), 'disaster recovery');
});

test('skillDepth counts roles that use a skill', () => {
  assert.ok(skillDepth(ROLES, 'python', ALIASES) >= 4);
  assert.equal(skillDepth(ROLES, 'ansible', ALIASES), 2);
});

test('shared link with a hyphenated query still matches', () => {
  const q = hashToQuery('#' + queryToHash('right-sizing'));
  assert.equal(searchRoles(ROLES, q, ALIASES).roles.length, 1);
  assert.equal(searchRoles(ROLES, 'right sizing', ALIASES).roles.length, 1);
});

test('shared link keeps a $ query', () => {
  assert.equal(hashToQuery('#' + encodeURIComponent(queryToHash('$20k'))), '$20k');
});
