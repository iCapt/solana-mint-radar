import type { PoolEntry, TokenDetail as Detail } from '../lib/types';
import { ageLabel, fmtUsd } from './RadarBoard';
import VerdictPanel from './VerdictPanel';

function fmtSupply(v: number | null): string {
  if (v === null) return '—';
  return v.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export default function TokenDetail({ detail, onReaudit }: { detail: Detail; onReaudit?: (e: PoolEntry) => void }) {
  const { entry, verdict, loading, error, tokenInfo, infoLoading } = detail;
  return (
    <section className="detail">
      <h2>{entry.symbol} <span className="muted">on {entry.dex} · pool {ageLabel(entry.createdAt)}</span></h2>
      <div className="detail-grid">
        <div><span>Token</span><code>{entry.tokenAddress}</code></div>
        <div><span>Pool</span><code>{entry.poolAddress}</code></div>
        <div><span>Liquidity</span>{fmtUsd(entry.liquidityUsd)}</div>
        <div><span>FDV</span>{fmtUsd(entry.fdvUsd)}</div>
        <div><span>Volume 24h</span>{fmtUsd(entry.volume24hUsd)}</div>
        <div><span>Price</span>{entry.priceUsd === null ? '—' : `$${entry.priceUsd.toPrecision(3)}`}</div>
      </div>

      <h3>CoinGecko token info</h3>
      {infoLoading && <p className="muted">Loading token info from CoinGecko onchain…</p>}
      {!infoLoading && tokenInfo === null && (
        <p className="muted">
          Token info unavailable — the keyless CoinGecko onchain endpoint returned
          nothing usable for this mint. The on-chain verdict below does not depend on it.
        </p>
      )}
      {tokenInfo && (
        <>
          <div className="detail-grid">
            <div>
              <span>Name</span>
              {tokenInfo.imageUrl && (
                <img className="token-icon" src={tokenInfo.imageUrl} alt="" width={18} height={18} loading="lazy" />
              )}
              {tokenInfo.name ?? '—'}{tokenInfo.symbol ? ` (${tokenInfo.symbol})` : ''}
            </div>
            <div><span>Decimals</span>{tokenInfo.decimals ?? '—'}</div>
            <div><span>Total supply</span>{fmtSupply(tokenInfo.normalizedTotalSupply)}</div>
            <div><span>Reserve (all pools)</span>{fmtUsd(tokenInfo.totalReserveUsd)}</div>
            <div><span>Market cap</span>{fmtUsd(tokenInfo.marketCapUsd)}</div>
            <div><span>Volume 24h (token)</span>{fmtUsd(tokenInfo.volume24hUsd)}</div>
            <div><span>Top pools tracked</span>{tokenInfo.topPoolCount}</div>
            <div>
              <span>CoinGecko listing</span>
              {tokenInfo.coingeckoCoinId ? (
                <a
                  href={`https://www.coingecko.com/en/coins/${tokenInfo.coingeckoCoinId}`}
                  target="_blank" rel="noreferrer"
                >
                  {tokenInfo.coingeckoCoinId}
                </a>
              ) : 'not listed'}
            </div>
          </div>
          <p className="muted small">
            Source: CoinGecko onchain token endpoint
            {tokenInfo.source === 'geckoterminal-keyless'
              ? ' via keyless GeckoTerminal (production route, no API key in the bundle)'
              : ' via CoinGecko Pro API (local dev key)'}.
            Figures the endpoint omits are shown as —, never estimated.
          </p>
        </>
      )}

      <h3>Agent verdict</h3>
      {loading && <p className="muted">Running safety checks on-chain…</p>}
      {error && <p className="error">{error}</p>}
      {verdict && <VerdictPanel verdict={verdict} onReaudit={onReaudit ? () => onReaudit(entry) : undefined} />}
      <p className="muted small">
        Read-only analysis. Not financial advice. Verify on a Solana explorer before any decision.
      </p>
    </section>
  );
}
