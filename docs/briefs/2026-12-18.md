# Solana Mint Radar — daily brief 2026-12-18

Generated 2026-12-18T06:40:12.610Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$135.7k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **2** of 40
- Dust (liquidity < $1k): **16** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 35 · pumpswap 3 · meteora-damm-v2 1 · meteora-dlmm-pro 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| NETCUP | pumpswap | 1m | $77.3k | $42.8k | $9.4k | 94/20 |
| 善绵绵 | pumpswap | 1m | $14.6k | $42.9k | $9.0k | 24/7 |
| ANOMALY01 | pump-fun | 1m | $4.4k | $13.6k | $3.3k | 28/8 |
| MOCHI | pump-fun | 1m | $2.9k | $5.9k | $12 | 6/3 |
| COIN | pump-fun | 2m | $2.5k | $3.8k | $7.9k | 148/98 |

## Agent auto-audit

Agent auto-audited 2 deepest tradeable candidate(s): **0 GO · 2 CAUTION · 0 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| NETCUP | **CAUTION** | 82/100 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. | LP essentially unlocked (<10% locked) | 0.3% | pass ($9.94 back) |
| 善绵绵 | **CAUTION** | 82/100 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. | LP essentially unlocked (<10% locked) | 1.4% | pass ($9.91 back) |

## Agent read (grounded in verdict JSON)

- **NETCUP → CAUTION (82/100).** Dominant: LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. Failed checks: lp-lock. Unverified (blocks GO): metadata-mutability, holder-concentration. Sellability: pass.
- **善绵绵 → CAUTION (82/100).** Dominant: LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. Failed checks: lp-lock. Unverified (blocks GO): metadata-mutability, holder-concentration. Sellability: pass.

## Track record

Calls recorded to date: **16** (docs/track-record.jsonl, append-only).
Re-evaluated 14 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 11 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $2.7k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | — | unknown |
| 2026-12-13 | STONK | CAUTION | 82 | $28.6k | — | unknown |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | — | unknown |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | — | unknown |
| 2026-12-16 | 2CATS | AVOID | 74 | $15.9k | — | unknown |
| 2026-12-16 | Datacat | AVOID | 71 | $10.7k | — | unknown |
| 2026-12-16 | Matrioshka | AVOID | 74 | $23.9k | — | unknown |
| 2026-12-16 | Tommie | AVOID | 73 | $17.6k | — | unknown |
| 2026-12-17 | TOYS | AVOID | 53 | $53.8k | — | unknown |
| 2026-12-17 | APPCASH | AVOID | 76 | $32.6k | — | unknown |
| 2026-12-17 | Spacecat | AVOID | 74 | $10.1k | — | unknown |

## Board read

Most of this board is not tradeable: 16 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 2 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
