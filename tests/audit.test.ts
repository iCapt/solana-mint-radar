import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  boardTriage, estimateExit, selectAgentCandidates,
} from '../src/lib/audit.ts';
import { parseSellabilityQuote } from '../src/lib/sellability.ts';
import { scoreChecks } from '../src/lib/verdict.ts';

const NOW = Date.parse('2026-12-12T12:00:00Z');
const pool = (over: Record<string, unknown> = {}) => ({
  poolAddress: 'Pool1111111111111111111111111111111111111111',
  tokenAddress: 'Token111111111111111111111111111111111111111',
  name: 'AAA', symbol: 'AAA', dex: 'raydium',
  createdAt: new Date(NOW - 3_600_000).toISOString(),
  priceUsd: 0.01, fdvUsd: 100_000, marketCapUsd: null,
  liquidityUsd: 50_000, volume24hUsd: 5_000, priceChange24hPct: 1,
  buys24h: 50, sells24h: 40, source: 'geckoterminal-keyless',
  ...over,
});
const check = (id: string, status: string) => ({
  id, label: id, status, detail: `${id} ${status}`, evidence: 'test',
});
const ALL = ['mint-authority', 'freeze-authority', 'metadata-mutability',
  'token2022-extensions', 'holder-concentration', 'liquidity-depth', 'pool-age', 'exit-cost', 'lp-lock', 'sellability'];
const sellPass = {
  status: 'pass', targetUsd: 10, quotedProceedsUsd: 9.9, haircutPct: 1,
  priceImpactPct: 0.5, routeHops: 1, detail: 'route quoted', evidence: 'test',
};

test('exit estimator: deep pool cheap, dust has no practical exit', () => {
  const deep = estimateExit(pool({ liquidityUsd: 50_000 }) as never);
  assert.equal(deep.hasExitRoute, true);
  assert.ok(deep.rows[1].costPct < 1); // $100 into $25k quote side
  const dust = estimateExit(pool({ liquidityUsd: 100 }) as never);
  assert.equal(dust.hasExitRoute, false);
  assert.ok(dust.rows[1].costPct > 25);
  assert.deepEqual(estimateExit(pool({ liquidityUsd: null }) as never).rows, []);
});

test('board triage never says GO and dust is AVOID', () => {
  assert.equal(boardTriage(pool() as never, NOW).label, 'AUDIT FIRST');
  assert.equal(boardTriage(pool({ liquidityUsd: 100 }) as never, NOW).label, 'AVOID');
  assert.equal(boardTriage(pool({ liquidityUsd: 5_000 }) as never, NOW).label, 'CAUTION');
});

test('agent candidates: tradeable only, deduped by mint, capped', () => {
  const rows = [
    pool({ symbol: 'A', tokenAddress: 'MintA', liquidityUsd: 90_000 }),
    pool({ symbol: 'A2', tokenAddress: 'MintA', liquidityUsd: 80_000 }),
    pool({ symbol: 'B', tokenAddress: 'MintB', liquidityUsd: 70_000 }),
    pool({ symbol: 'C', tokenAddress: 'MintC', liquidityUsd: 60_000 }),
    pool({ symbol: 'D', tokenAddress: 'MintD', liquidityUsd: 50_000 }),
    pool({ symbol: 'DUST', tokenAddress: 'MintE', liquidityUsd: 100 }),
  ];
  assert.deepEqual(
    selectAgentCandidates(rows as never, 3).map((r: any) => r.symbol),
    ['A', 'B', 'C'],
  );
});

test('GO requires all checks, no kills, passing sellability', () => {
  const v = scoreChecks(ALL.map((id) => check(id, 'pass')), pool() as never, sellPass as never);
  assert.equal(v.score, 100);
  assert.equal(v.decision, 'GO');
  assert.ok(v.killCriteria.every((k) => k.status === 'clear'));
});

test('fresh pool cannot GO even when every structural check passes', () => {
  const checks = ALL.map((id) => check(id, id === 'pool-age' ? 'warn' : 'pass'));
  const v = scoreChecks(checks, pool() as never, sellPass as never);
  assert.equal(v.decision, 'CAUTION');
});

test('unknown sellability blocks GO even at score 100 over verified checks', () => {
  const checks = ALL.map((id) => check(id, id === 'sellability' ? 'unknown' : 'pass'));
  const v = scoreChecks(checks, pool() as never, { ...sellPass, status: 'unknown' } as never);
  assert.equal(v.decision, 'CAUTION');
  assert.match(v.dominantReason, /sellability/i);
});

test('failed sellability or dust exit is AVOID with dominant kill reason', () => {
  const sellFail = { ...sellPass, status: 'fail', detail: 'no route' };
  const v = scoreChecks(
    ALL.map((id) => check(id, id === 'sellability' ? 'fail' : 'pass')),
    pool() as never, sellFail as never,
  );
  assert.equal(v.decision, 'AVOID');
  assert.match(v.dominantReason, /Sellability quote fails/);

  const dust = scoreChecks(ALL.map((id) => check(id, 'pass')),
    pool({ liquidityUsd: 100 }) as never, sellPass as never);
  assert.equal(dust.decision, 'AVOID');
  assert.ok(dust.killCriteria.some((k) => k.id === 'kill-no-exit' && k.status === 'triggered'));
});

test('two kill criteria force AVOID', () => {
  const checks = ALL.map((id) => check(id,
    id === 'mint-authority' || id === 'freeze-authority' ? 'fail' : 'pass'));
  // freeze check status in production is warn when active; fail also triggers.
  const v = scoreChecks(checks, pool() as never, sellPass as never);
  assert.equal(v.decision, 'AVOID');
});

test('sellability parser validates amount and bands haircut', () => {
  const good = parseSellabilityQuote(
    { inAmount: '1000', outAmount: '9900000', priceImpactPct: '0.5', routePlan: [{}] },
    '1000',
  );
  assert.equal(good.status, 'pass');
  assert.equal(good.quotedProceedsUsd, 9.9);
  const bad = parseSellabilityQuote(
    { inAmount: '999', outAmount: '9900000', priceImpactPct: '0.5', routePlan: [{}] },
    '1000',
  );
  assert.equal(bad.status, 'unknown');
  const steep = parseSellabilityQuote(
    { inAmount: '1000', outAmount: '5000000', priceImpactPct: '20', routePlan: [{}] },
    '1000',
  );
  assert.equal(steep.status, 'fail');
});
