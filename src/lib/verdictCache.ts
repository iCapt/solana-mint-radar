import type { PoolEntry, Verdict } from './types';

/**
 * Single verdict source for auto-audit and manual click.
 *
 * Bug this fixes: CYBER auto-audited AVOID 50 (sellability $3.99 back)
 * while clicking it seconds later showed CAUTION 86 ($9.70 back). Both
 * paths ran buildVerdict independently; in a thin pool the Jupiter quote
 * moves between runs, and an RPC 403 in one run turned checks unknown in
 * that run only. Two verdicts for one pool on one screen is a bug even
 * when each run is internally honest.
 *
 * Now both paths share this cache keyed by pool+mint: a click reuses the
 * auto-audit verdict (and vice versa), in-flight builds are deduped, and
 * a verdict older than STALE_AFTER_MS is labeled stale in the UI instead
 * of silently presenting an old quote as current. After TTL_MS the next
 * request rebuilds; App syncs the fresh verdict back into the auto-audit
 * list so the two surfaces never diverge again.
 */

export const VERDICT_TTL_MS = 120_000;
export const VERDICT_STALE_AFTER_MS = 60_000;

export function verdictKey(entry: Pick<PoolEntry, 'poolAddress' | 'tokenAddress'>): string {
  return `${entry.poolAddress}:${entry.tokenAddress}`;
}

export interface VerdictResult {
  verdict: Verdict;
  /** True when this call actually ran the battery (counters count only these). */
  built: boolean;
  /** Age of the verdict at return time. */
  ageMs: number;
  stale: boolean;
}

interface CacheEntry {
  verdict: Verdict;
  builtAt: number;
}

export class VerdictCache {
  private cache = new Map<string, CacheEntry>();
  private inflight = new Map<string, Promise<Verdict>>();

  private ttlMs: number;
  private staleAfterMs: number;

  constructor(ttlMs: number = VERDICT_TTL_MS, staleAfterMs: number = VERDICT_STALE_AFTER_MS) {
    this.ttlMs = ttlMs;
    this.staleAfterMs = staleAfterMs;
  }

  async get(
    entry: PoolEntry,
    build: (e: PoolEntry) => Promise<Verdict>,
    opts: { force?: boolean; now?: number } = {},
  ): Promise<VerdictResult> {
    const key = verdictKey(entry);
    const now = opts.now ?? Date.now();
    const hit = this.cache.get(key);
    if (!opts.force && hit && now - hit.builtAt < this.ttlMs) {
      const ageMs = now - hit.builtAt;
      return { verdict: hit.verdict, built: false, ageMs, stale: ageMs >= this.staleAfterMs };
    }
    let pending = this.inflight.get(key);
    let built = false;
    if (!pending || opts.force) {
      built = true;
      pending = build(entry)
        .then((verdict) => {
          this.cache.set(key, { verdict, builtAt: Date.now() });
          return verdict;
        })
        .finally(() => {
          if (this.inflight.get(key) === pending) this.inflight.delete(key);
        });
      this.inflight.set(key, pending);
    }
    const verdict = await pending;
    const builtAt = this.cache.get(key)?.builtAt ?? Date.now();
    const ageMs = Math.max(0, Date.now() - builtAt);
    return { verdict, built, ageMs, stale: ageMs >= this.staleAfterMs };
  }

  /** Age/stale for display without triggering a build. */
  peek(entry: PoolEntry, now: number = Date.now()): { ageMs: number; stale: boolean } | null {
    const hit = this.cache.get(verdictKey(entry));
    if (!hit) return null;
    const ageMs = now - hit.builtAt;
    return { ageMs, stale: ageMs >= this.staleAfterMs };
  }
}

export function verdictAgeLabel(generatedAt: string, now: number = Date.now()): string {
  const ageMs = Math.max(0, now - new Date(generatedAt).getTime());
  const stale = ageMs >= VERDICT_STALE_AFTER_MS;
  const age = ageMs < 60_000
    ? `${Math.floor(ageMs / 1000)}s ago`
    : `${Math.floor(ageMs / 60_000)}m ago`;
  return stale
    ? `STALE verdict from ${age} — sellability quotes move in thin pools; re-audit before acting`
    : `Verdict from ${age} (shared auto-audit/manual source)`;
}
