import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFilter, poolFlags } from '../src/lib/filter.ts';

const NOW = Date.parse('2026-12-12T12:00:00Z');
const pool = (over: Record<string, unknown> = {}) => ({
  poolAddress: 'Pool1111111111111111111111111111111111111111',
  tokenAddress: 'Token111111111111111111111111111111111111111',
  name: 'AAA', symbol: 'AAA', dex: 'raydium',
  createdAt: new Date(NOW - 3_600_000).toISOString(),
  priceUsd: 0.01, fdvUsd: 100_000, marketCapUsd: null,
  liquidityUsd: 20_000, volume24hUsd: 5_000, priceChange24hPct: 1,
  buys24h: 50, sells24h: 40, source: 'geckoterminal-keyless',
  ...over,
});

test('presets split by liquidity band, null liquidity is dust', () => {
  const rows = [
    pool({ symbol: 'DEEP', liquidityUsd: 50_000 }),
    pool({ symbol: 'MID', liquidityUsd: 5_000 }),
    pool({ symbol: 'DUST', liquidityUsd: 100 }),
    pool({ symbol: 'NONE', liquidityUsd: null }),
  ];
  const syms = (preset: string) =>
    applyFilter(rows as never, { preset, query: '', sort: 'newest' } as never).map((r: any) => r.symbol).sort();
  assert.deepEqual(syms('tradeable'), ['DEEP']);
  assert.deepEqual(syms('watch'), ['MID']);
  assert.deepEqual(syms('dust'), ['DUST', 'NONE']);
  assert.equal(syms('all').length, 4);
});

test('query matches symbol/address/dex case-insensitively', () => {
  const rows = [pool({ symbol: 'AAA' }), pool({ symbol: 'BBB', dex: 'orca' })];
  const out = applyFilter(rows as never, { preset: 'all', query: 'ORCA', sort: 'newest' } as never);
  assert.deepEqual(out.map((r: any) => r.symbol), ['BBB']);
});

test('liquidity sort puts null last', () => {
  const rows = [pool({ symbol: 'N', liquidityUsd: null }), pool({ symbol: 'D', liquidityUsd: 9 })];
  const out = applyFilter(rows as never, { preset: 'all', query: '', sort: 'liquidity' } as never);
  assert.deepEqual(out.map((r: any) => r.symbol), ['D', 'N']);
});

test('flags: dust, fdv-stretched, sell-heavy, fresh', () => {
  const ids = (e: unknown) => poolFlags(e as never, NOW).map((f) => f.id);
  assert.ok(ids(pool({ liquidityUsd: 10 })).includes('dust-liquidity'));
  assert.ok(ids(pool({ liquidityUsd: null })).includes('no-liquidity-figure'));
  assert.ok(ids(pool({ liquidityUsd: 2_000, fdvUsd: 200_000 })).includes('fdv-stretched'));
  assert.ok(ids(pool({ buys24h: 10, sells24h: 100 })).includes('sell-heavy'));
  assert.ok(ids(pool({ buys24h: 0, sells24h: 0 })).includes('no-trades'));
  assert.ok(ids(pool({ createdAt: new Date(NOW - 60_000).toISOString() })).includes('fresh'));
  assert.deepEqual(ids(pool()), []);
});
