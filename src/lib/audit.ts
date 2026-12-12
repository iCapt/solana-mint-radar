import type {
  AgentDecision, ExitEstimate, KillCriterion, PoolEntry, SafetyCheck,
  SellabilityQuote, VerdictLevel,
} from './types';

/**
 * BoltBook-style operator layer over the safety battery.
 *
 * The board can only triage. A GO decision requires the full on-chain
 * battery, no triggered kill criterion, and a live sellability quote that
 * passes. That separation is deliberate: liquidity on a table is not proof
 * that a token can actually be sold.
 */

export const CHECK_WEIGHTS: Record<string, number> = {
  'mint-authority': 15,
  'freeze-authority': 5,
  'token2022-extensions': 10,
  'metadata-mutability': 5,
  'holder-concentration': 10,
  'liquidity-depth': 5,
  'market-activity': 5,
  'pool-age': 5,
  'exit-cost': 10,
  'lp-lock': 10,
  sellability: 20,
}; // total 100

export const EXIT_POSITIONS_USD = [25, 100, 500] as const;
export const NO_EXIT_LIQUIDITY_USD = 1_000;
export const TRADEABLE_LIQUIDITY_USD = 10_000;

/**
 * Exit-cost estimator for a balanced constant-product pool.
 *
 * reserve_in_usd is total pool reserve. We approximate the quote side as
 * half of it and model selling a position worth x as proceeds
 * x * R / (R + x), so the slippage haircut is x / (R + x). This is a
 * lower-bound estimate: pool fees, aggregator fees, gas, and unbalanced
 * reserves can make the real exit worse. It is never presented as a quote.
 */
export function estimateExit(entry: Pick<PoolEntry, 'liquidityUsd'>): ExitEstimate {
  const liq = entry.liquidityUsd;
  const assumption =
    'Constant-product approximation from total pool reserve; slippage only, excluding pool fee and gas.';
  if (liq === null || !Number.isFinite(liq) || liq <= 0) {
    return {
      hasExitRoute: false,
      label: 'No exit route proven — liquidity figure unavailable',
      rows: [],
      assumption,
    };
  }
  const quoteReserve = liq / 2;
  const rows = EXIT_POSITIONS_USD.map((positionUsd) => {
    const costPct = (positionUsd / (quoteReserve + positionUsd)) * 100;
    return {
      positionUsd,
      costPct,
      proceedsUsd: positionUsd * (1 - costPct / 100),
    };
  });
  const hasExitRoute = liq >= NO_EXIT_LIQUIDITY_USD;
  return {
    hasExitRoute,
    label: hasExitRoute
      ? 'Exit route indicated by pool depth — sellability quote still required'
      : 'No practical exit route — dust liquidity',
    rows,
    assumption,
  };
}

export function exitCostCheck(entry: PoolEntry): SafetyCheck {
  const evidence = 'Derived from CoinGecko reserve_in_usd (constant-product approximation)';
  const exit = estimateExit(entry);
  const row100 = exit.rows.find((r) => r.positionUsd === 100);
  if (!row100) {
    return {
      id: 'exit-cost', label: 'Exit cost ($100 position)', status: 'unknown',
      detail: 'Could not estimate exit cost without a liquidity figure.', evidence,
    };
  }
  const status = !exit.hasExitRoute || row100.costPct > 15
    ? 'fail'
    : row100.costPct > 5 ? 'warn' : 'pass';
  return {
    id: 'exit-cost', label: 'Exit cost ($100 position)', status,
    detail: `Estimated slippage haircut ${row100.costPct.toFixed(1)}% on a $100 exit ` +
      `(about $${row100.proceedsUsd.toFixed(2)} back before pool fee and gas).`,
    evidence,
  };
}

function checkById(checks: SafetyCheck[], id: string): SafetyCheck | undefined {
  return checks.find((c) => c.id === id);
}

function criterion(
  id: string, label: string, check: SafetyCheck | undefined,
  triggeredWhen: (c: SafetyCheck) => boolean,
  clearDetail: string,
): KillCriterion {
  if (!check || check.status === 'unknown') {
    return { id, label, status: 'unknown', detail: check?.detail ?? 'Check was not run.' };
  }
  return triggeredWhen(check)
    ? { id, label, status: 'triggered', detail: check.detail }
    : { id, label, status: 'clear', detail: clearDetail };
}

export function buildKillCriteria(
  checks: SafetyCheck[],
  exitEstimate: ExitEstimate | null,
  sellability: SellabilityQuote | null,
): KillCriterion[] {
  const exit100 = exitEstimate?.rows.find((r) => r.positionUsd === 100);
  return [
    criterion('kill-mint-authority', 'Mint authority still active',
      checkById(checks, 'mint-authority'), (c) => c.status === 'fail',
      'Mint authority revoked.'),
    criterion('kill-freeze-authority', 'Freeze authority still active',
      checkById(checks, 'freeze-authority'), (c) => c.status === 'warn' || c.status === 'fail',
      'Freeze authority revoked.'),
    criterion('kill-holder-concentration', 'Top-10 holders over 60%',
      checkById(checks, 'holder-concentration'), (c) => c.status === 'fail',
      'Top-10 concentration is not in the kill band.'),
    {
      id: 'kill-no-exit', label: 'No practical exit route',
      status: exitEstimate === null ? 'unknown' : exitEstimate.hasExitRoute ? 'clear' : 'triggered',
      detail: exitEstimate?.label ?? 'Exit route was not estimated.',
    },
    {
      id: 'kill-exit-cost', label: '$100 exit haircut over 25%',
      status: !exit100 ? 'unknown' : exit100.costPct > 25 ? 'triggered' : 'clear',
      detail: exit100
        ? `Estimated $100 exit haircut is ${exit100.costPct.toFixed(1)}% before pool fee and gas.`
        : 'Exit cost could not be estimated.',
    },
    criterion('kill-token2022', 'Dangerous Token-2022 extension',
      checkById(checks, 'token2022-extensions'), (c) => c.status === 'fail',
      'No dangerous Token-2022 extension.'),
    criterion('kill-lp-unlocked', 'LP essentially unlocked (<10% locked)',
      checkById(checks, 'lp-lock'), (c) => c.status === 'fail',
      'LP lock share is not in the kill band.'),
    {
      id: 'kill-sellability', label: 'Sellability quote fails',
      status: sellability === null || sellability.status === 'unknown'
        ? 'unknown'
        : sellability.status === 'fail' ? 'triggered' : 'clear',
      detail: sellability?.detail ?? 'Sellability quote was not run.',
    },
  ];
}

const KILL_PRIORITY = [
  'kill-sellability', 'kill-no-exit', 'kill-mint-authority',
  'kill-token2022', 'kill-holder-concentration', 'kill-lp-unlocked', 'kill-freeze-authority', 'kill-exit-cost',
];

export function dominantReason(
  checks: SafetyCheck[], killCriteria: KillCriterion[], decision: AgentDecision,
): string {
  for (const id of KILL_PRIORITY) {
    const kill = killCriteria.find((k) => k.id === id && k.status === 'triggered');
    if (kill) return `${kill.label}: ${kill.detail}`;
  }
  const ranked = [...checks].sort(
    (a, b) => (CHECK_WEIGHTS[b.id] ?? 0) - (CHECK_WEIGHTS[a.id] ?? 0),
  );
  const fail = ranked.find((c) => c.status === 'fail');
  if (fail) return fail.detail;
  const warn = ranked.find((c) => c.status === 'warn');
  if (warn) return warn.detail;
  const unknown = ranked.find((c) => c.status === 'unknown');
  if (unknown) return `Could not verify ${unknown.label.toLowerCase()} — GO is blocked until it is verified.`;
  if (decision === 'GO') {
    return 'All weighted checks passed, no kill criterion triggered, and the sellability quote passed.';
  }
  return 'Evidence is incomplete or mixed; read the checks before acting.';
}

export function decideVerdict(args: {
  level: VerdictLevel;
  score: number;
  coverage: number;
  checks: SafetyCheck[];
  killCriteria: KillCriterion[];
  sellability: SellabilityQuote | null;
}): AgentDecision {
  const triggered = args.killCriteria.filter((k) => k.status === 'triggered');
  const sellFailed = args.sellability?.status === 'fail';
  const noExit = triggered.some((k) => k.id === 'kill-no-exit');
  if (sellFailed || noExit || triggered.length >= 2 || args.score < 50) return 'AVOID';
  const poolAge = checkById(args.checks, 'pool-age');
  if (
    args.level === 'looks-clean' &&
    args.score >= 80 &&
    args.coverage >= 0.6 &&
    triggered.length === 0 &&
    args.sellability?.status === 'pass' &&
    // A brand-new pool can pass every structural check and still be a
    // launch-minute trap. GO waits for the pool to age past 10 minutes,
    // and no check may be unknown or failed.
    poolAge?.status === 'pass' &&
    args.checks.every((c) => c.status === 'pass' || c.status === 'warn')
  ) return 'GO';
  return 'CAUTION';
}

export interface BoardTriage {
  label: 'AUDIT FIRST' | 'CAUTION' | 'AVOID';
  reason: string;
  exitEstimate: ExitEstimate;
}

/**
 * Board-only triage. It never says GO: the on-chain battery and sellability
 * quote have not run yet.
 */
export function boardTriage(entry: PoolEntry, now = Date.now()): BoardTriage {
  const exitEstimate = estimateExit(entry);
  if (!exitEstimate.hasExitRoute) {
    return { label: 'AVOID', reason: exitEstimate.label, exitEstimate };
  }
  const liq = entry.liquidityUsd ?? 0;
  const ageMin = (now - new Date(entry.createdAt).getTime()) / 60_000;
  if (liq < TRADEABLE_LIQUIDITY_USD) {
    return { label: 'CAUTION', reason: 'Thin liquidity under the $10k tradeable bar.', exitEstimate };
  }
  if (entry.fdvUsd !== null && entry.fdvUsd / liq > 50) {
    return { label: 'CAUTION', reason: `FDV is ${(entry.fdvUsd / liq).toFixed(0)}× liquidity.`, exitEstimate };
  }
  if ((entry.buys24h ?? 0) + (entry.sells24h ?? 0) === 0) {
    return { label: 'CAUTION', reason: 'No 24h trades reported.', exitEstimate };
  }
  if (ageMin >= 0 && ageMin < 10) {
    return { label: 'CAUTION', reason: 'Pool is under 10 minutes old.', exitEstimate };
  }
  return {
    label: 'AUDIT FIRST',
    reason: 'Depth clears the board bar; on-chain audit and sellability quote still required.',
    exitEstimate,
  };
}

/**
 * Agent candidate selection: deepest tradeable pools first, one audit per
 * token mint, hard cap for RPC/quote rate limits. Dust is never promoted
 * just to fill the slate.
 */
export function selectAgentCandidates(entries: PoolEntry[], limit = 3): PoolEntry[] {
  const seen = new Set<string>();
  return [...entries]
    .filter((e) => (e.liquidityUsd ?? 0) >= TRADEABLE_LIQUIDITY_USD)
    .sort((a, b) =>
      (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0) ||
      (b.volume24hUsd ?? 0) - (a.volume24hUsd ?? 0))
    .filter((e) => {
      if (seen.has(e.tokenAddress)) return false;
      seen.add(e.tokenAddress);
      return true;
    })
    .slice(0, Math.max(0, limit));
}
