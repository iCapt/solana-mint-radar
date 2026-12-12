#!/usr/bin/env node
/**
 * First-brief generator: pulls the newest Solana pools from the keyless
 * GeckoTerminal API (CoinGecko's onchain product), computes the board
 * stats with the same thresholds the dashboard uses, and writes a dated
 * brief to docs/briefs/. Every number is computed from the fetched rows;
 * the fetch timestamp and row count are printed in the brief itself.
 *
 * The agent then auto-audits the deepest tradeable candidates (max 3,
 * sequential) with the exact verdict engine the dashboard uses — imported
 * from src/lib, not duplicated — including kill criteria, exit-cost
 * estimate, and a Jupiter quote-only sellability check. Decisions are
 * GO / CAUTION / AVOID with the dominant reason. Publishes locally to
 * docs/briefs/YYYY-MM-DD.md and docs/briefs/latest.md.
 *
 * Usage: node scripts/daily-brief.mjs [--pages 2] [--audit-top 3] [--no-audit]
 */
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectAgentCandidates } from '../src/lib/audit.ts';
import { buildVerdict } from '../src/lib/verdict.ts';

const pagesArg = process.argv.indexOf('--pages');
const PAGES = pagesArg >= 0 ? Math.max(1, Math.min(5, Number(process.argv[pagesArg + 1]) || 2)) : 2;
const auditArg = process.argv.indexOf('--audit-top');
const AUDIT_TOP = process.argv.includes('--no-audit')
  ? 0
  : auditArg >= 0 ? Math.max(0, Math.min(5, Number(process.argv[auditArg + 1]) || 3)) : 3;
const BASE = 'https://api.geckoterminal.com/api/v2';
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const num = (v) => {
  const n = typeof v === 'number' ? v
    : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const pct = (v) => {
  const n = typeof v === 'number' ? v
    : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};
const usd = (v) => (v === null ? '—' : v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(1)}k` : `$${v.toFixed(0)}`);

async function fetchPage(page) {
  const res = await fetch(`${BASE}/networks/solana/new_pools?page=${page}`, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`GeckoTerminal ${res.status} on page ${page}`);
  return res.json();
}

function parse(json) {
  const out = [];
  for (const p of json.data ?? []) {
    const a = p.attributes ?? {};
    const rel = p.relationships ?? {};
    const token = String(rel.base_token?.data?.id ?? '').replace(/^solana_/, '');
    if (!BASE58.test(a.address ?? '') || !BASE58.test(token)) continue;
    const created = new Date(a.pool_created_at ?? '');
    if (Number.isNaN(created.getTime()) || created.getTime() > Date.now() + 5 * 60_000) continue;
    const symbol = String(a.name ?? 'Unknown / SOL').split('/')[0].trim().slice(0, 24) || 'UNKNOWN';
    out.push({
      // PoolEntry shape (src/lib/types.ts) so the shared verdict engine runs as-is.
      poolAddress: a.address,
      tokenAddress: token,
      name: symbol,
      symbol,
      dex: typeof rel.dex?.data?.id === 'string' ? rel.dex.data.id : 'unknown',
      createdAt: created.toISOString(),
      priceUsd: num(a.base_token_price_usd),
      fdvUsd: num(a.fdv_usd),
      marketCapUsd: num(a.market_cap_usd),
      liquidityUsd: num(a.reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      priceChange24hPct: pct(a.price_change_percentage?.h24),
      buys24h: num(a.transactions?.h24?.buys),
      sells24h: num(a.transactions?.h24?.sells),
      source: 'geckoterminal-keyless',
    });
  }
  return out;
}

const byPool = new Map();
let pagesLoaded = 0;
for (let page = 1; page <= PAGES; page++) {
  try {
    for (const e of parse(await fetchPage(page))) {
      if (!byPool.has(e.poolAddress)) byPool.set(e.poolAddress, e);
    }
    pagesLoaded++;
  } catch (err) {
    if (pagesLoaded === 0) throw err;
    console.error(`page ${page} failed (${err.message}); continuing with ${pagesLoaded} page(s)`);
    break;
  }
}
const entries = [...byPool.values()];
if (entries.length === 0) throw new Error('no usable pools returned');

const now = new Date();
const totalLiq = entries.reduce((s, e) => s + (e.liquidityUsd ?? 0), 0);
const dust = entries.filter((e) => (e.liquidityUsd ?? 0) < 1_000);
const tradeable = entries.filter((e) => (e.liquidityUsd ?? 0) >= 10_000);
const stretched = entries.filter(
  (e) => e.liquidityUsd > 0 && e.fdvUsd !== null && e.fdvUsd / e.liquidityUsd > 50,
);
const dexes = new Map();
for (const e of entries) dexes.set(e.dex, (dexes.get(e.dex) ?? 0) + 1);
const dexLine = [...dexes.entries()].sort((a, b) => b[1] - a[1])
  .map(([d, n]) => `${d} ${n}`).join(' · ');
const deepest = [...entries].sort((a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0)).slice(0, 5);
const ageMin = (e) => Math.max(0, Math.round((now - new Date(e.createdAt)) / 60_000));

const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(now); // WITA date, not UTC
const esc = (s) => String(s).replace(/[|\r\n]/g, ' '); // token names are attacker-controlled

// Autonomous agent scan: deepest tradeable candidates, sequential audits
// with the dashboard's own verdict engine. A failed audit is reported as
// failed, never replaced with a guessed decision.
let candidates = selectAgentCandidates(entries, AUDIT_TOP);
let candidateNote = 'deepest tradeable candidate(s)';
if (candidates.length === 0 && AUDIT_TOP > 0) {
  // Still audit the deepest pools so the track record accrues scored calls;
  // liquidity/exit checks will fail them honestly, GO stays impossible.
  const seen = new Set();
  candidates = [...entries].sort((a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0))
    .filter((e) => !seen.has(e.tokenAddress) && seen.add(e.tokenAddress)).slice(0, AUDIT_TOP);
  candidateNote = 'deepest candidate(s) — none cleared the $10k tradeable bar, audited for the track record';
}
const audits = [];
for (const entry of candidates) {
  try {
    audits.push({ entry, verdict: await buildVerdict(entry) });
  } catch (err) {
    audits.push({ entry, verdict: null, error: err instanceof Error ? err.message : 'audit failed' });
  }
}
const decisionCounts = ['GO', 'CAUTION', 'AVOID']
  .map((d) => `${audits.filter((a) => a.verdict?.decision === d).length} ${d}`).join(' · ');
const auditSection = AUDIT_TOP === 0
  ? 'Agent auto-audit disabled for this run (--no-audit).'
  : candidates.length === 0
    ? 'No candidate cleared the $10k tradeable bar, so the agent audited nothing. Dust is never promoted to fill the slate.'
    : [
        `Agent auto-audited ${audits.length} ${candidateNote}: **${decisionCounts}**.`,
        'GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.',
        '',
        '| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |',
        '| --- | --- | --- | --- | --- | --- | --- |',
        ...audits.map(({ entry, verdict, error }) => {
          if (!verdict) return `| ${esc(entry.symbol)} | AUDIT FAILED | — | ${esc(error)} | — | — | — |`;
          const kills = verdict.killCriteria.filter((k) => k.status === 'triggered')
            .map((k) => k.label).join('; ') || 'none';
          const exit100 = verdict.exitEstimate?.rows.find((r) => r.positionUsd === 100);
          const sell = verdict.sellability
            ? `${verdict.sellability.status}${verdict.sellability.quotedProceedsUsd === null ? '' : ` ($${verdict.sellability.quotedProceedsUsd.toFixed(2)} back)`}`
            : 'unknown';
          return `| ${esc(entry.symbol)} | **${verdict.decision}** | ${verdict.score}/100 | ${esc(verdict.dominantReason)} | ${esc(kills)} | ${exit100 ? `${exit100.costPct.toFixed(1)}%` : '—'} | ${sell} |`;
        }),
      ].join('\n');
// --- Track record: append today's decisions, re-evaluate old calls ---
const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const trackFile = join(rootDir, 'docs', 'track-record.jsonl');
let priorCalls = [];
try {
  priorCalls = (await readFile(trackFile, 'utf8')).split('\n').filter(Boolean)
    .map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
} catch { /* first run */ }
const todayKey = new Set(priorCalls.filter((c) => c.date === date).map((c) => c.tokenAddress));
const newCalls = audits.filter((a) => a.verdict && !todayKey.has(a.entry.tokenAddress)).map((a) => ({
  date, at: now.toISOString(), symbol: a.entry.symbol, tokenAddress: a.entry.tokenAddress,
  decision: a.verdict.decision, score: a.verdict.score,
  liquidityUsd: a.entry.liquidityUsd, dominantReason: a.verdict.dominantReason,
}));
if (newCalls.length) {
  await mkdir(join(rootDir, 'docs'), { recursive: true });
  await appendFile(trackFile, newCalls.map((c) => JSON.stringify(c)).join('\n') + '\n');
}
// Outcome check for calls at least 20h old: current top-pool liquidity via
// GeckoTerminal. survived >=$10k, faded <$1k, else in-between/unknown.
async function currentLiquidity(token) {
  try {
    const res = await fetch(`${BASE}/networks/solana/tokens/${token}/pools?page=1`,
      { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    const json = await res.json();
    const liqs = (json.data ?? []).map((p) => num(p.attributes?.reserve_in_usd)).filter((v) => v !== null);
    return liqs.length ? Math.max(...liqs) : 0;
  } catch { return null; }
}
const mature = priorCalls.filter((c) => now - new Date(c.at) > 20 * 3600_000).slice(-20);
const evaluated = [];
for (const c of mature) {
  const liq = await currentLiquidity(c.tokenAddress);
  evaluated.push({ ...c, nowLiquidityUsd: liq,
    outcome: liq === null ? 'unknown' : liq >= 10_000 ? 'survived' : liq < 1_000 ? 'faded' : 'in-between' });
}
const known = evaluated.filter((e) => e.outcome === 'survived' || e.outcome === 'faded');
// A call is "right" if GO/CAUTION on survived, or AVOID/CAUTION on faded.
// CAUTION is deliberately weak, so GO-on-faded and AVOID-on-survived are the
// only hard errors; report them separately instead of inflating accuracy.
const hardErrors = known.filter((e) =>
  (e.decision === 'GO' && e.outcome === 'faded') || (e.decision === 'AVOID' && e.outcome === 'survived'));
const trackSection = [
  `Calls recorded to date: **${priorCalls.length + newCalls.length}** (docs/track-record.jsonl, append-only).`,
  mature.length === 0
    ? 'No call is old enough (>20h) to re-evaluate yet; outcomes will be scored here, not hidden.'
    : `Re-evaluated ${evaluated.length} mature call(s): ${evaluated.filter((e) => e.outcome === 'survived').length} survived (top pool ≥$10k), ${evaluated.filter((e) => e.outcome === 'faded').length} faded (<$1k), ${evaluated.filter((e) => e.outcome === 'in-between').length} in-between, ${evaluated.filter((e) => e.outcome === 'unknown').length} unknown. Hard errors (GO on faded / AVOID on survived): **${hardErrors.length}** of ${known.length} decisive outcomes.`,
  ...(evaluated.length ? ['', '| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |', '| --- | --- | --- | --- | --- | --- | --- |',
    ...evaluated.map((e) => `| ${e.date} | ${esc(e.symbol)} | ${e.decision} | ${e.score} | ${usd(e.liquidityUsd)} | ${e.nowLiquidityUsd === null ? '—' : usd(e.nowLiquidityUsd)} | ${e.outcome} |`)] : []),
].join('\n');
// Grounded agent read: every sentence cites a check id / number from the
// verdict JSON above. Deterministic template, no LLM, nothing invented.
const groundedRead = audits.filter((a) => a.verdict).map((a) => {
  const v = a.verdict;
  const fails = v.checks.filter((c) => c.status === 'fail').map((c) => c.id);
  const unknowns = v.checks.filter((c) => c.status === 'unknown').map((c) => c.id);
  return `- **${esc(a.entry.symbol)} → ${v.decision} (${v.score}/100).** Dominant: ${esc(v.dominantReason)}` +
    `${fails.length ? ` Failed checks: ${fails.join(', ')}.` : ' No failed checks.'}` +
    `${unknowns.length ? ` Unverified (blocks GO): ${unknowns.join(', ')}.` : ''}` +
    ` Sellability: ${v.sellability?.status ?? 'unknown'}.`;
}).join('\n') || '- No audit ran this cycle, so no agent read is claimed.';

const brief = `# Solana Mint Radar — daily brief ${date}

Generated ${now.toISOString()} by \`scripts/daily-brief.mjs\` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, ${pagesLoaded}/${PAGES} page(s),
${entries.length} unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **${usd(totalLiq)}** across ${entries.length} newest pools
- Tradeable depth (liquidity ≥ $10k): **${tradeable.length}** of ${entries.length}
- Dust (liquidity < $1k): **${dust.length}** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **${stretched.length}**
- Launches by DEX: ${dexLine}

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
${deepest.map((e) => `| ${esc(e.symbol)} | ${esc(e.dex)} | ${ageMin(e)}m | ${usd(e.liquidityUsd)} | ${usd(e.fdvUsd)} | ${usd(e.volume24hUsd)} | ${e.buys24h ?? '—'}/${e.sells24h ?? '—'} |`).join('\n')}

## Agent auto-audit

${auditSection}

## Agent read (grounded in verdict JSON)

${groundedRead}

## Track record

${trackSection}

## Board read

Most of this board is not tradeable: ${dust.length} of ${entries.length} pools sit under
$1k liquidity or report no liquidity figure, and only ${tradeable.length} clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
`;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'docs', 'briefs');
await mkdir(dir, { recursive: true });
const file = join(dir, `${date}.md`);
await writeFile(file, brief);
await writeFile(join(dir, 'latest.md'), brief);
console.log(brief);
console.log(`written: docs/briefs/${date}.md + docs/briefs/latest.md (${entries.length} pools, ${PAGES} pages, ${audits.length} auto-audits)`);
