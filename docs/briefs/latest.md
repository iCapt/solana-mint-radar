# Solana Mint Radar — daily brief 2026-12-27

Generated 2026-12-27T07:18:47.143Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
29 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$528.4k** across 29 newest pools
- Tradeable depth (liquidity ≥ $10k): **9** of 29
- Dust (liquidity < $1k): **8** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **3**
- Launches by DEX: pump-fun 19 · pumpswap 4 · meteora-dbc 3 · meteora-damm-v2 2 · fluxbeam 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| UGR | pumpswap | 1m | $362.2k | $329.61M | $136.9k | 54/46 |
| ETF500 | meteora-dbc | 2m | $29.0k | $31.5k | $563 | 14/6 |
| ZECT | meteora-dbc | 2m | $23.4k | $23.6k | $771 | 3/0 |
| DexPaid | meteora-dbc | 2m | $23.1k | $23.2k | $721 | 4/0 |
| PeaceCat | pumpswap | 2m | $16.8k | $877.9k | $8.9k | 47/5 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 1 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| UGR | **CAUTION** | 97/100 | Pool is 1 minutes old. | none | 0.1% | pass ($9.95 back) |
| ETF500 | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.7% | pass ($9.68 back) |
| ZECT | **AVOID** | 61/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | warn ($8.54 back) |

## Agent read (grounded in verdict JSON)

- **UGR → CAUTION (97/100).** Dominant: Pool is 1 minutes old. No failed checks. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **ETF500 → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **ZECT → AVOID (61/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: warn.

## Track record

Calls recorded to date: **38** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 1 survived (top pool ≥$10k), 3 faded (<$1k), 0 in-between, 16 unknown. Hard errors (GO on faded / AVOID on survived): **1** of 4 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-18 | 善绵绵 | CAUTION | 82 | $14.6k | $0 | faded |
| 2026-12-19 | ARIDRUM | AVOID | 74 | $76.8k | $0 | faded |
| 2026-12-19 | 喜羊羊 | AVOID | 76 | $14.2k | $58 | faded |
| 2026-12-20 | beer | AVOID | 61 | $27.0k | $24.2k | survived |
| 2026-12-20 | Tucker28 | AVOID | 61 | $14.4k | — | unknown |
| 2026-12-20 | TikTok US | CAUTION | 84 | $10.4k | — | unknown |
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

## Board read

Most of this board is not tradeable: 8 of 29 pools sit under
$1k liquidity or report no liquidity figure, and only 9 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
