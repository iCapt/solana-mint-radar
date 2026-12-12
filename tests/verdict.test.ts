import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreChecks } from '../src/lib/verdict.ts';

const check = (id: string, status: string) => ({
  id, label: id, status, detail: `${id} ${status}`, evidence: 'test',
});
const ALL = ['mint-authority', 'freeze-authority', 'metadata-mutability',
  'token2022-extensions', 'holder-concentration', 'liquidity-depth', 'pool-age', 'exit-cost', 'lp-lock', 'sellability'];

test('all pass scores 100 looks-clean', () => {
  const v = scoreChecks(ALL.map((id) => check(id, 'pass')));
  assert.equal(v.score, 100);
  assert.equal(v.level, 'looks-clean');
});

test('all unknown is unverified, never clean', () => {
  const v = scoreChecks(ALL.map((id) => check(id, 'unknown')));
  assert.equal(v.score, 0);
  assert.equal(v.level, 'unverified');
  assert.equal(v.reasons.length, ALL.length);
});

test('coverage guard: one minor pass cannot read looks-clean', () => {
  // pool-age (weight 10) passes, everything heavy unknown.
  const v = scoreChecks(ALL.map((id) => check(id, id === 'pool-age' ? 'pass' : 'unknown')));
  assert.equal(v.score, 100); // score is over verified weight only…
  assert.equal(v.level, 'caution'); // …but level is capped by coverage
});

test('heavy fails score high-risk', () => {
  const v = scoreChecks(ALL.map((id) =>
    check(id, id === 'pool-age' ? 'pass' : 'fail')));
  assert.equal(v.level, 'high-risk');
  assert.ok(v.score < 50);
});

test('warn earns half weight', () => {
  const v = scoreChecks([check('mint-authority', 'warn'), check('liquidity-depth', 'pass')]);
  // (15/2 + 5) / 20 = 62.5 -> 63
  assert.equal(v.score, 63);
});
