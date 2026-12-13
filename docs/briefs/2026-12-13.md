# Solana Mint Radar — daily brief 2026-12-13

Generated 2026-12-13T14:29:40.389Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$218.0k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **6** of 40
- Dust (liquidity < $1k): **13** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **4**
- Launches by DEX: pump-fun 25 · meteora-dbc 5 · pumpswap 5 · meteora-damm-v2 5

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| Starknet | pumpswap | 1m | $86.0k | $46.8k | $3.1k | 77/0 |
| STONK | meteora-dbc | 2m | $28.6k | $30.9k | $532 | 17/8 |
| 喜羊羊 | meteora-damm-v2 | 2m | $24.1k | $12.8k | $10.8k | 67/35 |
| 喜羊羊 | pumpswap | 1m | $15.8k | $43.5k | $1.9k | 23/9 |
| WINTER | pumpswap | 1m | $12.3k | $7.5k | $7.3k | 42/30 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 3 CAUTION · 0 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| Starknet | **CAUTION** | 94/100 | 24h volume $3,085, 77 trades. | none | 0.2% | pass ($9.94 back) |
| STONK | **CAUTION** | 82/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60% | 0.7% | pass ($9.65 back) |
| 喜羊羊 | **CAUTION** | 97/100 | Pool is 2 minutes old. | none | 0.8% | pass ($9.98 back) |

## Agent read (grounded in verdict JSON)

- **Starknet → CAUTION (94/100).** Dominant: 24h volume $3,085, 77 trades. No failed checks. Unverified (blocks GO): holder-concentration, lp-lock. Sellability: pass.
- **STONK → CAUTION (82/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **喜羊羊 → CAUTION (97/100).** Dominant: Pool is 2 minutes old. No failed checks. Unverified (blocks GO): metadata-mutability, holder-concentration, lp-lock. Sellability: pass.

## Track record

Calls recorded to date: **6** (docs/track-record.jsonl, append-only).
Re-evaluated 3 mature call(s): 0 survived (top pool ≥$10k), 1 faded (<$1k), 2 in-between, 0 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 1 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | TINU | CAUTION | 79 | $7.2k | $0 | faded |
| 2026-12-12 | ignite | CAUTION | 91 | $5.8k | $3.8k | in-between |
| 2026-12-12 | BILLY | AVOID | 68 | $5.1k | $5.1k | in-between |

## Board read

Most of this board is not tradeable: 13 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 6 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
