# Solana Mint Radar — daily brief 2026-12-16

Generated 2026-12-15T20:22:52.883Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$89.3k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **2** of 40
- Dust (liquidity < $1k): **11** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 35 · pumpswap 2 · raydium-launchlab 1 · meteora-damm-v2 1 · meteora-dbc 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| 2CATS | pumpswap | 2m | $15.9k | $67.4k | $5.0k | 117/34 |
| Datacat | pumpswap | 2m | $10.7k | $6.0k | $567 | 20/2 |
| Ch45 | pump-fun | 1m | $8.9k | $12.2k | $329 | 24/12 |
| THLNTH | pump-fun | 1m | $2.9k | $7.4k | $16 | 7/2 |
| pruple | pump-fun | 1m | $2.9k | $4.7k | $69 | 6/4 |

## Agent auto-audit

Agent auto-audited 2 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| 2CATS | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.2% | pass ($9.92 back) |
| Datacat | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.3% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.8% | pass ($9.90 back) |

## Agent read (grounded in verdict JSON)

- **2CATS → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **Datacat → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.3% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **9** (docs/track-record.jsonl, append-only).
Re-evaluated 7 mature call(s): 0 survived (top pool ≥$10k), 2 faded (<$1k), 2 in-between, 3 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 2 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $2.5k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | $943 | faded |
| 2026-12-13 | STONK | CAUTION | 82 | $28.6k | — | unknown |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | — | unknown |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | — | unknown |

## Board read

Most of this board is not tradeable: 11 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 2 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
