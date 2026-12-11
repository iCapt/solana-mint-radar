import { useCallback, useEffect, useState } from 'react';
import RadarBoard from './components/RadarBoard';
import TokenDetail from './components/TokenDetail';
import DailyBrief from './components/DailyBrief';
import { fetchNewPools, fetchTrendingPools } from './lib/coingecko';
import { buildVerdict } from './lib/verdict';
import type { DataSource, PoolEntry, TokenDetail as Detail } from './lib/types';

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

  const load = useCallback(async (t: Tab) => {
    setLoadingBoard(true);
    const result = t === 'new' ? await fetchNewPools() : await fetchTrendingPools();
    setEntries(result.entries);
    setSource(result.source);
    setBoardError(result.error);
    setLoadingBoard(false);
  }, []);

  useEffect(() => { void load(tab); }, [tab, load]);

  const select = useCallback(async (entry: PoolEntry) => {
    setDetail({ entry, verdict: null, loading: true, error: null });
    try {
      const verdict = await buildVerdict(entry);
      setDetail({ entry, verdict, loading: false, error: null });
    } catch (e) {
      setDetail({
        entry, verdict: null, loading: false,
        error: e instanceof Error ? e.message : 'verdict failed',
      });
    }
  }, []);

  return (
    <div className="app">
      <header>
        <h1>🛰️ Solana Mint Radar</h1>
        <p className="tagline">
          New Solana launches and free mints, audited by Agent Celine before anyone apes in.
          Read-only: no custody, no trading, no wallet needed.
        </p>
        <div className={`source-badge source-${source}`}>
          {SOURCE_LABEL[source]}
          {boardError && source === 'demo' ? ` (${boardError})` : ''}
        </div>
      </header>

      <DailyBrief entries={entries} />

      <nav className="tabs">
        <button className={tab === 'new' ? 'active' : ''} onClick={() => setTab('new')}>
          New pools
        </button>
        <button className={tab === 'trending' ? 'active' : ''} onClick={() => setTab('trending')}>
          Trending
        </button>
        <button onClick={() => void load(tab)}>↻ Refresh</button>
      </nav>

      {loadingBoard
        ? <p className="muted">Loading radar…</p>
        : (
          <RadarBoard
            entries={entries}
            selected={detail?.entry.poolAddress ?? null}
            onSelect={(e) => void select(e)}
          />
        )}

      {detail && <TokenDetail detail={detail} />}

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
