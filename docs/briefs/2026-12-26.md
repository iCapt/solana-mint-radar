# Solana Mint Radar — daily brief 2026-12-26

Generated 2026-12-26T07:19:13.953Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$123.4k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **4** of 40
- Dust (liquidity < $1k): **21** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 29 · meteora-damm-v2 5 · fluxbeam 2 · meteora-dbc 2 · pumpswap 1 · raydium-launchlab 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| 安娜 | meteora-damm-v2 | 1m | $24.2k | $12.3k | $3.6k | 20/7 |
| 7ZKORE | pumpswap | 1m | $22.2k | $56.9k | $153 | 13/2 |
| CUBA | meteora-dbc | 2m | $17.1k | $17.7k | $517 | 8/0 |
| PUMP | fluxbeam | 2m | $12.4k | $16.7k | $295 | 11/0 |
| FMM | fluxbeam | 1m | $6.9k | $11.3k | $183 | 7/0 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 3 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| 安娜 | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.6% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.98 back) |
| 7ZKORE | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.9% | pass ($9.92 back) |
| CUBA | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.2% | pass ($9.75 back) |

## Agent read (grounded in verdict JSON)

- **安娜 → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.6% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **7ZKORE → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **CUBA → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **35** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 3 faded (<$1k), 0 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 3 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-17 | APPCASH | AVOID | 76 | $32.6k | $0 | faded |
| 2026-12-17 | Spacecat | AVOID | 74 | $10.1k | $0 | faded |
| 2026-12-18 | NETCUP | CAUTION | 82 | $77.3k | $0 | faded |
| 2026-12-18 | 善绵绵 | CAUTION | 82 | $14.6k | — | unknown |
| 2026-12-19 | ARIDRUM | AVOID | 74 | $76.8k | — | unknown |
| 2026-12-19 | 喜羊羊 | AVOID | 76 | $14.2k | — | unknown |
| 2026-12-20 | beer | AVOID | 61 | $27.0k | — | unknown |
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

## Board read

Most of this board is not tradeable: 21 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 4 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
