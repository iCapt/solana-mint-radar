# Solana Mint Radar — daily brief 2027-01-01

Generated 2027-01-01T08:26:28.327Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$134.2k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **4** of 40
- Dust (liquidity < $1k): **19** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 35 · pumpswap 2 · meteora-dbc 2 · meteora-damm-v2 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| COPTRUM | pumpswap | 0m | $27.0k | $15.0k | $2.1k | 21/8 |
| 齐夏 | meteora-damm-v2 | 1m | $24.5k | $12.6k | $301 | 5/0 |
| SYDNEY | pumpswap | 2m | $24.3k | $115.3k | $20.3k | 198/55 |
| free | meteora-dbc | 2m | $22.8k | $23.1k | $951 | 12/7 |
| koro | pump-fun | 2m | $2.8k | $3.5k | $2.0k | 17/16 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 3 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| COPTRUM | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.7% | pass ($9.93 back) |
| 齐夏 | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.98 back) |
| SYDNEY | **AVOID** | 76/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.3% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.92 back) |

## Agent read (grounded in verdict JSON)

- **COPTRUM → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **齐夏 → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **SYDNEY → AVOID (76/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.3% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **48** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 2 survived (top pool ≥$10k), 1 faded (<$1k), 0 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **1** of 3 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-23 | ⏹️ | AVOID | 74 | $16.0k | $0 | faded |
| 2026-12-24 | USCD | AVOID | 73 | $501.1k | $497.7k | survived |
| 2026-12-24 | FCR | CAUTION | 97 | $96.0k | $6.13M | survived |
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
| 2026-12-31 | UGR | AVOID | 74 | $14.2k | — | unknown |

## Board read

Most of this board is not tradeable: 19 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 4 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
