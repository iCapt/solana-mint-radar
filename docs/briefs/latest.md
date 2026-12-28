# Solana Mint Radar — daily brief 2026-12-28

Generated 2026-12-28T08:13:17.444Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
34 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$523.6k** across 34 newest pools
- Tradeable depth (liquidity ≥ $10k): **2** of 34
- Dust (liquidity < $1k): **11** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **2**
- Launches by DEX: pump-fun 28 · pumpswap 2 · meteora-damm-v2 1 · meteora-dbc 1 · moonit 1 · raydium-launchlab 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| UGR | pumpswap | 2m | $470.2k | $277.74M | $63.1k | 27/27 |
| WAR | pumpswap | 2m | $10.8k | $34.5k | $1.7k | 18/3 |
| FERSPE | pump-fun | 1m | $5.2k | $25.7k | $278 | 62/41 |
| DOGV | pump-fun | 1m | $5.2k | $13.3k | $85 | 31/25 |
| SHREK | pump-fun | 1m | $2.6k | $6.7k | $91 | 10/10 |

## Agent auto-audit

Agent auto-audited 2 deepest tradeable candidate(s): **0 GO · 1 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| UGR | **CAUTION** | 97/100 | Pool is 1 minutes old. | none | 0.0% | pass ($9.94 back) |
| WAR | **AVOID** | 63/100 | Sellability quote fails: Round-trip quote $10 USDC → token → USDC returned $0.01 (99.9% haircut, 1.00% price impact, 2 route hops). Quote only — no transaction was built or sent. | Top-10 holders over 60%; Sellability quote fails | 1.8% | fail ($0.01 back) |

## Agent read (grounded in verdict JSON)

- **UGR → CAUTION (97/100).** Dominant: Pool is 1 minutes old. No failed checks. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **WAR → AVOID (63/100).** Dominant: Sellability quote fails: Round-trip quote $10 USDC → token → USDC returned $0.01 (99.9% haircut, 1.00% price impact, 2 route hops). Quote only — no transaction was built or sent. Failed checks: holder-concentration, sellability. Unverified (blocks GO): metadata-mutability. Sellability: fail.

## Track record

Calls recorded to date: **40** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 1 survived (top pool ≥$10k), 1 faded (<$1k), 1 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **1** of 2 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-20 | beer | AVOID | 61 | $27.0k | $24.2k | survived |
| 2026-12-20 | Tucker28 | AVOID | 61 | $14.4k | $417 | faded |
| 2026-12-20 | TikTok US | CAUTION | 84 | $10.4k | $1.1k | in-between |
| 2026-12-21 | VIBE | AVOID | 53 | $24.4k | — | unknown |
| 2026-12-22 | oli | AVOID | 71 | $12.2k | — | unknown |
| 2026-12-22 | GOAT | AVOID | 71 | $10.8k | — | unknown |
| 2026-12-22 | XPAY | CAUTION | 82 | $10.3k | — | unknown |
| 2026-12-23 | ⏹️ | AVOID | 74 | $16.0k | — | unknown |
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

## Board read

Most of this board is not tradeable: 11 of 34 pools sit under
$1k liquidity or report no liquidity figure, and only 2 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
