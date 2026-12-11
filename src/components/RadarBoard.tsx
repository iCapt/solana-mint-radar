import type { PoolEntry } from '../lib/types';

export function fmtUsd(v: number | null): string {
  if (v === null) return '—';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}k`;
  return `$${v.toFixed(0)}`;
}

export function ageLabel(iso: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${(mins / 60).toFixed(1)}h ago`;
  return `${(mins / 1440).toFixed(1)}d ago`;
}

interface Props {
  entries: PoolEntry[];
  selected: string | null;
  onSelect: (e: PoolEntry) => void;
}

export default function RadarBoard({ entries, selected, onSelect }: Props) {
  return (
    <div className="board">
      <table>
        <thead>
          <tr>
            <th>Token</th><th>DEX</th><th>Age</th><th>Liquidity</th>
            <th>FDV</th><th>Vol 24h</th><th>24h %</th><th>Buys/Sells</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr
              key={e.poolAddress}
              className={selected === e.poolAddress ? 'selected' : ''}
              onClick={() => onSelect(e)}
            >
              <td className="token">{e.symbol}</td>
              <td>{e.dex}</td>
              <td>{ageLabel(e.createdAt)}</td>
              <td>{fmtUsd(e.liquidityUsd)}</td>
              <td>{fmtUsd(e.fdvUsd)}</td>
              <td>{fmtUsd(e.volume24hUsd)}</td>
              <td className={e.priceChange24hPct !== null && e.priceChange24hPct < 0 ? 'neg' : 'pos'}>
                {e.priceChange24hPct === null ? '—' : `${e.priceChange24hPct.toFixed(1)}%`}
              </td>
              <td>{e.buys24h ?? '—'}/{e.sells24h ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
