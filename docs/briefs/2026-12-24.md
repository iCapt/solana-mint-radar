# Solana Mint Radar — daily brief 2026-12-24

Generated 2026-12-24T07:27:54.905Z by `scripts/daily-brief.mjs` from the keyless
GeckoTerminal API (CoinGecko onchain), newest Solana pools, 2/2 page(s),
40 unique pools after validation + dedupe. Read-only analysis,
not financial advice.

## Board snapshot

- Combined liquidity: **$717.2k** across 40 newest pools
- Tradeable depth (liquidity ≥ $10k): **6** of 40
- Dust (liquidity < $1k): **17** — exit-liquidity traps until proven otherwise
- FDV stretched >50× liquidity: **3**
- Launches by DEX: pump-fun 31 · pumpswap 4 · meteora-damm-v2 2 · meteora-dbc 2 · raydium-clmm 1

## Deepest new pools

| Token | DEX | Age | Liquidity | FDV | Vol 24h | Buys/Sells |
| --- | --- | --- | --- | --- | --- | --- |
| USCD | raydium-clmm | 1m | $501.1k | $998.1k | $596 | 2/1 |
| FCR | pumpswap | 1m | $96.0k | $282.89M | $33.0k | 36/35 |
| 爱 | meteora-damm-v2 | 1m | $24.0k | $12.0k | $0 | 3/0 |
| BILL | meteora-dbc | 1m | $23.4k | $23.5k | $772 | 4/0 |
| NVSHIP | pumpswap | 1m | $17.9k | $10.9k | $7.8k | 55/17 |

## Agent auto-audit

Agent auto-audited 3 deepest tradeable candidate(s): **0 GO · 1 CAUTION · 2 AVOID**.
GO requires score ≥80, no unknown/failed check, pool age ≥10m, zero kill criteria, and a passing $10 sellability round trip.

| Token | Decision | Score | Dominant reason | Kill criteria triggered | $100 exit haircut | Sellability |
| --- | --- | --- | --- | --- | --- | --- |
| USCD | **AVOID** | 73/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-4 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.0% | pass ($10.00 back) |
| FCR | **CAUTION** | 97/100 | Pool is 0 minutes old. | none | 0.2% | pass ($9.94 back) |
| 爱 | **AVOID** | 71/100 | Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 97.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). | Top-10 holders over 60%; LP essentially unlocked (<10% locked) | 0.8% | pass ($9.98 back) |

## Agent read (grounded in verdict JSON)

- **USCD → AVOID (73/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-4 holders at 100.0% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Sellability: pass.
- **FCR → CAUTION (97/100).** Dominant: Pool is 0 minutes old. No failed checks. Unverified (blocks GO): metadata-mutability. Sellability: pass.
- **爱 → AVOID (71/100).** Dominant: Top-10 holders over 60%: RPC largest-accounts gated on public endpoints; Rugcheck reports top-10 holders at 97.9% of supply (third-party raw figure including pool escrow, so wallet concentration is at most this). Failed checks: holder-concentration, market-activity, lp-lock. Unverified (blocks GO): metadata-mutability. Sellability: pass.

## Track record

Calls recorded to date: **29** (docs/track-record.jsonl, append-only).
Re-evaluated 20 mature call(s): 0 survived (top pool ≥$10k), 4 faded (<$1k), 0 in-between, 16 unknown. Hard errors (GO on faded / AVOID on survived): **0** of 4 decisive outcomes.

| Date | Token | Call | Score | Liquidity then | Liquidity now | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-14 | STEVE | AVOID | 55 | $24.2k | $0 | faded |
| 2026-12-16 | 2CATS | AVOID | 74 | $15.9k | $0 | faded |
| 2026-12-16 | Datacat | AVOID | 71 | $10.7k | $0 | faded |
| 2026-12-16 | Matrioshka | AVOID | 74 | $23.9k | $0 | faded |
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
| 2026-12-23 | ⏹️ | AVOID | 74 | $16.0k | — | unknown |

## Board read

Most of this board is not tradeable: 17 of 40 pools sit under
$1k liquidity or report no liquidity figure, and only 6 clear the $10k
depth bar. Depth alone is not safety, and board triage never says GO: the full
11-check battery (mint/freeze authority, Metaplex metadata mutability, Token-2022 extensions, holder concentration ex-pool, liquidity, pool age, exit cost, LP lock, Jupiter quote-only sellability)
plus kill criteria decide. Checks that cannot be completed are reported as
"could not verify", never silently passed. Sellability is a quote only — no
transaction is built, signed, or sent.

— Agent Celine 🛰️
