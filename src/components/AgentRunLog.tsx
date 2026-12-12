import type { AgentAudit, DataSource, PoolEntry, Verdict } from '../lib/types';
import { poolFlags } from '../lib/filter';
import { verdictAgeLabel } from '../lib/verdictCache';

interface Props {
  entries: PoolEntry[];
  pagesLoaded: number;
  source: DataSource;
  auditedCount: number;
  checksRun: number;
  unknownChecks: number;
  lastAudit: { symbol: string; verdict: Verdict } | null;
  agentAudits: AgentAudit[];
  agentScanning: boolean;
  onSelectAudit: (entry: PoolEntry) => void;
}

const SOURCE_EVIDENCE: Record<DataSource, string> = {
  'coingecko-pro': 'GET pro-api.coingecko.com/api/v3/onchain/networks/solana/{new,trending}_pools (local dev key)',
  'geckoterminal-keyless': 'GET api.geckoterminal.com/api/v2/networks/solana/{new,trending}_pools (keyless, no key in bundle)',
  demo: 'live fetch failed — labeled demo rows only, no live claim made',
};

/**
 * Agent run log: makes the agent loop visible instead of hiding it behind
 * a dashboard. Every number below is computed from the board/verdict data
 * already on screen — observe, triage, audit, decide, publish — and each
 * step names the endpoint or RPC method its evidence came from. Nothing
 * is estimated, and steps that have not happened yet say so.
 */
export default function AgentRunLog({
  entries, pagesLoaded, source, auditedCount, checksRun, unknownChecks, lastAudit,
  agentAudits, agentScanning, onSelectAudit,
}: Props) {
  const tradeable = entries.filter((e) => (e.liquidityUsd ?? 0) >= 10_000).length;
  const hardFlagged = entries.filter(
    (e) => poolFlags(e).some((f) => f.severity === 'fail'),
  ).length;
  const dust = entries.filter(
    (e) => e.liquidityUsd !== null && e.liquidityUsd < 1_000,
  ).length;
  const totalLiquidity = entries.reduce((s, e) => s + (e.liquidityUsd ?? 0), 0);
  const dexCount = new Set(entries.map((e) => e.dex)).size;

  const breakdown = lastAudit
    ? (['pass', 'warn', 'fail', 'unknown'] as const)
        .map((st) => `${lastAudit.verdict.checks.filter((c) => c.status === st).length} ${st}`)
        .join(' · ')
    : null;

  const steps = [
    {
      name: 'Observe',
      detail: entries.length > 0
        ? `Scanned ${entries.length} Solana pools${pagesLoaded > 0 ? ` across ${pagesLoaded} CoinGecko page${pagesLoaded > 1 ? 's' : ''}` : ''} on ${dexCount} DEX${dexCount === 1 ? '' : 'es'}, deduped by pool address and row-validated (base58 addresses, sane dates/figures). Combined visible liquidity $${Math.round(totalLiquidity).toLocaleString('en-US')}.`
        : 'Waiting for the first board load.',
      evidence: SOURCE_EVIDENCE[source],
      done: entries.length > 0,
    },
    {
      name: 'Triage',
      detail: entries.length > 0
        ? `${tradeable} ${tradeable === 1 ? 'clears' : 'clear'} the $10k tradeable-depth bar · ${hardFlagged} ${hardFlagged === 1 ? 'carries' : 'carry'} a hard red flag · ${dust} ${dust === 1 ? 'sits' : 'sit'} under $1k liquidity. Flags are named conditions on the numbers in the table — click a preset to reproduce the split.`
        : 'No board to triage yet.',
      evidence: 'deterministic flags over reserve_in_usd / fdv_usd / transactions.h24 / pool_created_at',
      done: entries.length > 0,
    },
    {
      name: 'Audit',
      detail: agentScanning
        ? 'Agent is auto-auditing the deepest tradeable candidates sequentially (max 3, one per mint) with the 11-check battery.'
        : agentAudits.length > 0
          ? `Agent auto-audited ${agentAudits.length} top candidate${agentAudits.length > 1 ? 's' : ''} without a click. Session total: ${auditedCount} token${auditedCount > 1 ? 's' : ''}, ${checksRun} checks, ${unknownChecks} unverified.${lastAudit ? ` Latest manual/auto detail: ${lastAudit.symbol} ${lastAudit.verdict.decision} ${lastAudit.verdict.score}/100, checks: ${breakdown}.` : ''}`
          : 'No tradeable candidate cleared the $10k bar for auto-audit on this board. Pick any token to run the 11-check battery manually.',
      evidence: 'Solana RPC getAccountInfo (mint + Metaplex metadata PDA) · getTokenLargestAccounts · getTokenSupply · Jupiter quote-only sell route · CoinGecko token info',
      done: agentAudits.length > 0 || auditedCount > 0,
    },
    {
      name: 'Decide',
      detail: agentAudits.length > 0
        ? `Decisions: ${agentAudits.map((a) => `${a.entry.symbol} ${a.verdict.decision}`).join(' · ')}. GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip. Board triage alone never says GO.`
        : 'GO / CAUTION / AVOID is deterministic from check evidence. GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.',
      evidence: 'weighted checks (sellability 20 · mint 15 · Token-2022 10 · holders ex-pool 10 · liquidity 5 · activity 5 · exit cost 10 · LP lock 10 · freeze 5 · metadata 5 · age 5) + kill criteria, unit-tested',
      done: agentAudits.length > 0,
    },
    {
      name: 'Publish',
      detail: 'The daily brief above summarizes this board. npm run brief re-runs the same agent engine on the top candidates and publishes docs/briefs/YYYY-MM-DD.md plus latest.md locally. Read-only: no custody, no trading, no signing.',
      evidence: 'scripts/daily-brief.mjs → docs/briefs/YYYY-MM-DD.md + latest.md · @agentCeline2026',
      done: entries.length > 0,
    },
  ];

  return (
    <section className="agent-log" aria-label="Agent run log">
      <h2>Agent run log <span className="muted">how Agent Celine works this board</span></h2>
      <div className="agent-metrics" aria-label="Session counters">
        <div><span>Pools scanned</span>{entries.length}</div>
        <div><span>Tradeable ≥ $10k</span>{tradeable}</div>
        <div><span>Hard-flagged</span>{hardFlagged}</div>
        <div><span>Tokens audited</span>{auditedCount}</div>
        <div><span>Checks run</span>{checksRun}</div>
        <div><span>Unverified checks</span>{unknownChecks}</div>
        <div><span>Auto-audited</span>{agentScanning ? 'scanning…' : agentAudits.length}</div>
        <div><span>GO / CAUTION / AVOID</span>
          {(['GO', 'CAUTION', 'AVOID'] as const)
            .map((d) => agentAudits.filter((a) => a.verdict.decision === d).length).join(' / ')}
        </div>
      </div>
      {agentAudits.length > 0 && (
        <div className="agent-audits" aria-label="Automatic agent audits">
          {agentAudits.map(({ entry, verdict }) => (
            <button key={entry.poolAddress} type="button" onClick={() => onSelectAudit(entry)}>
              <span className={`decision decision-${verdict.decision.toLowerCase()}`}>{verdict.decision}</span>
              <strong>{entry.symbol}</strong>
              <span>{verdict.score}/100</span>
              <span className="agent-audit-reason">{verdict.dominantReason} · {verdictAgeLabel(verdict.generatedAt)}</span>
            </button>
          ))}
        </div>
      )}
      <ol>
        {steps.map((s, i) => (
          <li key={s.name} className={s.done ? 'step-done' : 'step-pending'}>
            <span className="step-num">{i + 1}</span>
            <div>
              <strong>{s.name}</strong>
              <p>{s.detail}</p>
              <p className="evidence">Evidence: {s.evidence}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
