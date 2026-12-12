import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VerdictCache, verdictAgeLabel, verdictKey } from '../src/lib/verdictCache.ts';
import { isRetryableRpcStatus, orderEndpoints, rpcEndpoints } from '../src/lib/solana.ts';
import type { PoolEntry, Verdict } from '../src/lib/types.ts';

const entry = { poolAddress: 'Pool111', tokenAddress: 'Mint111' } as PoolEntry;
const fakeVerdict = (score: number): Verdict => ({
  level: 'caution', decision: score >= 80 ? 'CAUTION' : 'AVOID', dominantReason: 'x',
  killCriteria: [], exitEstimate: null, sellability: null, score,
  headline: 'x', reasons: [], checks: [], generatedAt: new Date().toISOString(),
});

test('auto-audit and click share one verdict source (CYBER regression)', async () => {
  const cache = new VerdictCache(120_000, 60_000);
  let builds = 0;
  const build = async () => { builds++; return fakeVerdict(builds === 1 ? 50 : 86); };
  const auto = await cache.get(entry, build);
  const click = await cache.get(entry, build);
  assert.equal(builds, 1);
  assert.equal(click.verdict, auto.verdict);
  assert.equal(click.built, false);
});

test('in-flight builds dedupe and force rebuilds', async () => {
  const cache = new VerdictCache();
  let builds = 0;
  const build = async () => { builds++; await new Promise((r) => setTimeout(r, 10)); return fakeVerdict(builds); };
  const [a, b] = await Promise.all([cache.get(entry, build), cache.get(entry, build)]);
  assert.equal(builds, 1);
  assert.equal(a.verdict, b.verdict);
  const forced = await cache.get(entry, build, { force: true });
  assert.equal(builds, 2);
  assert.equal(forced.built, true);
});

test('stale label after 60s, rebuild after TTL', async () => {
  const cache = new VerdictCache(120_000, 60_000);
  let builds = 0;
  const build = async () => fakeVerdict(++builds);
  const t0 = Date.now();
  await cache.get(entry, build, { now: t0 });
  const staleHit = await cache.get(entry, build, { now: t0 + 61_000 });
  assert.equal(staleHit.stale, true);
  assert.equal(staleHit.built, false);
  const rebuilt = await cache.get(entry, build, { now: t0 + 121_000 });
  assert.equal(rebuilt.built, true);
  assert.match(verdictAgeLabel(new Date(t0).toISOString(), t0 + 61_000), /STALE/);
  assert.equal(verdictKey(entry), 'Pool111:Mint111');
});

test('rpc failover: 403/429/5xx retryable, custom endpoint first, last-good first', () => {
  assert.equal(isRetryableRpcStatus(403), true);
  assert.equal(isRetryableRpcStatus(429), true);
  assert.equal(isRetryableRpcStatus(503), true);
  assert.equal(isRetryableRpcStatus(400), false);
  const eps = rpcEndpoints('https://custom.example');
  assert.equal(eps[0], 'https://custom.example');
  assert.ok(eps.includes('https://solana-rpc.publicnode.com'));
  assert.equal(orderEndpoints(eps, eps[2])[0], eps[2]);
  assert.deepEqual(orderEndpoints(eps, 'https://nope.example'), eps);
});
