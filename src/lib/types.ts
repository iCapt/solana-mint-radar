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

export interface Verdict {
  level: VerdictLevel;
  score: number; // 0-100, deterministic from check results
  headline: string;
  reasons: string[];
  checks: SafetyCheck[];
  generatedAt: string;
}

export interface TokenDetail {
  entry: PoolEntry;
  verdict: Verdict | null;
  loading: boolean;
  error: string | null;
}
