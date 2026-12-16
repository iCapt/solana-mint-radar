# Solana Mint Radar — daily brief 2026-12-16

Generated 2026-12-16T12:28:24.786Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
34 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$99.3k** across 34 newest pools
- Tradeable depth (liquidity ≥ $10k): **2** of 34
- Dust (liquidity < $1k): **11** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 30 · pumpswap 2 · meteora-damm-v2 1 · meteora-dbc 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| Matrioshka | pumpswap | 2m | $23.9k | $12.8k | $3.3k | 140/24 |
| Tommie | meteora-damm-v2 | 1m | $17.6k | $8.8k | $1 | 5/3 |
| DOOYET | pump-fun | 2m | $9.3k | $23.8k | $275 | 26/15 |
| Chudstool | pumpswap | 2m | $8.5k | $6.1k | $7.4k | 146/70 |
| PepeVE | pump-fun | 2m | $4.2k | $10.8k | $86 | 25/21 |

## Agent auto-audit

Agent auto-audited 2 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| Matrioshka | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.92 back) |
| Tommie | **AVOID** | 73/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.1% | pass ($9.98 back) |

## Agent read (grounded in verdict JSON)

- **Matrioshka → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **Tommie → AVOID (73/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Sellability: pass.

## Track record

Calls recorded to date: **11** (docs/track-record.jsonl, append-only).
Re-evaluated 7 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 4 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $2.5k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | — | unknown |
| 2026-12-13 | STONK | CAUTION | 82 | $28.6k | — | unknown |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | — | unknown |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | — | unknown |

## Board read

Most of this board is not tradeable: 11 of 34 pools sit under
$1k liquidity or report no liquidity figure, and only 2 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
