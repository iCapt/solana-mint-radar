import type { DataSource, PoolEntry } from './types';
import { DEMO_POOLS } from './mock';

/**
 * CoinGecko data layer.
 *
 * Two routes, same response shape (CoinGecko's onchain API mirrors the
 * GeckoTerminal API):
 *  - With VITE_COINGECKO_API_KEY set: CoinGecko Pro API
 *    (https://pro-api.coingecko.com/api/v3/onchain/...), header x-cg-pro-api-key.
 *  - Without a key: keyless GeckoTerminal API
 *    (https://api.geckoterminal.com/api/v2/...), CoinGecko's onchain product,
 *    so judges can run the demo with zero setup.
 * If both fail (offline, rate limit), clearly-labeled demo data is returned
 * so the UI never renders blank.
 */

const API_KEY = (import.meta.env.VITE_COINGECKO_API_KEY as string | undefined)?.trim();

export function activeSource(): DataSource {
  return API_KEY ? 'coingecko-pro' : 'geckoterminal-keyless';
}

function baseUrl(): string {
  return API_KEY
    ? 'https://pro-api.coingecko.com/api/v3/onchain'
    : 'https://api.geckoterminal.com/api/v2';
}

async function getJson(path: string): Promise<unknown> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (API_KEY) headers['x-cg-pro-api-key'] = API_KEY;
  const res = await fetch(`${baseUrl()}${path}`, { headers });
  if (!res.ok) throw new Error(`CoinGecko ${res.status} on ${path}`);
  return res.json();
}

function num(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : null;
}

interface RawPool {
  attributes?: Record<string, any>;
  relationships?: Record<string, any>;
}

function parsePools(json: unknown, source: DataSource): PoolEntry[] {
  const data = (json as { data?: RawPool[] })?.data ?? [];
  return data.map((p) => {
    const a = p.attributes ?? {};
    const rel = p.relationships ?? {};
    const baseId: string = rel.base_token?.data?.id ?? '';
    const tokenAddress = baseId.replace(/^solana_/, '');
    const rawName: string = a.name ?? 'Unknown / SOL';
    const symbol = rawName.split('/')[0]?.trim() || 'UNKNOWN';
    return {
      poolAddress: a.address ?? '',
      tokenAddress,
      name: symbol,
      symbol,
      dex: rel.dex?.data?.id ?? 'unknown',
      createdAt: a.pool_created_at ?? new Date().toISOString(),
      priceUsd: num(a.base_token_price_usd),
      fdvUsd: num(a.fdv_usd),
      liquidityUsd: num(a.reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      priceChange24hPct: num(a.price_change_percentage?.h24),
      buys24h: num(a.transactions?.h24?.buys),
      sells24h: num(a.transactions?.h24?.sells),
      source,
    } satisfies PoolEntry;
  }).filter((e) => e.poolAddress && e.tokenAddress);
}

export interface BoardResult {
  entries: PoolEntry[];
  source: DataSource;
  error: string | null;
}

export async function fetchNewPools(page = 1): Promise<BoardResult> {
  const source = activeSource();
  try {
    const json = await getJson(`/networks/solana/new_pools?page=${page}`);
    const entries = parsePools(json, source);
    if (entries.length === 0) throw new Error('empty pool list');
    return { entries, source, error: null };
  } catch (e) {
    return {
      entries: DEMO_POOLS,
      source: 'demo',
      error: e instanceof Error ? e.message : 'fetch failed',
    };
  }
}

export async function fetchTrendingPools(page = 1): Promise<BoardResult> {
  const source = activeSource();
  try {
    const json = await getJson(`/networks/solana/trending_pools?page=${page}`);
    const entries = parsePools(json, source);
    if (entries.length === 0) throw new Error('empty pool list');
    return { entries, source, error: null };
  } catch (e) {
    return {
      entries: DEMO_POOLS,
      source: 'demo',
      error: e instanceof Error ? e.message : 'fetch failed',
    };
  }
}

/** Token info (name, symbol, supply, holders count when available). */
export async function fetchTokenInfo(tokenAddress: string): Promise<Record<string, any> | null> {
  try {
    const json = (await getJson(`/networks/solana/tokens/${tokenAddress}`)) as {
      data?: { attributes?: Record<string, any> };
    };
    return json.data?.attributes ?? null;
  } catch {
    return null;
  }
}
