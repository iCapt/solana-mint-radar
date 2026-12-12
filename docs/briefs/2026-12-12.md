# Solana Mint Radar — daily brief 2026-12-12

Generated 2026-12-12T04:06:17.007Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$63.4k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **0** of 40
- Dust (liquidity < $1k): **16** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **1**
- Launches by DEX: pump-fun 34 · pumpswap 4 · meteora-damm-v2 1 · raydium-launchlab 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| TINU | pumpswap | 1m | $7.2k | $4.0k | $289 | 49/21 |
| ignite | pump-fun | 1m | $5.8k | $10.5k | $4.3k | 24/3 |
| BILLY | pump-fun | 3m | $5.1k | $13.0k | $561 | 47/34 |
| JOBCOIN | pump-fun | 3m | $3.6k | $4.5k | $7.7k | 83/91 |
| EMPLOYIM | pump-fun | 3m | $3.2k | $4.0k | $259 | 3/3 |

## Agent auto-audit

Agent auto-audited 3 deepest candidate(s) — none cleared the $10k tradeable bar, audited for the track record: **0 GO · 2 CAUTION · 1 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| TINU | **CAUTION** | 79/100 | 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. | none | 2.7% | pass ($10.00 back) |
| ignite | **CAUTION** | 91/100 | Pool reserve $5,794. | none | 3.3% | pass ($9.84 back) |
| BILLY | **AVOID** | 68/100 | Sellability quote fails: Buy route exists but no Jupiter sell route back into USDC — honeypot-style exit risk. | Sellability quote fails | 3.8% | fail |

## Agent read (grounded in verdict JSON)

- **TINU → CAUTION (79/100).** Dominant: 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. Failed checks: lp-lock. Unverified (blocks GO): metadata-mutability, holder-concentration. Sellability: pass.
- **ignite → CAUTION (91/100).** Dominant: Pool reserve $5,794. No failed checks. Unverified (blocks GO): metadata-mutability, holder-concentration. Sellability: pass.
- **BILLY → AVOID (68/100).** Dominant: Sellability quote fails: Buy route exists but no Jupiter sell route back into USDC — honeypot-style exit risk. Failed checks: sellability. Unverified (blocks GO): metadata-mutability, holder-concentration. Sellability: fail.

## Track record

Calls recorded to date: **3** (docs/track-record.jsonl, append-only).
No call is old enough (>20h) to re-evaluate yet; outcomes will be scored here, not hidden.

## Board read

Most of this board is not tradeable: 16 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 0 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
10-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
