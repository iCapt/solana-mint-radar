import type { DataSource, PoolEntry, TokenInfo } from './types';
import { DEMO_POOLS } from './mock.ts';

/**
 * CoinGecko data layer + ingest hardening.
 *
 * Two routes, same response shape (CoinGecko's onchain API mirrors the
 * GeckoTerminal API):
 *  - With VITE_COINGECKO_API_KEY set: CoinGecko Pro API
 *    (https://pro-api.coingecko.com/api/v3/onchain/...), header x-cg-pro-api-key.
 *  - Without a key: keyless GeckoTerminal API
 *    (https://api.geckoterminal.com/api/v2/...), CoinGecko's onchain product,
 *    so judges can run the demo with zero setup.
 *
 * Ingest rules (Saturday hardening):
 *  - 3 pages per board, fetched sequentially to respect rate limits,
 *    deduped by pool address (pages overlap as new pools land).
 *  - Per-request timeout + bounded retry with backoff on 429/5xx only.
 *    A page that still fails is skipped, not fatal, if earlier pages landed.
 *  - Entries are validated before they reach the UI: base58-looking pool
 *    and token addresses, parseable creation time not in the future,
 *    non-negative money figures. Invalid rows are dropped, never repaired
 *    with invented values.
 * If every page fails (offline, rate limit), clearly-labeled demo data is
 * returned so the UI never renders blank.
 */

// SECURITY: any VITE_* value is embedded in the production bundle and readable
// by every visitor. The Analyst key is therefore used in local dev only;
// production builds always use the keyless GeckoTerminal route.
const API_KEY = import.meta.env?.DEV
  ? (import.meta.env?.VITE_COINGECKO_API_KEY as string | undefined)?.trim()
  : undefined;
const PAGES_PER_BOARD = 3;
const TIMEOUT_MS = 12_000;
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function activeSource(): DataSource {
  return API_KEY ? 'coingecko-pro' : 'geckoterminal-keyless';
}

function baseUrl(): string {
  return API_KEY
    ? 'https://pro-api.coingecko.com/api/v3/onchain'
    : 'https://api.geckoterminal.com/api/v2';
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson(path: string): Promise<unknown> {
  let lastError: Error = new Error('fetch failed');
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await sleep(600 * attempt);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const headers: Record<string, string> = { accept: 'application/json' };
      if (API_KEY) headers['x-cg-pro-api-key'] = API_KEY;
      const res = await fetch(`${baseUrl()}${path}`, { headers, signal: ctrl.signal });
      if (res.ok) return await res.json();
      lastError = new Error(`CoinGecko ${res.status} on ${path}`);
      if (res.status !== 429 && res.status < 500) break; // not retryable
    } catch (e) {
      lastError = e instanceof Error ? e : new Error('fetch failed');
      if (lastError.name === 'AbortError') break; // timeout: retrying triples the wait
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

/** Non-negative finite number, else null (never invent a figure). */
function num(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Signed percentage: may legitimately be negative. */
function pct(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

interface RawPool {
  attributes?: Record<string, any>;
  relationships?: Record<string, any>;
}

export function parsePools(json: unknown, source: DataSource): PoolEntry[] {
  const raw = (json as { data?: unknown })?.data;
  const data: RawPool[] = Array.isArray(raw) ? raw : [];
  const now = Date.now();
  const out: PoolEntry[] = [];
  for (const p of data) {
    const a = p.attributes ?? {};
    const rel = p.relationships ?? {};
    const baseId: string = typeof rel.base_token?.data?.id === 'string' ? rel.base_token.data.id : '';
    const tokenAddress = baseId.replace(/^solana_/, '');
    const poolAddress: string = typeof a.address === 'string' ? a.address : '';
    if (!BASE58.test(poolAddress) || !BASE58.test(tokenAddress)) continue;
    const created = new Date(a.pool_created_at ?? '');
    if (Number.isNaN(created.getTime()) || created.getTime() > now + 5 * 60_000) continue;
    const rawName: string = typeof a.name === 'string' ? a.name : 'Unknown / SOL';
    const symbol = (rawName.split('/')[0]?.trim() || 'UNKNOWN').slice(0, 24);
    out.push({
      poolAddress,
      tokenAddress,
      name: symbol,
      symbol,
      dex: typeof rel.dex?.data?.id === 'string' ? rel.dex.data.id : 'unknown',
      createdAt: created.toISOString(),
      priceUsd: num(a.base_token_price_usd),
      fdvUsd: num(a.fdv_usd),
      marketCapUsd: num(a.market_cap_usd),
      liquidityUsd: num(a.reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      priceChange24hPct: pct(a.price_change_percentage?.h24),
      buys24h: num(a.transactions?.h24?.buys),
      sells24h: num(a.transactions?.h24?.sells),
      source,
    });
  }
  return out;
}

export interface BoardResult {
  entries: PoolEntry[];
  source: DataSource;
  error: string | null;
  /** Pages that returned usable rows (ingest transparency for the UI). */
  pagesLoaded: number;
}

async function fetchBoard(kind: 'new_pools' | 'trending_pools'): Promise<BoardResult> {
  const source = activeSource();
  const byPool = new Map<string, PoolEntry>();
  let pagesLoaded = 0;
  let lastError: string | null = null;
  for (let page = 1; page <= PAGES_PER_BOARD; page++) {
    try {
      const json = await getJson(`/networks/solana/${kind}?page=${page}`);
      const entries = parsePools(json, source);
      if (entries.length === 0) break;
      pagesLoaded++;
      for (const e of entries) if (!byPool.has(e.poolAddress)) byPool.set(e.poolAddress, e);
    } catch (e) {
      lastError = e instanceof Error ? e.message : 'fetch failed';
      break; // stop paging: hammering a failing/rate-limited API helps no one
    }
  }
  if (byPool.size === 0) {
    return { entries: DEMO_POOLS, source: 'demo', error: lastError ?? 'empty pool list', pagesLoaded: 0 };
  }
  return { entries: [...byPool.values()], source, error: lastError, pagesLoaded };
}

export function fetchNewPools(): Promise<BoardResult> {
  return fetchBoard('new_pools');
}

export function fetchTrendingPools(): Promise<BoardResult> {
  return fetchBoard('trending_pools');
}

const COIN_ID = /^[a-z0-9][a-z0-9-]{0,80}$/;

function cleanStr(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t === '' ? null : t.slice(0, max);
}

/**
 * Parse a CoinGecko onchain token-info response. Pure and exported for
 * tests. Returns null when the payload is not a token object for the
 * requested address — a mismatched or malformed response is treated as
 * "unavailable", never partially trusted. Attacker-controlled strings
 * (name/symbol) are length-capped; the image URL must be https and the
 * CoinGecko slug must look like a slug before either reaches the UI.
 */
export function parseTokenInfo(json: unknown, tokenAddress: string, source: DataSource): TokenInfo | null {
  const data = (json as { data?: { attributes?: Record<string, any>; relationships?: Record<string, any> } })?.data;
  const a = data?.attributes;
  if (!a || typeof a !== 'object') return null;
  if (typeof a.address === 'string' && a.address !== tokenAddress) return null;
  const decimals =
    typeof a.decimals === 'number' && Number.isInteger(a.decimals) && a.decimals >= 0 && a.decimals <= 18
      ? a.decimals
      : null;
  const coinId = cleanStr(a.coingecko_coin_id, 81);
  const image = cleanStr(a.image_url, 300);
  const topPools = data?.relationships?.top_pools?.data;
  return {
    address: tokenAddress,
    name: cleanStr(a.name, 64),
    symbol: cleanStr(a.symbol, 24),
    decimals,
    priceUsd: num(a.price_usd),
    fdvUsd: num(a.fdv_usd),
    marketCapUsd: num(a.market_cap_usd),
    totalReserveUsd: num(a.total_reserve_in_usd),
    volume24hUsd: num(a.volume_usd?.h24),
    normalizedTotalSupply: num(a.normalized_total_supply),
    coingeckoCoinId: coinId !== null && COIN_ID.test(coinId) ? coinId : null,
    imageUrl: image !== null && image.startsWith('https://') ? image : null,
    topPoolCount: Array.isArray(topPools) ? topPools.length : 0,
    source,
  };
}

/**
 * Token info for the detail view. Same keyless-safe routing as the board:
 * production always hits the keyless GeckoTerminal endpoint, the Analyst
 * key only exists in local dev. Failure returns null (the UI labels it
 * unavailable; the on-chain verdict does not depend on this call).
 */
export async function fetchTokenInfo(tokenAddress: string): Promise<TokenInfo | null> {
  if (!BASE58.test(tokenAddress)) return null;
  try {
    const json = await getJson(`/networks/solana/tokens/${tokenAddress}`);
    return parseTokenInfo(json, tokenAddress, activeSource());
  } catch {
    return null;
  }
}
