# Solana Mint Radar — daily brief 2026-12-19

Generated 2026-12-19T06:17:33.470Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
27 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$125.1k** across 27 newest pools
- Tradeable depth (liquidity ≥ $10k): **2** of 27
- Dust (liquidity < $1k): **5** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 24 · pumpswap 3

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| ARIDRUM | pumpswap | 1m | $76.8k | $41.2k | $9.0k | 50/9 |
| 喜羊羊 | pumpswap | 2m | $14.2k | $8.6k | $31.2k | 104/111 |
| TikTok US | pump-fun | 1m | $2.9k | $4.6k | $2.5k | 26/9 |
| HANS | pump-fun | 1m | $2.1k | $5.4k | $151 | 41/32 |
| MATRIX | pump-fun | 1m | $2.1k | $2.7k | $528 | 11/4 |

## Agent auto-audit

Agent auto-audited 2 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| ARIDRUM | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 91.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.3% | pass ($9.93 back) |
| 喜羊羊 | **AVOID** | 76/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.4% | pass ($9.91 back) |

## Agent read (grounded in verdict JSON)

- **ARIDRUM → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 91.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **喜羊羊 → AVOID (76/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **18** (docs/track-record.jsonl, append-only).
Re-evaluated 16 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 13 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $3.0k | in-between |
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
| 2026-12-18 | NETCUP | CAUTION | 82 | $77.3k | — | unknown |
| 2026-12-18 | 善绵绵 | CAUTION | 82 | $14.6k | — | unknown |

## Board read

Most of this board is not tradeable: 5 of 27 pools sit under
$1k liquidity or report no liquidity figure, and only 2 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
