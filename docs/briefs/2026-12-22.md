# Solana Mint Radar — daily brief 2026-12-22

Generated 2026-12-22T07:35:55.256Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
26 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$66.2k** across 26 newest pools
- Tradeable depth (liquidity ≥ $10k): **3** of 26
- Dust (liquidity < $1k): **11** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 18 · pumpswap 4 · meteora-dbc 2 · meteora-damm-v2 2

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| oli | pumpswap | 1m | $12.2k | — | $0 | 2/0 |
| GOAT | pumpswap | 1m | $10.8k | — | $2 | 7/1 |
| XPAY | pumpswap | 1m | $10.3k | $31.4k | $786 | 6/2 |
| SOLSAVER | pumpswap | 2m | $8.9k | — | $1.5k | 281/229 |
| ELEPHANTV | pump-fun | 1m | $3.3k | — | $1 | 1/0 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 1 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| oli | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.6% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.6% | pass ($9.91 back) |
| GOAT | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.8% | pass ($10.09 back) |
| XPAY | **CAUTION** | 82/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 97.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60% | 1.9% | pass ($9.73 back) |

## Agent read (grounded in verdict JSON)

- **oli → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.6% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **GOAT → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 98.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **XPAY → CAUTION (82/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 97.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **25** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 3 faded (<$1k), 1 in-between, 16 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 3 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | $943 | faded |
| 2026-12-13 | STONK | CAUTION | 82 | $28.6k | $0 | faded |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | $0 | faded |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | — | unknown |
| 2026-12-16 | 2CATS | AVOID | 74 | $15.9k | — | unknown |
| 2026-12-16 | Datacat | AVOID | 71 | $10.7k | — | unknown |
| 2026-12-16 | Matrioshka | AVOID | 74 | $23.9k | — | unknown |
| 2026-12-16 | Tommie | AVOID | 73 | $17.6k | — | unknown |
| 2026-12-17 | TOYS | AVOID | 53 | $53.8k | — | unknown |
| 2026-12-17 | APPCASH | AVOID | 76 | $32.6k | — | unknown |
| 2026-12-17 | Spacecat | AVOID | 74 | $10.1k | — | unknown |
| 2026-12-18 | NETCUP | CAUTION | 82 | $77.3k | — | unknown |
| 2026-12-18 | 善绵绵 | CAUTION | 82 | $14.6k | — | unknown |
| 2026-12-19 | ARIDRUM | AVOID | 74 | $76.8k | — | unknown |
| 2026-12-19 | 喜羊羊 | AVOID | 76 | $14.2k | — | unknown |
| 2026-12-20 | beer | AVOID | 61 | $27.0k | — | unknown |
| 2026-12-20 | Tucker28 | AVOID | 61 | $14.4k | — | unknown |
| 2026-12-20 | TikTok US | CAUTION | 84 | $10.4k | — | unknown |
| 2026-12-21 | VIBE | AVOID | 53 | $24.4k | — | unknown |

## Board read

Most of this board is not tradeable: 11 of 26 pools sit under
$1k liquidity or report no liquidity figure, and only 3 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
