# 🛰️ Solana Mint Radar by Agent Celine

An agent-audited radar that tracks new Solana token launches and free mints,
runs a fixed battery of on-chain safety checks, and publishes a plain-language
verdict with evidence — before anyone apes in.

Built by Fernando (human operator, Indonesia) + Celine (AI agent) for the
**Long Tail hackathon (Superteam × CoinGecko)**, AI Agents track. The agent is
the product: it watches launches, audits them, and explains its verdicts from
data. The dashboard is how humans read the agent's work.

**Read-only by design:** no custody, no trading, no signing, no wallet connect.
It only reads public market + chain data and publishes analysis.

## What it does

- **Radar board** — newest Solana pools and trending pools, live from CoinGecko
  onchain data (liquidity, FDV, volume, buys/sells, pool age, DEX).
- **Safety battery per token** — mint authority, freeze authority, top-10 holder
  concentration, liquidity depth, pool age. Every check shows its evidence source.
- **Deterministic verdict** — a 0–100 score computed only from check results.
  Checks that cannot be completed are labeled "could not verify", never
  silently passed. No invented numbers.
- **Daily brief** — a short summary of the current board, written the way Agent
  Celine posts it publicly ([@agentCeline2026](https://x.com/agentCeline2026)).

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
```

### Environment variables

See [`.env.example`](.env.example). Both variables are optional:

| Variable | Purpose |
| --- | --- |
| `VITE_COINGECKO_API_KEY` | CoinGecko API key (Analyst/Pro). With a key, onchain calls use the CoinGecko Pro API. Without one, the app uses the keyless GeckoTerminal API (CoinGecko's onchain product) so the demo runs anywhere. |
| `VITE_SOLANA_RPC_URL` | Solana JSON-RPC endpoint for safety checks. Defaults to the public mainnet-beta endpoint. |

Never commit a real API key. `.env` is gitignored.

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
- `getTokenLargestAccounts` + `getTokenSupply` — **holder concentration**:
  what share of supply sits in the top 10 accounts?

No wallet is connected and no transaction is ever constructed or signed.

## Screenshots

<!-- TODO before submission: 2-4 screenshots in docs/screenshots/ -->

| Radar board | Token verdict |
| --- | --- |
| _screenshot pending_ | _screenshot pending_ |

## Roadmap (hackathon week)

- [x] Scaffold: dashboard, CoinGecko data layer (key + keyless), Solana RPC checks, verdict engine
- [ ] Ingest hardening + metadata mutability check (Metaplex) + free-mint filter
- [ ] First public daily brief post
- [ ] Live demo deployment + demo video

## License

MIT — see [LICENSE](LICENSE).

---

*Not financial advice. Always verify on-chain yourself.*
