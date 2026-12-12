#!/usr/bin/env node
/**
 * Historical sanity check (NOT a predictive backtest).
 * 25 well-known Solana tokens, purposively selected, frozen before scoring.
 * Label is computed from today's objective state (top-pool liquidity +
 * 24h volume): survived-liquid / dead-or-illiquid / grey. The radar then
 * audits each token with today's data too, so this only proves the engine
 * separates liquid survivors from dead tokens cross-sectionally — it does
 * NOT prove it predicts new launches. Prospective proof is the track
 * record (docs/track-record.jsonl) scored after 20h+ in the daily brief.
 * Usage: node scripts/backtest.mjs
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildVerdict } from '../src/lib/verdict.ts';

const TOKENS = [
  ['BONK','DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'],['WIF','EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm'],
  ['POPCAT','7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr'],['BOME','ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82'],
  ['MEW','MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5'],['MOODENG','ED5nyyWEzpPPiWimP8vYm7sD7TD3LAt3Q3gRTWHzPJBY'],
  ['FARTCOIN','9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump'],['PNUT','2qEHjDLDLbuBgRYvsxhc5D6uDWAivNFZGan56P1tpump'],
  ['CHILLGUY','Df6yfrKC8kZE3KNkrHERKzAetSxbrWeniQfyJY4Jpump'],['TRUMP','6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN'],
  ['SAMO','7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU'],['WEN','WENWENvqqNya429ubCdR81ZmD69brwQaaBYY6p3LCpk'],
  ['LIBRA','Bo9jh3wsmcC2AjakLWzNmKJ3SgtZmXEcSaW7L2FAvUsU'],['HAWK','HAWKThXRcNL9ZGZKqgUXLm4W8tnRZ7U6MVdEepSutj34'],
  ['JENNER','4GJ3TCt5mTgQT5BRKb14AkjddpFQqKVfphxzS3t4foZ9'],['JASON','6SUryVEuDz5hqAxab6QrGfbzWvjN8dC7m29ezSvDpump'],
  ['SLOTH','HQ7DaoiUxzC2K1Dr7KXRHccNtXvEYgNvoUextXe8dmBh'],['TREMP','FU1q8vJpZNUrmqsciSjp8bAKKidGsLmouB8CBdf8TKQv'],
  ['MOTHER','3S8qX1MsMqRbiwKg2cQyx7nis1oHMgaCuc9c4VfvVdPN'],['ENRON','BktHEAc2WS8TQi2vmavn1rA4L1WJuwF3Vkk3DnwwARti'],
  ['AI16Z-old','HeLp6NuQkmYB4pYWo2zYs22mESHXPQYzXbB8n4V98jwC'],['MELANIA','FUAfBo2jgks6gB4Z4LfZkqSZgzNucisEHqnNebaRxM1P'],
  ['DADDY','4Cnk9EPnW5ixfLZatCPJjDB1PUtcRpVVgTQukm9epump'],['SLERF','7BgBvyjrZX1YKz4oh9mjb8ZScatkkwb8DzFx7LoiVkM3'],
  ['GOAT','CzLSujWBLFsSjncfkh59rUFqvafWcY5tzedWJSuypump'],
];
const BASE = 'https://api.geckoterminal.com/api/v2';
const num = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function topPool(mint) {
  const res = await fetch(`${BASE}/networks/solana/tokens/${mint}/pools?page=1`,
    { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`GeckoTerminal ${res.status}`);
  const json = await res.json();
  const pools = (json.data ?? []).map((p) => ({
    poolAddress: p.attributes?.address, liquidityUsd: num(p.attributes?.reserve_in_usd),
    volume24hUsd: num(p.attributes?.volume_usd?.h24), fdvUsd: num(p.attributes?.fdv_usd),
    createdAt: p.attributes?.pool_created_at, dex: p.relationships?.dex?.data?.id ?? 'unknown',
    buys24h: num(p.attributes?.transactions?.h24?.buys), sells24h: num(p.attributes?.transactions?.h24?.sells),
    priceUsd: num(p.attributes?.base_token_price_usd),
  })).filter((p) => p.poolAddress);
  pools.sort((a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0));
  return { top: pools[0] ?? null, totalLiquidity: pools.reduce((s, p) => s + (p.liquidityUsd ?? 0), 0) };
}
function label(top, total) {
  if (!top || total < 5_000) return 'dead-or-illiquid';
  if (total >= 50_000 && (top.liquidityUsd ?? 0) >= 25_000 && (top.volume24hUsd ?? 0) >= 10_000) return 'survived-liquid';
  if (total < 5_000 || ((top.volume24hUsd ?? 0) < 500 && total < 50_000)) return 'dead-or-illiquid';
  return 'grey';
}
const rows = [];
for (const [symbol, mint] of TOKENS) {
  try {
    const { top, totalLiquidity } = await topPool(mint);
    const lab = label(top, totalLiquidity);
    const entry = {
      poolAddress: top?.poolAddress ?? mint, tokenAddress: mint, name: symbol, symbol,
      dex: top?.dex ?? 'unknown', createdAt: top?.createdAt ?? new Date(Date.now() - 86400e3).toISOString(),
      priceUsd: top?.priceUsd ?? null, fdvUsd: top?.fdvUsd ?? null, marketCapUsd: null,
      liquidityUsd: top?.liquidityUsd ?? 0, volume24hUsd: top?.volume24hUsd ?? null,
      priceChange24hPct: null, buys24h: top?.buys24h ?? null, sells24h: top?.sells24h ?? null,
      source: 'geckoterminal-keyless',
    };
    const verdict = await buildVerdict(entry);
    rows.push({ symbol, mint, label: lab, totalLiquidity, topLiquidity: top?.liquidityUsd ?? 0,
      volume24h: top?.volume24hUsd ?? null, decision: verdict.decision, score: verdict.score,
      dominantReason: verdict.dominantReason });
    console.log(symbol, lab, verdict.decision, verdict.score);
  } catch (e) {
    rows.push({ symbol, mint, label: 'unknown', decision: 'ERROR', score: null, dominantReason: e.message });
    console.log(symbol, 'ERROR', e.message);
  }
  await sleep(1200); // public RPC / GT rate limits
}
const decisive = rows.filter((r) => r.label === 'survived-liquid' || r.label === 'dead-or-illiquid');
const hardErrors = decisive.filter((r) =>
  (r.decision === 'GO' && r.label === 'dead-or-illiquid') ||
  (r.decision === 'AVOID' && r.label === 'survived-liquid'));
const survived = decisive.filter((r) => r.label === 'survived-liquid');
const dead = decisive.filter((r) => r.label === 'dead-or-illiquid');
const mean = (a) => a.length ? (a.reduce((s, r) => s + (r.score ?? 0), 0) / a.length).toFixed(1) : '—';
const usd = (v) => v === null || v === undefined ? '—' : `$${Math.round(v).toLocaleString('en-US')}`;
const md = `# Historical sanity check — ${new Date().toISOString().slice(0, 10)}

**This is not a predictive backtest.** ${rows.length} well-known Solana tokens were
purposively selected and frozen before scoring. Labels are computed from
today's objective state (total pool liquidity + top-pool liquidity + 24h
volume via keyless GeckoTerminal), and the radar audits with today's data
too, so separation is partly tautological. It proves the 11-check engine
distinguishes liquid survivors from dead/illiquid tokens cross-sectionally
and surfaces grey cases honestly. Predictive proof accumulates in
\`docs/track-record.jsonl\`, scored prospectively in the daily brief.

Label rule: survived-liquid = total liquidity ≥$50k, top pool ≥$25k,
24h volume ≥$10k. Dead-or-illiquid = total <$5k (or <$50k with <$500
volume). Everything else is grey and reported, never dropped.

## Result

- Tokens: ${rows.length} · survived-liquid ${survived.length} · dead-or-illiquid ${dead.length} · grey ${rows.filter((r) => r.label === 'grey').length} · unknown/error ${rows.filter((r) => r.label === 'unknown').length}
- Mean score: survived ${mean(survived)} vs dead ${mean(dead)}
- Hard errors (GO on dead / AVOID on survived): **${hardErrors.length}** of ${decisive.length} decisive
- Decisions on survived: ${['GO','CAUTION','AVOID'].map((d) => `${survived.filter((r) => r.decision === d).length} ${d}`).join(' · ')}
- Decisions on dead: ${['GO','CAUTION','AVOID'].map((d) => `${dead.filter((r) => r.decision === d).length} ${d}`).join(' · ')}

CAUTION is the honest default for famous-but-concentrated or
mutable-metadata tokens; GO is deliberately rare.

| Token | Label | Total liquidity | Vol 24h | Decision | Score | Dominant reason |
| --- | --- | --- | --- | --- | --- | --- |
${rows.map((r) => `| ${r.symbol} | ${r.label} | ${usd(r.totalLiquidity)} | ${usd(r.volume24h)} | ${r.decision} | ${r.score ?? '—'} | ${String(r.dominantReason).replace(/[|\r\n]/g, ' ')} |`).join('\n')}

Generated by \`scripts/backtest.mjs\` on ${new Date().toISOString()}. Read-only, not financial advice.
`;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
await mkdir(join(root, 'docs'), { recursive: true });
await writeFile(join(root, 'docs', 'backtest.md'), md);
console.log(md.split('\n').slice(0, 30).join('\n'));
