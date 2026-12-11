import type { PoolEntry, SafetyCheck, Verdict } from './types';
import { checkHolderConcentration, checkMintAuthorities } from './solana';

/**
 * Deterministic verdict engine. Every point comes from a named check with
 * evidence; nothing is invented. Unknown checks score neutrally and are
 * surfaced as "could not verify" instead of silently passing.
 */

const WEIGHTS: Record<string, number> = {
  'mint-authority': 30,
  'freeze-authority': 15,
  'holder-concentration': 20,
  'liquidity-depth': 20,
  'pool-age': 15,
};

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
    detail: `Pool reserve $${liq.toLocaleString('en-US', { maximumFractionDigits: 0 })}.`,
    evidence,
  };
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

export function scoreChecks(checks: SafetyCheck[]): Verdict {
  let earned = 0;
  let possible = 0;
  const reasons: string[] = [];
  for (const c of checks) {
    const w = WEIGHTS[c.id] ?? 10;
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
  const level =
    verified === 0 ? 'unverified'
    : score >= 80 ? 'looks-clean'
    : score >= 50 ? 'caution'
    : 'high-risk';
  const headline =
    level === 'looks-clean' ? 'No red flags in the checks we could run.'
    : level === 'caution' ? 'Mixed signals — read the checks before touching it.'
    : level === 'high-risk' ? 'High risk: serious red flags found.'
    : 'Unverified: no check could be completed.';
  return { level, score, headline, reasons, checks, generatedAt: new Date().toISOString() };
}

export async function buildVerdict(entry: PoolEntry): Promise<Verdict> {
  const [authorityChecks, holderCheck] = await Promise.all([
    checkMintAuthorities(entry.tokenAddress),
    checkHolderConcentration(entry.tokenAddress),
  ]);
  return scoreChecks([
    ...authorityChecks,
    holderCheck,
    liquidityCheck(entry),
    poolAgeCheck(entry),
  ]);
}
