# Solana Mint Radar — daily brief 2026-12-21

Generated 2026-12-21T07:18:32.956Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$73.5k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **1** of 40
- Dust (liquidity < $1k): **8** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **0**
- Launches by DEX: pump-fun 38 · meteora-dbc 1 · pumpswap 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| VIBE | meteora-dbc | 1m | $24.4k | $24.6k | $1.0k | 5/0 |
| PJS | pump-fun | 1m | $3.4k | $3.2k | $5 | 5/0 |
| DOOYET | pump-fun | 1m | $2.6k | $8.1k | $65 | 5/1 |
| Fox | pump-fun | 1m | $1.8k | $4.7k | $11 | 6/2 |
| nigger | pump-fun | 1m | $1.8k | $4.8k | $433 | 5/3 |

## Agent auto-audit

Agent auto-audited 1 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| VIBE | **AVOID** | 53/100 | Sellability quote fails: No Jupiter route from $10 USDC into this token — no proven market route. | Top-10 holders over 60%; LP essentially unlocked (<10% locked); Sellability quote fails | 0.8% | fail |

## Agent read (grounded in verdict JSON)

- **VIBE → AVOID (53/100).** Dominant: Sellability quote fails: No Jupiter route from $10 USDC into this token — no proven market route. Failed checks: holder-concentration, lp-lock, sellability. Unverified (blocks GO): metadata-mutability. Sellability: fail.

## Track record

Calls recorded to date: **22** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 17 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $3.1k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | $943 | faded |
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
| 2026-12-19 | ARIDRUM | AVOID | 74 | $76.8k | — | unknown |
| 2026-12-19 | 喜羊羊 | AVOID | 76 | $14.2k | — | unknown |
| 2026-12-20 | beer | AVOID | 61 | $27.0k | — | unknown |
| 2026-12-20 | Tucker28 | AVOID | 61 | $14.4k | — | unknown |
| 2026-12-20 | TikTok US | CAUTION | 84 | $10.4k | — | unknown |

## Board read

Most of this board is not tradeable: 8 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 1 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
