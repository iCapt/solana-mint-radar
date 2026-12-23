# Solana Mint Radar — daily brief 2026-12-23

Generated 2026-12-23T07:17:39.962Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
21 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$36.4k** across 21 newest pools
- Tradeable depth (liquidity ≥ $10k): **1** of 21
- Dust (liquidity < $1k): **8** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 15 · meteora-damm-v2 4 · pumpswap 1 · meteora-dbc 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| ⏹️ | pumpswap | 1m | $16.0k | $64.2k | $3.0k | 13/4 |
| ‮HSAH | meteora-damm-v2 | 1m | $2.4k | $93.7k | $57 | 6/1 |
| $SAT | pump-fun | 2m | $1.9k | $4.7k | $10 | 3/1 |
| Google | pump-fun | 1m | $1.4k | $1.8k | $1 | 1/0 |
| $CAT | pump-fun | 2m | $1.4k | $5.4k | $199 | 4/1 |

## Agent auto-audit

Agent auto-audited 1 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| ⏹️ | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.2% | pass ($9.94 back) |

## Agent read (grounded in verdict JSON)

- **⏹️ → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 99.4% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **26** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 3 faded (<$1k), 0 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 3 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | $0 | faded |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | $0 | faded |
| 2026-12-16 | 2CATS | AVOID | 74 | $15.9k | $0 | faded |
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
| 2026-12-22 | oli | AVOID | 71 | $12.2k | — | unknown |
| 2026-12-22 | GOAT | AVOID | 71 | $10.8k | — | unknown |
| 2026-12-22 | XPAY | CAUTION | 82 | $10.3k | — | unknown |

## Board read

Most of this board is not tradeable: 8 of 21 pools sit under
$1k liquidity or report no liquidity figure, and only 1 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
