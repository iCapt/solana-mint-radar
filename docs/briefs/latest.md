# Solana Mint Radar — daily brief 2027-01-02

Generated 2027-01-02T07:46:30.744Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$349.6k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **5** of 40
- Dust (liquidity < $1k): **16** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **2**
- Launches by DEX: pump-fun 31 · pumpswap 6 · bags-fm 1 · meteora-damm-v2 1 · meteora-dbc 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| P27 | pumpswap | 1m | $229.7k | $459.21M | $9.7k | 29/26 |
| LAUNCH2027 | pumpswap | 3m | $25.3k | $14.9k | $2.5k | 29/10 |
| AINN | pumpswap | 1m | $24.7k | $14.4k | $1.7k | 12/1 |
| WIN | pumpswap | 1m | $12.7k | $7.6k | $12.1k | 53/53 |
| WIN | pumpswap | 1m | $12.5k | $6.6k | $5.8k | 34/20 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 1 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| P27 | **CAUTION** | 95/100 | 24h volume $9,719, 55 trades. | none | 0.1% | pass ($9.94 back) |
| LAUNCH2027 | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.6% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.92 back) |
| AINN | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.92 back) |

## Agent read (grounded in verdict JSON)

- **P27 → CAUTION (95/100).** Dominant: 24h volume $9,719, 55 trades. No failed checks. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **LAUNCH2027 → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.6% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **AINN → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **51** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 1 survived (top pool ≥$10k), 2 faded (<$1k), 0 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **1** of 3 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-24 | 爱 | AVOID | 71 | $24.0k | $31.2k | survived |
| 2026-12-25 | INITIALS | AVOID | 74 | $36.7k | $0 | faded |
| 2026-12-25 | doge2099 | AVOID | 71 | $17.6k | $1 | faded |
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
| 2027-01-01 | COPTRUM | AVOID | 74 | $27.0k | — | unknown |
| 2027-01-01 | 齐夏 | AVOID | 71 | $24.5k | — | unknown |
| 2027-01-01 | SYDNEY | AVOID | 76 | $24.3k | — | unknown |

## Board read

Most of this board is not tradeable: 16 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 5 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
