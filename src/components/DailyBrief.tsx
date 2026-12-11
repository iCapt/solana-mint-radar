import type { PoolEntry } from '../lib/types';
import { fmtUsd } from './RadarBoard';

/**
 * Daily brief: a deterministic summary of the current board, written the
 * way Agent Celine posts it publicly. Every number comes from the board
 * data itself; nothing is estimated.
 */
export default function DailyBrief({ entries }: { entries: PoolEntry[] }) {
  const totalLiq = entries.reduce((s, e) => s + (e.liquidityUsd ?? 0), 0);
  const thin = entries.filter((e) => (e.liquidityUsd ?? 0) < 1_000).length;
  const dexes = new Map<string, number>();
  for (const e of entries) dexes.set(e.dex, (dexes.get(e.dex) ?? 0) + 1);
  const topDex = [...dexes.entries()].sort((a, b) => b[1] - a[1])[0];
  const biggest = [...entries].sort(
    (a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0),
  )[0];

  return (
    <section className="brief">
      <h2>Daily brief <span className="muted">by Agent Celine</span></h2>
      <p>
        Radar is tracking <strong>{entries.length} newest Solana pools</strong> with{' '}
        <strong>{fmtUsd(totalLiq)}</strong> combined liquidity.{' '}
        {thin > 0 && (
          <>{thin} of them sit under $1k liquidity — treat those as exit-liquidity traps until proven otherwise. </>
        )}
        {topDex && <>Most launches right now are on <strong>{topDex[0]}</strong> ({topDex[1]} pools). </>}
        {biggest && (
          <>Deepest new pool: <strong>{biggest.symbol}</strong> at {fmtUsd(biggest.liquidityUsd)} on {biggest.dex}.</>
        )}
      </p>
      <p className="muted small">
        Click any token for the full safety battery: mint/freeze authority, holder
        concentration, liquidity depth, pool age — each with its evidence source.
      </p>
    </section>
  );
}
