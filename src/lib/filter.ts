import type { PoolEntry } from './types';

/**
 * Board filtering + risk flags. Pure functions over ingested pool data —
 * every flag is a named, checkable condition on numbers already shown in
 * the table. Nothing here claims a pool is a "free mint": that cannot be
 * proven from pool data alone, so the presets only separate tradeable
 * depth from dust.
 */

export type Preset = 'all' | 'tradeable' | 'watch' | 'dust';
export type SortKey = 'newest' | 'liquidity' | 'volume' | 'fdv';

export interface BoardFilter {
  preset: Preset;
  query: string;
  sort: SortKey;
}

export const PRESET_LABEL: Record<Preset, string> = {
  all: 'All pools',
  tradeable: 'Tradeable depth (liq ≥ $10k)',
  watch: 'Watch ($1k–$10k)',
  dust: 'Dust (< $1k)',
};

function inPreset(e: PoolEntry, preset: Preset): boolean {
  const liq = e.liquidityUsd;
  switch (preset) {
    case 'all': return true;
    case 'tradeable': return liq !== null && liq >= 10_000;
    case 'watch': return liq !== null && liq >= 1_000 && liq < 10_000;
    case 'dust': return liq === null || liq < 1_000;
  }
}

export function applyFilter(entries: PoolEntry[], f: BoardFilter): PoolEntry[] {
  const q = f.query.trim().toLowerCase();
  const out = entries.filter((e) => {
    if (!inPreset(e, f.preset)) return false;
    if (!q) return true;
    return (
      e.symbol.toLowerCase().includes(q) ||
      e.tokenAddress.toLowerCase().includes(q) ||
      e.poolAddress.toLowerCase().includes(q) ||
      e.dex.toLowerCase().includes(q)
    );
  });
  const by: Record<SortKey, (a: PoolEntry, b: PoolEntry) => number> = {
    newest: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    liquidity: (a, b) => (b.liquidityUsd ?? -1) - (a.liquidityUsd ?? -1),
    volume: (a, b) => (b.volume24hUsd ?? -1) - (a.volume24hUsd ?? -1),
    fdv: (a, b) => (b.fdvUsd ?? -1) - (a.fdvUsd ?? -1),
  };
  return out.sort(by[f.sort]);
}

export interface PoolFlag {
  id: string;
  label: string;
  severity: 'warn' | 'fail';
}

/** Deterministic red-flag labels from board numbers only. */
export function poolFlags(e: PoolEntry, now = Date.now()): PoolFlag[] {
  const flags: PoolFlag[] = [];
  const liq = e.liquidityUsd;
  if (liq === null) {
    flags.push({ id: 'no-liquidity-figure', label: 'no liquidity figure', severity: 'warn' });
    flags.push({ id: 'no-exit-route', label: 'no exit route proven', severity: 'fail' });
  } else if (liq < 1_000) {
    flags.push({ id: 'dust-liquidity', label: 'dust liquidity', severity: 'fail' });
    flags.push({ id: 'no-exit-route', label: 'no exit route', severity: 'fail' });
  }
  else if (liq < 10_000) flags.push({ id: 'thin-liquidity', label: 'thin liquidity', severity: 'warn' });

  if (liq !== null && liq > 0 && e.fdvUsd !== null && e.fdvUsd / liq > 50) {
    flags.push({ id: 'fdv-stretched', label: `FDV ${(e.fdvUsd / liq).toFixed(0)}× liquidity`, severity: 'warn' });
  }
  const buys = e.buys24h ?? 0;
  const sells = e.sells24h ?? 0;
  if (buys + sells === 0) flags.push({ id: 'no-trades', label: 'no trades 24h', severity: 'warn' });
  else if (sells > buys * 2 && sells >= 20) flags.push({ id: 'sell-heavy', label: 'sell-heavy', severity: 'warn' });

  const ageMin = (now - new Date(e.createdAt).getTime()) / 60_000;
  if (ageMin >= 0 && ageMin < 10) flags.push({ id: 'fresh', label: 'under 10 min old', severity: 'warn' });
  return flags;
}
