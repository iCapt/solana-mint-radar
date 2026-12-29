# Solana Mint Radar — daily brief 2026-12-29

Generated 2026-12-29T08:23:20.053Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
34 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$173.7k** across 34 newest pools
- Tradeable depth (liquidity ≥ $10k): **3** of 34
- Dust (liquidity < $1k): **9** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 27 · pumpswap 2 · meteora-dbc 2 · meteora-damm-v2 2 · raydium-launchlab 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| FCR | pumpswap | 1m | $79.6k | $42.4k | $5.5k | 77/19 |
| MOLLOP | meteora-dbc | 2m | $22.5k | $22.6k | $671 | 6/0 |
| PAMP | pumpswap | 2m | $13.2k | $7.3k | $9.2k | 51/36 |
| Druski | pump-fun | 1m | $6.5k | $16.4k | $41 | 9/3 |
| HACKTRON | pump-fun | 1m | $5.0k | $20.8k | $4.6k | 26/6 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 3 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| FCR | **AVOID** | 75/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.8% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.3% | pass ($9.94 back) |
| MOLLOP | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.9% | pass ($9.91 back) |
| PAMP | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 93.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.5% | pass ($9.91 back) |

## Agent read (grounded in verdict JSON)

- **FCR → AVOID (75/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.8% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Sellability: pass.
- **MOLLOP → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **PAMP → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 93.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **43** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 2 faded (<$1k), 1 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 2 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-20 | TikTok US | CAUTION | 84 | $10.4k | $1.1k | in-between |
| 2026-12-21 | VIBE | AVOID | 53 | $24.4k | $1 | faded |
| 2026-12-22 | oli | AVOID | 71 | $12.2k | $0 | faded |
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
| 2026-12-28 | UGR | CAUTION | 97 | $470.2k | — | unknown |
| 2026-12-28 | WAR | AVOID | 63 | $10.8k | — | unknown |

## Board read

Most of this board is not tradeable: 9 of 34 pools sit under
$1k liquidity or report no liquidity figure, and only 3 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
