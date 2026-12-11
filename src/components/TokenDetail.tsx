import type { TokenDetail as Detail } from '../lib/types';
import { ageLabel, fmtUsd } from './RadarBoard';
import VerdictPanel from './VerdictPanel';

export default function TokenDetail({ detail }: { detail: Detail }) {
  const { entry, verdict, loading, error } = detail;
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
      <h3>Agent verdict</h3>
      {loading && <p className="muted">Running safety checks on-chain…</p>}
      {error && <p className="error">{error}</p>}
      {verdict && <VerdictPanel verdict={verdict} />}
      <p className="muted small">
        Read-only analysis. Not financial advice. Verify on a Solana explorer before any decision.
      </p>
    </section>
  );
}
