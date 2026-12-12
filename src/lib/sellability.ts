import type { PoolEntry, SafetyCheck, SellabilityQuote } from './types';

/**
 * Sellability proof, read-only, two directions (BoltBook gate logic).
 *
 * 1. Quote buying with $10 USDC -> token amount Jupiter would give.
 * 2. Quote selling exactly that token amount back -> USDC proceeds.
 * Round-trip haircut is therefore independent of the board's reported
 * token price, which can be stale or manipulated. Quote only: no swap
 * transaction is requested, built, signed, or sent, and no wallet is
 * involved. A returned route proves a route existed at quote time; it
 * does not guarantee a future transaction lands.
 */

const JUPITER_QUOTE_URL = 'https://lite-api.jup.ag/swap/v1/quote';
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const USDC_DECIMALS = 6;
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const EVIDENCE = 'Jupiter lite-api GET /swap/v1/quote ×2 ($10 USDC → token → USDC round trip, quote only, no transaction)';
export const SELLABILITY_TARGET_USD = 10;

function unknown(detail: string): SellabilityQuote {
  return {
    status: 'unknown', targetUsd: SELLABILITY_TARGET_USD,
    quotedProceedsUsd: null, haircutPct: null, priceImpactPct: null,
    routeHops: null, detail, evidence: EVIDENCE,
  };
}

function integerString(v: unknown): string | null {
  return typeof v === 'string' && /^(0|[1-9]\d*)$/.test(v) ? v : null;
}

/**
 * Parse + validate a Jupiter quote. Pure and exported for tests.
 * A mismatched input amount or malformed output is unknown, never trusted.
 */
export function parseSellabilityQuote(
  json: unknown, expectedInAmount: string, targetUsd = SELLABILITY_TARGET_USD,
): SellabilityQuote {
  const q = json as Record<string, unknown> | null;
  if (!q || typeof q !== 'object') return unknown('Jupiter returned a malformed quote.');
  const inAmount = integerString(q.inAmount);
  const outAmount = integerString(q.outAmount);
  if (inAmount !== expectedInAmount || outAmount === null || BigInt(outAmount) <= 0n) {
    return unknown('Jupiter quote did not match the requested sell amount.');
  }
  const impactRaw = typeof q.priceImpactPct === 'string' || typeof q.priceImpactPct === 'number'
    ? Number(q.priceImpactPct)
    : NaN;
  const priceImpactPct = Number.isFinite(impactRaw) && impactRaw >= 0 ? impactRaw : null;
  const quotedProceedsUsd = Number(outAmount) / 10 ** USDC_DECIMALS;
  if (!Number.isFinite(quotedProceedsUsd) || quotedProceedsUsd <= 0) {
    return unknown('Jupiter quote proceeds could not be read safely.');
  }
  const haircutPct = Math.max(0, (1 - quotedProceedsUsd / targetUsd) * 100);
  const routeHops = Array.isArray(q.routePlan) ? q.routePlan.length : null;
  const status = haircutPct <= 5 && (priceImpactPct === null || priceImpactPct <= 2)
    ? 'pass'
    : haircutPct <= 15 && (priceImpactPct === null || priceImpactPct <= 10)
      ? 'warn'
      : 'fail';
  return {
    status, targetUsd, quotedProceedsUsd, haircutPct, priceImpactPct, routeHops,
    detail:
      `Round-trip quote $${targetUsd.toFixed(0)} USDC → token → USDC returned $${quotedProceedsUsd.toFixed(2)} ` +
      `(${haircutPct.toFixed(1)}% haircut${priceImpactPct === null ? '' : `, ${priceImpactPct.toFixed(2)}% price impact`}` +
      `${routeHops === null ? '' : `, ${routeHops} route hop${routeHops === 1 ? '' : 's'}`}). ` +
      'Quote only — no transaction was built or sent.',
    evidence: EVIDENCE,
  };
}

type QuoteResult =
  | { kind: 'ok'; json: unknown }
  | { kind: 'no-route' }
  | { kind: 'unknown'; detail: string };

async function fetchQuote(inputMint: string, outputMint: string, amount: string): Promise<QuoteResult> {
  const params = new URLSearchParams({ inputMint, outputMint, amount, slippageBps: '500' });
  let res: Response;
  try {
    res = await fetch(`${JUPITER_QUOTE_URL}?${params}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return { kind: 'unknown', detail: 'Jupiter quote request timed out or was unreachable.' };
  }
  let json: unknown = null;
  try { json = await res.json(); } catch { /* handled below */ }
  if (!res.ok) {
    const code = (json as { errorCode?: unknown } | null)?.errorCode;
    const message = (json as { error?: unknown } | null)?.error;
    const noRoute =
      code === 'COULD_NOT_FIND_ANY_ROUTE' ||
      (typeof message === 'string' && /could not find any route|no route/i.test(message));
    return noRoute
      ? { kind: 'no-route' }
      : { kind: 'unknown', detail: `Jupiter quote unavailable (HTTP ${res.status}); sellability not proven.` };
  }
  return { kind: 'ok', json };
}

export async function checkSellability(entry: PoolEntry): Promise<SellabilityQuote> {
  if (!BASE58.test(entry.tokenAddress)) return unknown('Token address is not valid base58.');
  if (entry.tokenAddress === USDC_MINT) {
    return {
      status: 'pass', targetUsd: SELLABILITY_TARGET_USD,
      quotedProceedsUsd: SELLABILITY_TARGET_USD, haircutPct: 0,
      priceImpactPct: 0, routeHops: 0,
      detail: 'Token is USDC itself; sellability into USDC is identity.',
      evidence: EVIDENCE,
    };
  }
  // Direction 1: $10 USDC -> token. Sizes the sell leg from Jupiter itself,
  // never from the board price.
  const buyAmount = String(SELLABILITY_TARGET_USD * 10 ** USDC_DECIMALS);
  const buy = await fetchQuote(USDC_MINT, entry.tokenAddress, buyAmount);
  if (buy.kind === 'unknown') return unknown(buy.detail);
  if (buy.kind === 'no-route') {
    return {
      status: 'fail', targetUsd: SELLABILITY_TARGET_USD,
      quotedProceedsUsd: null, haircutPct: null, priceImpactPct: null, routeHops: 0,
      detail: 'No Jupiter route from $10 USDC into this token — no proven market route.',
      evidence: EVIDENCE,
    };
  }
  const buyJson = buy.json as Record<string, unknown>;
  const tokenAmount = integerString(buyJson.outAmount);
  if (integerString(buyJson.inAmount) !== buyAmount || tokenAmount === null || BigInt(tokenAmount) <= 0n) {
    return unknown('Jupiter buy quote did not match the requested $10 amount.');
  }
  // Direction 2: sell exactly that amount back into USDC.
  const sell = await fetchQuote(entry.tokenAddress, USDC_MINT, tokenAmount);
  if (sell.kind === 'unknown') return unknown(sell.detail);
  if (sell.kind === 'no-route') {
    return {
      status: 'fail', targetUsd: SELLABILITY_TARGET_USD,
      quotedProceedsUsd: null, haircutPct: null, priceImpactPct: null, routeHops: 0,
      detail: 'Buy route exists but no Jupiter sell route back into USDC — honeypot-style exit risk.',
      evidence: EVIDENCE,
    };
  }
  return parseSellabilityQuote(sell.json, tokenAmount);
}

export function sellabilityCheck(quote: SellabilityQuote): SafetyCheck {
  return {
    id: 'sellability', label: 'Sellability round trip ($10 USDC → token → USDC)',
    status: quote.status, detail: quote.detail, evidence: quote.evidence,
  };
}
