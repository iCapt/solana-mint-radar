export type DataSource = 'coingecko-pro' | 'geckoterminal-keyless' | 'demo';

export interface PoolEntry {
  poolAddress: string;
  tokenAddress: string;
  name: string;
  symbol: string;
  dex: string;
  createdAt: string;
  priceUsd: number | null;
  fdvUsd: number | null;
  marketCapUsd: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  priceChange24hPct: number | null;
  buys24h: number | null;
  sells24h: number | null;
  source: DataSource;
}

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'unknown';

export interface SafetyCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  /** Where the evidence came from, e.g. "Solana RPC getAccountInfo" or a CoinGecko endpoint path. */
  evidence: string;
}

export type VerdictLevel = 'looks-clean' | 'caution' | 'high-risk' | 'unverified';

/** Operator decision, BoltBook-style. GO is earned, never a board-only label. */
export type AgentDecision = 'GO' | 'CAUTION' | 'AVOID';

export interface KillCriterion {
  id: string;
  label: string;
  status: 'triggered' | 'clear' | 'unknown';
  detail: string;
}

export interface ExitEstimateRow {
  positionUsd: number;
  /** Constant-product slippage haircut only; pool fee and gas excluded. */
  costPct: number;
  proceedsUsd: number;
}

export interface ExitEstimate {
  hasExitRoute: boolean;
  label: string;
  rows: ExitEstimateRow[];
  assumption: string;
}

export interface SellabilityQuote {
  status: CheckStatus;
  targetUsd: number;
  quotedProceedsUsd: number | null;
  haircutPct: number | null;
  priceImpactPct: number | null;
  routeHops: number | null;
  detail: string;
  evidence: string;
}

export interface Verdict {
  level: VerdictLevel;
  decision: AgentDecision;
  dominantReason: string;
  killCriteria: KillCriterion[];
  exitEstimate: ExitEstimate | null;
  sellability: SellabilityQuote | null;
  score: number; // 0-100, deterministic from check results
  headline: string;
  reasons: string[];
  checks: SafetyCheck[];
  generatedAt: string;
}

export interface AgentAudit {
  entry: PoolEntry;
  verdict: Verdict;
}

export interface TokenDetail {
  entry: PoolEntry;
  verdict: Verdict | null;
  loading: boolean;
  error: string | null;
  /** CoinGecko token info for the detail view; null until loaded / if unavailable. */
  tokenInfo: TokenInfo | null;
  infoLoading: boolean;
}

/**
 * CoinGecko onchain token info (GET /networks/solana/tokens/{address}).
 * Served keyless by GeckoTerminal in production; the Analyst key is only
 * ever used in local dev (see coingecko.ts). Every field is nullable:
 * the endpoint omits figures it does not have, and we never invent them.
 */
export interface TokenInfo {
  address: string;
  name: string | null;
  symbol: string | null;
  decimals: number | null;
  priceUsd: number | null;
  fdvUsd: number | null;
  marketCapUsd: number | null;
  totalReserveUsd: number | null;
  volume24hUsd: number | null;
  normalizedTotalSupply: number | null;
  /** CoinGecko listing slug when the token is listed, else null. */
  coingeckoCoinId: string | null;
  imageUrl: string | null;
  topPoolCount: number;
  source: DataSource;
}
