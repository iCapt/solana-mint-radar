# 🛰️ Solana Mint Radar by Agent Celine

An agent-audited radar that tracks new Solana token launches and free mints,
runs a fixed battery of on-chain safety checks, and publishes a plain-language
verdict with evidence — before anyone apes in.

Built by Fernando (human operator, Indonesia) + Celine (AI agent) for the
**Long Tail hackathon (Superteam × CoinGecko)**, AI Agents track. The agent is
the product: it watches launches, audits them, and explains its verdicts from
data. The dashboard is how humans read the agent's work.

**Live demo:** https://icapt.github.io/solana-mint-radar/ (keyless; GitHub Pages,
verified live 12 Dec 2026: 32 pools from 3 pages, agent run log rendering)

**Demo video:** script in [`docs/demo-video-script.md`](docs/demo-video-script.md)
(≤3 min); a 102-second slideshow cut exists locally and is uploaded with the
Superteam submission (binary, not in this repo).

**Read-only by design:** no custody, no trading, no signing, no wallet connect.
It only reads public market + chain data and publishes analysis.

## What it does

- **Radar board** — newest Solana pools and trending pools, live from CoinGecko
  onchain data (liquidity, FDV, volume, buys/sells, pool age, DEX). Ingest pulls
  3 pages per board with timeout/retry, dedupes overlapping pages, and drops
  rows that fail address/date/figure validation instead of repairing them.
- **Filters + red flags + agent triage** — preset depth bands (tradeable
  ≥ $10k / watch / dust), search, sorting, deterministic flag chips (dust
  liquidity, no exit route, FDV stretched vs liquidity, sell-heavy, no
  trades, under 10 minutes old), and a board triage label with its dominant
  reason. Board triage is **AUDIT FIRST / CAUTION / AVOID** — it never says
  GO before the on-chain battery runs.
- **Safety battery per token (11 checks, weights sum to 100)** — mint
  authority (15), freeze authority (5), Token-2022 extensions (10: permanent
  delegate / non-transferable / frozen default / active transfer hook fail;
  transfer-fee and mint-close authorities warn), Metaplex metadata
  mutability (5), top-10 holder concentration excluding pool/program escrow
  accounts (10, raw figure also shown), liquidity depth (10), pool age (5),
  exit cost (10), LP locked share via Rugcheck public summary (10,
  third-party figure labeled as such), and Jupiter sellability round trip
  (20). Every check shows its evidence source.
- **GO / CAUTION / AVOID decision** — BoltBook-style operator verdict with a
  0–100 score, dominant reason, and an explicit kill-criteria panel (mint
  authority active, freeze authority active, top-10 over 60%, no practical
  exit, $100 exit haircut over 25%, sellability failure). GO is strict:
  score ≥80, no unknown/failed check, pool age ≥10 minutes, zero triggered
  kill criteria, and a passing sellability round trip. Unknown checks are
  labeled "could not verify", never silently passed.
- **Exit-cost estimator** — estimated slippage haircut and proceeds for
  $25 / $100 / $500 exits from pool reserve (constant-product approximation,
  labeled as slippage-only, excluding pool fee and gas). Dust pools are
  labeled "no practical exit route".
- **Sellability round trip (quote only)** — Jupiter quotes $10 USDC → token,
  then selling exactly that amount back → USDC. The round-trip haircut is
  independent of the board's reported price. No swap transaction is
  requested, built, signed, or sent; no wallet is involved.
- **Autonomous agent scan** — after a live board loads, the agent audits the
  deepest tradeable candidates itself (max 3, one per mint, sequential for
  rate limits) and shows GO / CAUTION / AVOID decisions with dominant
  reasons in the Agent run log: Observe → Triage → Audit → Decide → Publish.
- **CoinGecko token info in the detail view** — clicking a token fetches
  `GET /networks/solana/tokens/{address}` alongside the on-chain verdict:
  name/symbol, decimals, total supply, reserve across all pools, market cap,
  top-pool count, and CoinGecko listing link when listed. Production uses the
  keyless GeckoTerminal route; the Analyst key never enters the bundle.
  Unavailable info is labeled as such and never blocks the verdict.
- **Scheduled agent brief + track record** — a GitHub Actions cron
  (`.github/workflows/agent-brief.yml`, daily 09:17 WITA, no secrets) runs
  `npm run brief`: same agent engine imported from `src/lib`, decision table,
  grounded agent read (every sentence cites check ids/numbers from the
  verdict JSON; deterministic template, no LLM), append-only
  `docs/track-record.jsonl`, and prospective re-evaluation of calls older
  than 20h (survived ≥$10k top-pool liquidity vs faded <$1k, hard errors
  reported, never hidden).
- **Historical sanity check** — `node scripts/backtest.mjs` audits 25
  well-known tokens with labels computed from today's objective liquidity/
  volume state (`docs/backtest.md`). Honestly labeled: cross-sectional
  separation proof, not a predictive backtest.

## Setup

Requires Node.js 20+.

```bash
git clone https://github.com/iCapt/solana-mint-radar.git
cd solana-mint-radar
npm install
cp .env.example .env   # optional — the demo runs keyless without it
npm run dev            # http://localhost:5173
```

Production build:

```bash
npm run build
npm run preview
npm test   # 28 unit tests: verdict/decision/kill criteria, exit estimator, sellability parser, candidate selection, board filter/flags, CoinGecko parsers
```

### Environment variables

See [`.env.example`](.env.example). Both variables are optional:

| Variable | Purpose |
| --- | --- |
| `VITE_COINGECKO_API_KEY` | CoinGecko API key (Analyst/Pro). With a key, onchain calls use the CoinGecko Pro API. Without one, the app uses the keyless GeckoTerminal API (CoinGecko's onchain product) so the demo runs anywhere. |
| `VITE_SOLANA_RPC_URL` | Solana JSON-RPC endpoint for safety checks. Defaults to the public mainnet-beta endpoint. |

Never commit a real API key. `.env` is gitignored. Note: any `VITE_*` value is embedded in a production bundle, so the CoinGecko key is used in local dev only — production builds always use the keyless GeckoTerminal route.

## How CoinGecko API is used

CoinGecko data is the core of the product — the radar board, the liquidity
check, and the daily brief are all derived from it:

- **New pools** — `GET /networks/solana/new_pools` (newest Solana launches)
- **Trending pools** — `GET /networks/solana/trending_pools`
- **Token info** — `GET /networks/solana/tokens/{address}`

With an Analyst/Pro key these calls go to
`https://pro-api.coingecko.com/api/v3/onchain/...` with the `x-cg-pro-api-key`
header. Without a key, the same paths are served keyless by GeckoTerminal
(`https://api.geckoterminal.com/api/v2/...`), CoinGecko's onchain API, so
judges can run the demo with zero setup. If the live fetch fails, the UI shows
clearly-labeled demo data instead of a blank page.

Data by [CoinGecko](https://www.coingecko.com).

## How Solana is used

Every verdict is grounded in live Solana account data, read via JSON-RPC
(read-only methods only):

- `getAccountInfo` (jsonParsed) on the mint account — **mint authority** and
  **freeze authority** status: can supply be inflated? Can holders be frozen?
- `getTokenLargestAccounts` + `getMultipleAccounts` + `getTokenSupply` —
  **holder concentration ex-pool**: largest accounts are classified by owner
  (system-account owner = wallet; PDA/program owner = pool escrow, excluded
  with the raw figure also reported).
- Mint account owner + parsed extensions — **Token-2022 risk**: permanent
  delegate, non-transferable, frozen default state, active transfer hook.
- Rugcheck public summary — **LP locked share** (third-party, labeled).
- `getAccountInfo` (base64) on the Metaplex metadata PDA, derived locally
  (SHA-256 + ed25519 off-curve test, no dependency) and parsed in-browser —
  **metadata mutability**: can name/symbol/URI still be rewritten?

Sellability uses Jupiter's quote API only (`lite-api.jup.ag/swap/v1/quote`,
$10 USDC → token → USDC round trip). No wallet is connected and no
transaction is ever constructed or signed.

## Screenshots

Live board verified at the demo link above (12 Dec 2026). Final live-data
screenshots are captured from the deployed demo for the submission form; the
preview below is the same UI on clearly-labeled demo data (offline fallback),
kept honest rather than presented as live.

| Radar board (demo-data preview) | Live demo |
| --- | --- |
| ![Radar board preview on labeled demo data](docs/screenshots/preview-demo-data.png) | https://icapt.github.io/solana-mint-radar/ |

## Roadmap (hackathon week)

- [x] Scaffold: dashboard, CoinGecko data layer (key + keyless), Solana RPC checks, verdict engine
- [x] Ingest hardening (3-page dedupe, retry/timeout, row validation) + Metaplex
      metadata mutability check + depth-band filter with red-flag chips
- [x] First daily brief generated from live data (`docs/briefs/2026-12-12.md`,
      regenerate with `npm run brief`)
- [x] Agent run log panel (Observe → Triage → Audit → Decide → Publish)
      + demo video script (`docs/demo-video-script.md`)
- [x] CoinGecko token info in detail view (keyless-safe) + unit test suite
      + agent panel evidence/metrics
- [x] BoltBook-style operator layer: GO/CAUTION/AVOID + dominant reason,
      kill-criteria panel, no-exit label, exit-cost estimator, Jupiter
      quote-only sellability round trip, autonomous top-3 agent scan in the
      UI, and agent brief published locally (`docs/briefs/latest.md`)
- [x] Token-2022 extension check, holder concentration ex-pool, LP lock,
      scheduled agent brief (GitHub Actions cron) + track record with
      prospective scoring, historical sanity check (`docs/backtest.md`)
- [x] Live demo deployment (GitHub Pages, verified live 12 Dec 2026) +
      102-second demo video cut + submission checklist
      (`docs/submission-checklist.md`); final live-data screenshots captured
      from the deployed demo for the submission form

## License

MIT — see [LICENSE](LICENSE).

---

*Not financial advice. Always verify on-chain yourself.*
