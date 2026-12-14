# Solana Mint Radar — daily brief 2026-12-14

Generated 2026-12-14T15:43:24.103Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$71.4k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **1** of 40
- Dust (liquidity < $1k): **12** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 36 · meteora-dbc 2 · pumpswap 1 · meteora-damm-v2 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| STEVE | meteora-damm-v2 | 2m | $24.2k | $13.1k | $14.4k | 89/34 |
| DOOB | pump-fun | 2m | $3.8k | $9.6k | $36 | 9/3 |
| PepeVE | pump-fun | 1m | $3.6k | $9.3k | $71 | 14/8 |
| fg | pump-fun | 2m | $2.9k | $7.3k | $108 | 21/11 |
| CAT | pump-fun | 1m | $2.2k | $3.3k | $6 | 5/2 |

## Agent auto-audit

Agent auto-audited 1 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| STEVE | **AVOID** | 55/100 | Sellability quote fails: No Jupiter route from $10 USDC into this token — no proven market route. | Top-10 holders over 60%; LP essentially unlocked (<10% locked); Sellability quote fails | 0.8% | fail |

## Agent read (grounded in verdict JSON)

- **STEVE → AVOID (55/100).** Dominant: Sellability quote fails: No Jupiter route from $10 USDC into this token — no proven market route. Failed checks: holder-concentration, lp-lock, sellability. Unverified (blocks GO): metadata-mutability. Sellability: fail.

## Track record

Calls recorded to date: **7** (docs/track-record.jsonl, append-only).
Re-evaluated 6 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 3 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $3.0k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | — | unknown |
| 2026-12-13 | STONK | CAUTION | 82 | $28.6k | — | unknown |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | — | unknown |

## Board read

Most of this board is not tradeable: 12 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 1 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
