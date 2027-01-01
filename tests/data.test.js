import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/data.js';
const { ROLES, ALIASES, SUGGESTIONS, TAPE, BOOK, CASES, CONTACT } = data;

test('ROLES has 8 roles, newest first, SRE current', () => {
  assert.equal(ROLES.length, 8);
  assert.equal(ROLES[0].co, 'Sporttrade');
  assert.equal(ROLES[0].title, 'Site Reliability Engineer');
  assert.equal(ROLES[0].end, null);
  assert.equal(ROLES.at(-1).co, 'City Year');
  for (let i = 1; i < ROLES.length; i++) assert.ok(ROLES[i].start < ROLES[i - 1].start, `start order at ${i}`);
});

test('every role has bullets and levels run 8 down to 1', () => {
  ROLES.forEach((r, i) => {
    assert.ok(r.bullets.length >= 1);
    assert.equal(r.level, 8 - i);
  });
});

test('CASES has 4 complete case studies', () => {
  assert.equal(CASES.length, 4);
  for (const c of CASES) for (const k of ['problem', 'approach', 'result', 'title', 'metric']) assert.ok(c[k]?.trim(), k);
});

test('no banned content anywhere in the data', () => {
  const all = JSON.stringify(data);
  assert.doesNotMatch(all, /\(?\d{3}\)?[\s.-]\d{3}-\d{4}/, 'no phone numbers');
  assert.doesNotMatch(all, /open to|available for|hire me|PR #|CVE-/i);
});

test('all search entry points have non-empty queries', () => {
  for (const q of [...TAPE.map(t => t.query), ...BOOK.bids.map(b => b.query), ...BOOK.asks.map(b => b.query), ...SUGGESTIONS])
    assert.ok(typeof q === 'string' && q.trim());
  assert.ok(Object.keys(ALIASES).length > 0);
  assert.deepEqual(Object.keys(CONTACT).sort(), ['domain', 'linkedin', 'user']);
});

test('every case study has been reviewed by Joseph before launch', () => {
  for (const c of CASES) assert.equal(c.reviewed, true, c.title);
});

test('skills book: no Leadership level, one combined trading-protocols level, performance levels', async () => {
  const { skillDepth } = await import('../src/search.js');
  const names = BOOK.asks.map((a) => a.name);
  assert.ok(!names.includes('Leadership'));
  assert.ok(!names.some((n) => /^FIX \/ OUCH$|^ITCH/.test(n)), 'protocols should be one entry');
  const proto = BOOK.asks.find((a) => /protocol/i.test(a.name));
  assert.ok(proto, 'trading protocols entry');
  assert.equal(skillDepth(ROLES, proto.query, ALIASES), 1); // Nasdaq Client Svcs (FIX/OUCH/ITCH)
  const perf = BOOK.asks.find((a) => /performance/i.test(a.name));
  assert.ok(perf && skillDepth(ROLES, perf.query, ALIASES) >= 1);
  assert.equal(BOOK.asks.length, BOOK.bids.length);
});

test('skills book: latency folded into one performance tuning & optimization level', async () => {
  const { searchRoles } = await import('../src/search.js');
  const names = BOOK.asks.map((a) => a.name);
  assert.ok(names.includes('Performance tuning & optimization'));
  assert.ok(!names.some((n) => /latency|performance testing/i.test(n)));
  const perf = BOOK.asks.find((a) => a.name === 'Performance tuning & optimization');
  const sre = searchRoles(ROLES, perf.query, ALIASES).roles.find((r) => r.index === 0);
  const hits = sre.bullets.filter((b) => b.includes('<mark>'));
  assert.ok(hits.some((b) => /latency/i.test(b)) && hits.some((b) => /benchmark/i.test(b)));
});

test('SRE partner-connectivity bullet says connectivity, not ITCH market data', () => {
  const b = ROLES[0].bullets.find((x) => /market makers and partners/.test(x));
  assert.match(b, /connectivity/);
  assert.doesNotMatch(b, /ITCH|market data/);
});

test('no Sporttrade role mentions FIX (the exchange does not offer it)', () => {
  for (const r of ROLES.filter((r) => r.co === 'Sporttrade')) for (const b of r.bullets) assert.doesNotMatch(b, /\bFIX\b/, b);
});

test('Billtrust role includes the SFTP client-integration bullet', () => {
  const bt = ROLES.find((r) => r.co === 'Billtrust');
  assert.ok(bt.bullets.some((b) => /SFTP/.test(b) && /client IT teams/.test(b)));
});

test('Billtrust bullets use technical framing (pipeline, SQL tracing, SFTP ingestion)', () => {
  const b = ROLES.find((r) => r.co === 'Billtrust').bullets.join(' ');
  for (const w of ['ETL', 'XML', 'SQL', 'SFTP', 'ingestion']) assert.match(b, new RegExp(w), w);
});

test('roles use technical framing throughout', () => {
  const by = (co, t) => ROLES.find((r) => r.co === co && (!t || r.title.startsWith(t))).bullets.join(' ');
  assert.match(by('Sporttrade', 'Site'), /Designated Contract Market/);
  assert.match(by('Sporttrade', 'Site'), /on-call/);
  assert.match(by('Sporttrade', 'Lead'), /playbooks/);
  assert.match(by('Sporttrade', 'Trading'), /reliable messaging protocol/);
  assert.match(by('Nasdaq Fixed Income', 'Systems'), /UAT/);
  assert.match(by('Nasdaq Fixed Income', 'Senior'), /credit limit/);
  assert.match(by('SofterWare'), /MySQL/);
  assert.match(by('SofterWare'), /churn/);
});

test('skills book has an incident response level spanning three roles', async () => {
  const { skillDepth } = await import('../src/search.js');
  const ir = BOOK.asks.find((a) => a.name === 'Incident response');
  assert.ok(ir, 'incident response entry');
  assert.equal(skillDepth(ROLES, ir.query, ALIASES), 3);
});

test('SRE role is trimmed to ten bullets and every entry point still finds something', async () => {
  const { skillDepth } = await import('../src/search.js');
  assert.equal(ROLES[0].bullets.length, 10);
  for (const q of [...TAPE.map((t) => t.query), ...BOOK.bids.map((b) => b.query), ...BOOK.asks.map((b) => b.query), ...SUGGESTIONS])
    assert.ok(skillDepth(ROLES, q, ALIASES) >= 1, `no role matches "${q}"`);
});
