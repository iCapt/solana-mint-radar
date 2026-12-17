# Solana Mint Radar — daily brief 2026-12-17

Generated 2026-12-17T07:20:28.685Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$162.1k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **3** of 40
- Dust (liquidity < $1k): **15** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 34 · pumpswap 3 · meteora-damm-v2 1 · raydium-launchlab 1 · meteora-dbc 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| TOYS | meteora-dbc | 2m | $53.8k | $59.3k | $1.1k | 26/28 |
| APPCASH | meteora-damm-v2 | 1m | $32.6k | $17.2k | $26.4k | 129/84 |
| Spacecat | pumpswap | 2m | $10.1k | $618.2k | $5.3k | 84/8 |
| 1nu | pumpswap | 1m | $9.5k | $5.1k | $5 | 13/3 |
| Pixel | pumpswap | 1m | $9.5k | $4.8k | $448 | 10/14 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 0 CAUTION · 3 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| TOYS | **AVOID** | 53/100 | Sellability quote fails: No Jupiter route from $10 USDC into this token — no proven market route. | Top-10 holders over 60%; LP essentially unlocked (<10% locked); Sellability quote fails | 0.4% | fail |
| APPCASH | **AVOID** | 76/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.6% | pass ($9.99 back) |
| Spacecat | **AVOID** | 74/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 1.9% | pass ($9.90 back) |

## Agent read (grounded in verdict JSON)

- **TOYS → AVOID (53/100).** Dominant: Sellability quote fails: No Jupiter route from $10 USDC into this token — no proven market route. Failed checks: holder-concentration, lp-lock, sellability. Unverified (blocks GO): metadata-mutability. Sellability: fail.
- **APPCASH → AVOID (76/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 96.1% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **Spacecat → AVOID (74/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **14** (docs/track-record.jsonl, append-only).
Re-evaluated 9 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 6 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $2.8k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |
| 2026-12-13 | Starknet | CAUTION | 94 | $86.0k | — | unknown |
| 2026-12-13 | STONK | CAUTION | 82 | $28.6k | — | unknown |
| 2026-12-13 | 喜羊羊 | CAUTION | 97 | $24.1k | — | unknown |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | — | unknown |
| 2026-12-16 | 2CATS | AVOID | 74 | $15.9k | — | unknown |
| 2026-12-16 | Datacat | AVOID | 71 | $10.7k | — | unknown |

## Board read

Most of this board is not tradeable: 15 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 3 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
