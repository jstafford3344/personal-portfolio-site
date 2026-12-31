import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES } from '../src/data.js';
import { makeScale, stepPath, monthLabel } from '../src/scale.js';

test('makeScale maps linearly', () => {
  assert.equal(makeScale(0, 10, 0, 100)(5), 50);
  assert.equal(makeScale(2012, 2027, 30, 690)(2012), 30);
});

test('stepPath for 8 roles is M then 15 H/V segments', () => {
  const asc = [...ROLES].reverse().map((r) => ({ ...r, end: r.end ?? 2027 }));
  const d = stepPath(asc, (v) => v, (l) => l);
  assert.match(d, /^M/);
  const segs = d.match(/[HV]/g);
  assert.equal(segs.length, 15);
  assert.equal(segs.join(''), 'HV'.repeat(7) + 'H');
});

test('monthLabel floors the fractional month', () => {
  assert.equal(monthLabel(2012), 'JAN 2012');
  assert.equal(monthLabel(2023.83), 'OCT 2023');
});
