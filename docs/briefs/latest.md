# Solana Mint Radar — daily brief 2026-12-31

Generated 2026-12-31T07:58:32.741Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
23 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$41.8k** across 23 newest pools
- Tradeable depth (liquidity ≥ $10k): **1** of 23
- Dust (liquidity < $1k): **9** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 21 · meteora-damm-v2 1 · pumpswap 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| UGR | pumpswap | 2m | $14.2k | $649.1k | $9.5k | 172/26 |
| RUKIUX | pump-fun | 2m | $4.5k | $50.9k | $264 | 31/21 |
| SAVPIR | pump-fun | 1m | $2.5k | $3.9k | $35 | 1/0 |
| FLONKU | pump-fun | 2m | $2.4k | $7.7k | $46 | 20/16 |
| SHINYPIZ | pump-fun | 2m | $2.1k | $4.4k | $20 | 10/5 |

## Agent auto-audit

Agent auto-audited 1 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| UGR | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.4% | pass ($9.91 back) |

## Agent read (grounded in verdict JSON)

- **UGR → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **45** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 1 survived (top pool ≥$10k), 1 faded (<$1k), 1 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **1** of 2 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-22 | XPAY | CAUTION | 82 | $10.3k | $1.2k | in-between |
| 2026-12-23 | ⏹️ | AVOID | 74 | $16.0k | $0 | faded |
| 2026-12-24 | USCD | AVOID | 73 | $501.1k | $497.7k | survived |
| 2026-12-24 | FCR | CAUTION | 97 | $96.0k | — | unknown |
| 2026-12-24 | 爱 | AVOID | 71 | $24.0k | — | unknown |
| 2026-12-25 | INITIALS | AVOID | 74 | $36.7k | — | unknown |
| 2026-12-25 | doge2099 | AVOID | 71 | $17.6k | — | unknown |
| 2026-12-25 | sol | AVOID | 71 | $17.5k | — | unknown |
| 2026-12-26 | 安娜 | AVOID | 74 | $24.2k | — | unknown |
| 2026-12-26 | 7ZKORE | AVOID | 71 | $22.2k | — | unknown |
| 2026-12-26 | CUBA | AVOID | 71 | $17.1k | — | unknown |
| 2026-12-27 | UGR | CAUTION | 97 | $362.2k | — | unknown |
| 2026-12-27 | ETF500 | AVOID | 71 | $29.0k | — | unknown |
| 2026-12-27 | ZECT | AVOID | 61 | $23.4k | — | unknown |
| 2026-12-28 | UGR | CAUTION | 97 | $470.2k | — | unknown |
| 2026-12-28 | WAR | AVOID | 63 | $10.8k | — | unknown |
| 2026-12-29 | FCR | AVOID | 75 | $79.6k | — | unknown |
| 2026-12-29 | MOLLOP | AVOID | 71 | $22.5k | — | unknown |
| 2026-12-29 | PAMP | AVOID | 74 | $13.2k | — | unknown |
| 2026-12-30 | 安小队 | AVOID | 63 | $13.3k | — | unknown |

## Board read

Most of this board is not tradeable: 9 of 23 pools sit under
$1k liquidity or report no liquidity figure, and only 1 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
