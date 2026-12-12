import { test } from 'node:test';
import assert from 'node:assert/strict';
import { concentrationPct, evaluateTokenProgram, parseLpLock, TOKEN_2022_PROGRAM, TOKEN_PROGRAM } from '../src/lib/solana.ts';

test('classic SPL mint passes token program check', () => {
  assert.equal(evaluateTokenProgram(TOKEN_PROGRAM, undefined).status, 'pass');
});
test('permanent delegate is dangerous fail', () => {
  const c = evaluateTokenProgram(TOKEN_2022_PROGRAM, [{ extension: 'permanentDelegate', state: { delegate: 'abc' } }]);
  assert.equal(c.status, 'fail');
});
test('transfer fee authority at 0 bps warns, active fee warns', () => {
  const c = evaluateTokenProgram(TOKEN_2022_PROGRAM, [{ extension: 'transferFeeConfig', state: { transferFeeConfigAuthority: 'x', newerTransferFee: { transferFeeBasisPoints: 0 }, olderTransferFee: { transferFeeBasisPoints: 0 } } }]);
  assert.equal(c.status, 'warn');
});
test('unknown owner is unknown, never pass', () => {
  assert.equal(evaluateTokenProgram('SomeOtherProgram111111111111111111111111', []).status, 'unknown');
});
test('lp lock bands', () => {
  assert.equal(parseLpLock({ lpLockedPct: 90 }).status, 'pass');
  assert.equal(parseLpLock({ lpLockedPct: 38 }).status, 'warn');
  assert.equal(parseLpLock({ lpLockedPct: 0 }).status, 'fail');
  assert.equal(parseLpLock({}).status, 'unknown');
  assert.equal(parseLpLock({ lpLockedPct: 150 }).status, 'unknown');
});
test('concentration clamps at 100', () => {
  assert.equal(concentrationPct([60, 60], 100), 100);
  assert.equal(concentrationPct([10, 5], 100), 15);
});

import { parseHolderFallback } from '../src/lib/solana.ts';
test('holder fallback sums rugcheck pct, null when unusable', () => {
  const c = parseHolderFallback({ topHolders: [{ pct: 40 }, { pct: 30 }, { pct: 'x' }] });
  assert.equal(c?.status, 'fail');
  assert.match(c?.detail ?? '', /70\.0%/);
  assert.equal(parseHolderFallback({ topHolders: null }), null);
  assert.equal(parseHolderFallback({}), null);
});
