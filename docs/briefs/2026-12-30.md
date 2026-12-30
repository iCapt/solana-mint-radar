# Solana Mint Radar — daily brief 2026-12-30

Generated 2026-12-30T07:57:22.841Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
31 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$31.7k** across 31 newest pools
- Tradeable depth (liquidity ≥ $10k): **1** of 31
- Dust (liquidity < $1k): **25** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **2**
- Launches by DEX: pump-fun 27 · pumpswap 2 · meteora-damm-v2 1 · meteora-dbc 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| 安小队 | pumpswap | 2m | $13.3k | $69.4k | $5.3k | 125/45 |
| JUMP | pump-fun | 1m | $3.1k | $9.5k | $56 | 10/4 |
| GOAT | pump-fun | 1m | $1.8k | $2.2k | $2.7k | 21/34 |
| hairbrush | pump-fun | 1m | $1.7k | $776 | $260 | 45/36 |
| CHAROC | pump-fun | 1m | $1.5k | $3.9k | $36 | 3/2 |

## Agent auto-audit

Agent auto-audited 1 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| 安小队 | **AVOID** | 63/100 | Sellability quote fails: Round-trip quote $10 USDC → token → USDC returned $0.00 (100.0% haircut, 0.28% price impact, 2 route hops). Quote only — no transaction was built or sent. | Top-10 holders over 60%; Sellability quote fails | 1.5% | fail ($0.00 back) |

## Agent read (grounded in verdict JSON)

- **安小队 → AVOID (63/100).** Dominant: Sellability quote fails: Round-trip quote $10 USDC → token → USDC returned $0.00 (100.0% haircut, 0.28% price impact, 2 route hops). Quote only — no transaction was built or sent. Failed checks: holder-concentration, sellability. Unverified (blocks GO): metadata-mutability. Sellability: fail.

## Track record

Calls recorded to date: **44** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 2 faded (<$1k), 1 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 2 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-22 | GOAT | AVOID | 71 | $10.8k | $0 | faded |
| 2026-12-22 | XPAY | CAUTION | 82 | $10.3k | $1.2k | in-between |
| 2026-12-23 | ⏹️ | AVOID | 74 | $16.0k | $0 | faded |
| 2026-12-24 | USCD | AVOID | 73 | $501.1k | — | unknown |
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

## Board read

Most of this board is not tradeable: 25 of 31 pools sit under
$1k liquidity or report no liquidity figure, and only 1 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
