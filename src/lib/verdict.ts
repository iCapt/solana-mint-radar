import type { PoolEntry, SafetyCheck, SellabilityQuote, Verdict } from './types';
import {
  CHECK_WEIGHTS, buildKillCriteria, decideVerdict, dominantReason,
  estimateExit, exitCostCheck,
} from './audit.ts';
import { checkSellability, sellabilityCheck } from './sellability.ts';
import { checkHolderConcentration, checkLpLock, checkMetadataMutability, checkMintAuthorities } from './solana.ts';

/**
 * Deterministic verdict engine. Every point comes from a named check with
 * evidence; nothing is invented. Unknown checks score neutrally and are
 * surfaced as "could not verify" instead of silently passing. The operator
 * decision (GO / CAUTION / AVOID) is stricter than the score: GO requires
 * full coverage, zero triggered kill criteria, and a passing sellability
 * quote.
 */

function liquidityCheck(entry: PoolEntry): SafetyCheck {
  const evidence = 'CoinGecko onchain pool reserve_in_usd';
  const liq = entry.liquidityUsd;
  if (liq === null) {
    return { id: 'liquidity-depth', label: 'Liquidity depth', status: 'unknown',
      detail: 'No liquidity figure reported for this pool.', evidence };
  }
  return {
    id: 'liquidity-depth', label: 'Liquidity depth',
    status: liq < 1_000 ? 'fail' : liq < 10_000 ? 'warn' : 'pass',
    detail: liq < 1_000
      ? `Pool reserve $${liq.toLocaleString('en-US', { maximumFractionDigits: 0 })} — no practical exit route.`
      : `Pool reserve $${liq.toLocaleString('en-US', { maximumFractionDigits: 0 })}.`,
    evidence,
  };
}

function activityCheck(entry: PoolEntry): SafetyCheck {
  const evidence = 'CoinGecko onchain volume_usd.h24 + transactions.h24';
  const vol = entry.volume24hUsd;
  const trades = (entry.buys24h ?? 0) + (entry.sells24h ?? 0);
  if (vol === null && entry.buys24h === null && entry.sells24h === null) {
    return { id: 'market-activity', label: 'Market activity (24h)', status: 'unknown',
      detail: 'No 24h volume/trade figure reported for this pool.', evidence };
  }
  const status = (vol ?? 0) >= 10_000 && trades > 0 ? 'pass'
    : (vol ?? 0) >= 1_000 && trades > 0 ? 'warn' : 'fail';
  return { id: 'market-activity', label: 'Market activity (24h)', status,
    detail: `24h volume $${Math.round(vol ?? 0).toLocaleString('en-US')}, ${trades} trades. ${status === 'fail' ? 'Zombie pool: reserve without a living market.' : ''}`.trim(),
    evidence };
}

function poolAgeCheck(entry: PoolEntry): SafetyCheck {
  const evidence = 'CoinGecko onchain pool_created_at';
  const ageMin = (Date.now() - new Date(entry.createdAt).getTime()) / 60_000;
  return {
    id: 'pool-age', label: 'Pool age',
    status: ageMin < 10 ? 'warn' : 'pass',
    detail: ageMin < 60
      ? `Pool is ${Math.max(0, Math.floor(ageMin))} minutes old.`
      : `Pool is ${(ageMin / 60).toFixed(1)} hours old.`,
    evidence,
  };
}

export function scoreChecks(
  checks: SafetyCheck[],
  entry?: PoolEntry,
  sellability: SellabilityQuote | null = null,
): Verdict {
  let earned = 0;
  let possible = 0;
  const reasons: string[] = [];
  for (const c of checks) {
    const w = CHECK_WEIGHTS[c.id] ?? 10;
    if (c.status === 'unknown') {
      reasons.push(`Could not verify: ${c.label.toLowerCase()}.`);
      continue;
    }
    possible += w;
    if (c.status === 'pass') earned += w;
    else if (c.status === 'warn') { earned += w / 2; reasons.push(c.detail); }
    else reasons.push(c.detail);
  }
  const score = possible === 0 ? 0 : Math.round((earned / possible) * 100);
  const verified = checks.filter((c) => c.status !== 'unknown').length;
  // Coverage guard: one passing minor check must not read as "looks clean"
  // while the heavy checks are unknown. Under 60% verified weight, cap at caution.
  const totalWeight = checks.reduce((s, c) => s + (CHECK_WEIGHTS[c.id] ?? 10), 0);
  const coverage = totalWeight === 0 ? 0 : possible / totalWeight;
  const level =
    verified === 0 ? 'unverified'
    : score >= 80 && coverage >= 0.6 ? 'looks-clean'
    : score >= 50 ? 'caution'
    : 'high-risk';
  const exitEstimate = entry ? estimateExit(entry) : null;
  const killCriteria = buildKillCriteria(checks, exitEstimate, sellability);
  const decision = decideVerdict({ level, score, coverage, checks, killCriteria, sellability });
  const headline =
    decision === 'GO' ? 'GO — checks passed, kill criteria clear, sell route quoted.'
    : decision === 'AVOID' ? 'AVOID — a kill criterion or failed sell route blocks this.'
    : level === 'unverified' ? 'CAUTION — unverified: no check could be completed.'
    : 'CAUTION — mixed or incomplete evidence; read the dominant reason.';
  return {
    level, decision,
    dominantReason: dominantReason(checks, killCriteria, decision),
    killCriteria, exitEstimate, sellability,
    score, headline, reasons, checks, generatedAt: new Date().toISOString(),
  };
}

export async function buildVerdict(entry: PoolEntry): Promise<Verdict> {
  const [authorityChecks, holderCheck, metadataCheck, lpCheck, sellability] = await Promise.all([
    checkMintAuthorities(entry.tokenAddress),
    checkHolderConcentration(entry.tokenAddress),
    checkMetadataMutability(entry.tokenAddress),
    checkLpLock(entry.tokenAddress),
    checkSellability(entry),
  ]);
  return scoreChecks([
    ...authorityChecks,
    metadataCheck,
    holderCheck,
    liquidityCheck(entry),
    activityCheck(entry),
    poolAgeCheck(entry),
    exitCostCheck(entry),
    lpCheck,
    sellabilityCheck(sellability),
  ], entry, sellability);
}
