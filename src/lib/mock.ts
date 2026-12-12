import type { PoolEntry } from './types';

/**
 * Demo fallback, shown ONLY when the live CoinGecko/GeckoTerminal fetch
 * fails, and always labeled "DEMO DATA" in the UI. Addresses are the
 * well-known wrapped SOL mint so RPC checks still exercise real code.
 */
const now = Date.now();
const iso = (minsAgo: number) => new Date(now - minsAgo * 60_000).toISOString();

export const DEMO_POOLS: PoolEntry[] = [
  {
    poolAddress: 'demo-pool-1',
    tokenAddress: 'So11111111111111111111111111111111111111112',
    name: 'DEMO', symbol: 'DEMO', dex: 'demo-dex', createdAt: iso(42),
    priceUsd: 0.0012, fdvUsd: 1_200_000, marketCapUsd: 900_000, liquidityUsd: 48_000,
    volume24hUsd: 12_400, priceChange24hPct: 8.4, buys24h: 120, sells24h: 84,
    source: 'demo',
  },
  {
    poolAddress: 'demo-pool-2',
    tokenAddress: 'So11111111111111111111111111111111111111112',
    name: 'SAMPLE', symbol: 'SAMPLE', dex: 'demo-dex', createdAt: iso(6),
    priceUsd: 0.00003, fdvUsd: 30_000, marketCapUsd: null, liquidityUsd: 900,
    volume24hUsd: 210, priceChange24hPct: -41.2, buys24h: 18, sells24h: 25,
    source: 'demo',
  },
];
