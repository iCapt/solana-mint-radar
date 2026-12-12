import type { AgentAudit, PoolEntry } from '../lib/types';
import { fmtUsd } from './RadarBoard';
import { poolFlags } from '../lib/filter';

/**
 * Daily brief: a deterministic summary of the current board, written the
 * way Agent Celine posts it publicly. Every number comes from the board
 * data itself; nothing is estimated.
 */
export default function DailyBrief({ entries, agentAudits, agentScanning }: {
  entries: PoolEntry[]; agentAudits: AgentAudit[]; agentScanning: boolean;
}) {
  const totalLiq = entries.reduce((s, e) => s + (e.liquidityUsd ?? 0), 0);
  const thin = entries.filter((e) => e.liquidityUsd !== null && e.liquidityUsd < 1_000).length;
  const tradeable = entries.filter((e) => (e.liquidityUsd ?? 0) >= 10_000).length;
  const flagged = entries.filter((e) => poolFlags(e).some((f) => f.severity === 'fail')).length;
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
        Radar is tracking <strong>{entries.length} Solana pools</strong> on this board with{' '}
        <strong>{fmtUsd(totalLiq)}</strong> combined liquidity.{' '}
        {thin > 0 && (
          <>{thin} of them sit under $1k liquidity — treat those as exit-liquidity traps until proven otherwise. </>
        )}
        {entries.length > 0 && (
          <>Only {tradeable} clear the $10k tradeable-depth bar{flagged > 0 ? `, and ${flagged} carry a hard red flag` : ''}. </>
        )}
        {topDex && <>Most launches right now are on <strong>{topDex[0]}</strong> ({topDex[1]} pools). </>}
        {biggest && (
          <>Deepest pool on the board: <strong>{biggest.symbol}</strong> at {fmtUsd(biggest.liquidityUsd)} on {biggest.dex}.</>
        )}
      </p>
      <p>
        {agentScanning
          ? 'Agent is auto-auditing the deepest tradeable candidates now.'
          : agentAudits.length > 0
            ? <>Agent auto-audit: {agentAudits.map((a) => `${a.entry.symbol} ${a.verdict.decision} ${a.verdict.score}/100`).join(' · ')}.</>
            : 'No candidate cleared the tradeable bar for auto-audit on this board.'}
      </p>
      <p className="muted small">
        Board triage never says GO. GO requires the 11-check battery with no unknown/failed check, pool
        age ≥10m, zero kill criteria, and a passing $10 sellability round trip.
      </p>
    </section>
  );
}
