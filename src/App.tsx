import { useCallback, useEffect, useRef, useState } from 'react';
import RadarBoard from './components/RadarBoard';
import TokenDetail from './components/TokenDetail';
import DailyBrief from './components/DailyBrief';
import AgentRunLog from './components/AgentRunLog';
import { fetchNewPools, fetchTokenInfo, fetchTrendingPools } from './lib/coingecko';
import { buildVerdict } from './lib/verdict';
import { VerdictCache } from './lib/verdictCache';
import type { AgentAudit, DataSource, PoolEntry, TokenDetail as Detail, Verdict } from './lib/types';
import { selectAgentCandidates } from './lib/audit';
import { applyFilter, PRESET_LABEL, type BoardFilter, type Preset, type SortKey } from './lib/filter';

type Tab = 'new' | 'trending';

const SOURCE_LABEL: Record<DataSource, string> = {
  'coingecko-pro': 'Live · CoinGecko API (Analyst key)',
  'geckoterminal-keyless': 'Live · GeckoTerminal API by CoinGecko (keyless)',
  demo: 'DEMO DATA — live fetch failed',
};

export default function App() {
  const [tab, setTab] = useState<Tab>('new');
  const [entries, setEntries] = useState<PoolEntry[]>([]);
  const [source, setSource] = useState<DataSource>('geckoterminal-keyless');
  const [boardError, setBoardError] = useState<string | null>(null);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [pagesLoaded, setPagesLoaded] = useState(0);
  const [auditedCount, setAuditedCount] = useState(0);
  const [checksRun, setChecksRun] = useState(0);
  const [unknownChecks, setUnknownChecks] = useState(0);
  const [lastAudit, setLastAudit] = useState<{ symbol: string; verdict: Verdict } | null>(null);
  const [agentAudits, setAgentAudits] = useState<AgentAudit[]>([]);
  const [agentScanning, setAgentScanning] = useState(false);
  const [filter, setFilter] = useState<BoardFilter>({ preset: 'all', query: '', sort: 'newest' });
  const visible = applyFilter(entries, filter);

  // One verdict source for auto-audit + manual click (see verdictCache.ts):
  // clicking an auto-audited token reuses that verdict instead of running
  // a second battery whose Jupiter quote / RPC luck can disagree on screen.
  const verdictCache = useRef(new VerdictCache());
  const getVerdict = useCallback(async (entry: PoolEntry, force = false) => {
    const result = await verdictCache.current.get(entry, buildVerdict, { force });
    if (result.built) {
      setAuditedCount((c) => c + 1);
      setChecksRun((c) => c + result.verdict.checks.length);
      setUnknownChecks((c) => c + result.verdict.checks.filter((ch) => ch.status === 'unknown').length);
      // Sync a fresh manual re-audit back into the auto-audit list (and a
      // fresh auto-audit into an open detail) so surfaces never diverge.
      setAgentAudits((prev) => prev.map((a) =>
        a.entry.poolAddress === entry.poolAddress ? { entry: a.entry, verdict: result.verdict } : a));
      setDetail((prev) => prev && prev.entry.poolAddress === entry.poolAddress && !prev.loading
        ? { ...prev, verdict: result.verdict } : prev);
    }
    return result;
  }, []);

  const loadSeq = useRef(0);
  const load = useCallback(async (t: Tab) => {
    const seq = ++loadSeq.current;
    setLoadingBoard(true);
    const result = t === 'new' ? await fetchNewPools() : await fetchTrendingPools();
    if (seq !== loadSeq.current) return; // stale response (tab switch / refresh race)
    setEntries(result.entries);
    setSource(result.source);
    setBoardError(result.error);
    setPagesLoaded(result.pagesLoaded);
    setLoadingBoard(false);
  }, []);

  useEffect(() => { void load(tab); }, [tab, load]);

  // Autonomous agent scan: after a live board loads, audit the deepest
  // tradeable candidates (max 3, one per mint) sequentially without waiting
  // for a click. Sequential + capped to respect RPC/Jupiter rate limits.
  // Demo data is never auto-audited: its prices are illustrative, so a
  // sellability quote sized from them would be a fabricated claim.
  const agentSeq = useRef(0);
  const boardSignature = entries.map((e) => e.poolAddress).join(',');
  useEffect(() => {
    if (loadingBoard || entries.length === 0 || source === 'demo') {
      setAgentAudits([]);
      setAgentScanning(false);
      return;
    }
    const candidates = selectAgentCandidates(entries, 3);
    if (candidates.length === 0) {
      setAgentAudits([]);
      setAgentScanning(false);
      return;
    }
    const seq = ++agentSeq.current;
    setAgentScanning(true);
    setAgentAudits([]);
    void (async () => {
      const audits: AgentAudit[] = [];
      for (const entry of candidates) {
        try {
          const { verdict } = await getVerdict(entry);
          if (seq !== agentSeq.current) return;
          audits.push({ entry, verdict });
          setAgentAudits([...audits]);
        } catch {
          if (seq !== agentSeq.current) return;
          // A failed candidate audit is omitted, never replaced with a guess.
        }
      }
      if (seq === agentSeq.current) setAgentScanning(false);
    })();
    return () => { agentSeq.current++; };
    // boardSignature identifies the loaded board; entries identity alone
    // would re-audit on every render-adjacent state change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardSignature, loadingBoard, source, getVerdict]);

  const selectSeq = useRef(0);
  const select = useCallback(async (entry: PoolEntry, force = false) => {
    const seq = ++selectSeq.current;
    setDetail({ entry, verdict: null, loading: true, error: null, tokenInfo: null, infoLoading: true });
    // Verdict (Solana RPC) and CoinGecko token info run in parallel and
    // fail independently: token info being unavailable never blocks or
    // contaminates the on-chain verdict, and vice versa.
    const [verdictRes, infoRes] = await Promise.allSettled([
      getVerdict(entry, force).then((r) => r.verdict),
      fetchTokenInfo(entry.tokenAddress),
    ]);
    if (seq !== selectSeq.current) return; // user clicked another token meanwhile
    const tokenInfo = infoRes.status === 'fulfilled' ? infoRes.value : null;
    if (verdictRes.status === 'fulfilled') {
      const verdict = verdictRes.value;
      setLastAudit({ symbol: entry.symbol, verdict });
      setDetail({ entry, verdict, loading: false, error: null, tokenInfo, infoLoading: false });
    } else {
      const e = verdictRes.reason;
      setDetail({
        entry, verdict: null, loading: false,
        error: e instanceof Error ? e.message : 'verdict failed',
        tokenInfo, infoLoading: false,
      });
    }
  }, [getVerdict]);

  return (
    <div className="app">
      <header>
        <h1>🛰️ Solana Mint Radar</h1>
        <p className="tagline">
          New Solana launches and free mints, audited by Agent Celine before anyone apes in.
          Read-only: no custody, no trading, no wallet needed.
        </p>
        <div className={`source-badge source-${source}`}>
          {SOURCE_LABEL[source]}{pagesLoaded > 0 ? ` · ${entries.length} pools from ${pagesLoaded} page${pagesLoaded > 1 ? 's' : ''}` : ''}
          {boardError ? ` (partial: ${boardError})` : ''}
        </div>
      </header>

      {entries.length > 0 && <DailyBrief entries={entries} agentAudits={agentAudits} agentScanning={agentScanning} />}

      <AgentRunLog
        entries={entries}
        pagesLoaded={pagesLoaded}
        source={source}
        auditedCount={auditedCount}
        checksRun={checksRun}
        unknownChecks={unknownChecks}
        lastAudit={lastAudit}
        agentAudits={agentAudits}
        agentScanning={agentScanning}
        onSelectAudit={(e) => void select(e)}
      />

      <nav className="tabs">
        <button className={tab === 'new' ? 'active' : ''} onClick={() => setTab('new')}>
          New pools
        </button>
        <button className={tab === 'trending' ? 'active' : ''} onClick={() => setTab('trending')}>
          Trending
        </button>
        <button onClick={() => void load(tab)}>↻ Refresh</button>
      </nav>

      <div className="filters">
        {(Object.keys(PRESET_LABEL) as Preset[]).map((preset) => (
          <button
            key={preset}
            className={filter.preset === preset ? 'active' : ''}
            onClick={() => setFilter((f) => ({ ...f, preset }))}
          >
            {PRESET_LABEL[preset]}
          </button>
        ))}
        <input
          type="search"
          placeholder="Search symbol, address, DEX…"
          value={filter.query}
          onChange={(ev) => setFilter((f) => ({ ...f, query: ev.target.value }))}
        />
        <select
          value={filter.sort}
          onChange={(ev) => setFilter((f) => ({ ...f, sort: ev.target.value as SortKey }))}
          aria-label="Sort board"
        >
          <option value="newest">Newest first</option>
          <option value="liquidity">Deepest liquidity</option>
          <option value="volume">Highest volume</option>
          <option value="fdv">Highest FDV</option>
        </select>
        <span className="muted small">Showing {visible.length} of {entries.length}</span>
      </div>

      {loadingBoard
        ? <p className="muted">Loading radar…</p>
        : (
          <RadarBoard
            entries={visible}
            selected={detail?.entry.poolAddress ?? null}
            onSelect={(e) => void select(e)}
          />
        )}

      {detail && <TokenDetail detail={detail} onReaudit={(e) => void select(e, true)} />}

      <footer>
        <p>
          Data by <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>{' '}
          (onchain / GeckoTerminal API) · On-chain checks via Solana JSON-RPC ·
          Built by Fernando + Agent Celine for the Long Tail hackathon (Superteam × CoinGecko).
        </p>
        <p className="muted small">Not financial advice. Always verify on-chain yourself.</p>
      </footer>
    </div>
  );
}
