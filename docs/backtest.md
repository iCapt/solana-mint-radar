# Historical sanity check — 2026-12-12

**This is not a predictive backtest.** 25 well-known Solana tokens were
purposively selected and frozen before scoring. Labels are computed from
today's objective state (total pool liquidity + top-pool liquidity + 24h
volume via keyless GeckoTerminal), and the radar audits with today's data
too, so separation is partly tautological. It proves the 11-check engine
distinguishes liquid survivors from dead/illiquid tokens cross-sectionally
and surfaces grey cases honestly. Predictive proof accumulates in
`docs/track-record.jsonl`, scored prospectively in the daily brief.

Label rule: survived-liquid = total liquidity ≥$50k, top pool ≥$25k,
24h volume ≥$10k. Dead-or-illiquid = total <$5k (or <$50k with <$500
volume). Everything else is grey and reported, never dropped.

## Result

- Tokens: 25 · survived-liquid 13 · dead-or-illiquid 1 · grey 11 · unknown/error 0
- Mean score: survived 95.5 vs dead 64.0
- Hard errors (GO on dead / AVOID on survived): **0** of 14 decisive
- Decisions on survived: 0 GO · 13 CAUTION · 0 AVOID
- Decisions on dead: 0 GO · 1 CAUTION · 0 AVOID

CAUTION is the honest default for famous-but-concentrated or
mutable-metadata tokens; GO is deliberately rare.

| Token | Label | Total liquidity | Vol 24h | Decision | Score | Dominant reason |
| --- | --- | --- | --- | --- | --- | --- |
| BONK | survived-liquid | $725,202 | $80,173 | CAUTION | 92 | 38.2% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). |
| WIF | survived-liquid | $3,436,093 | $201,642 | CAUTION | 94 | 30.6% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). |
| POPCAT | survived-liquid | $2,533,757 | $166,258 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |
| BOME | survived-liquid | $8,185,994 | $538,428 | CAUTION | 86 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. |
| MEW | survived-liquid | $12,810,026 | $421,406 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |
| MOODENG | survived-liquid | $1,679,547 | $61,806 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |
| FARTCOIN | survived-liquid | $4,232,724 | $319,632 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |
| PNUT | survived-liquid | $3,469,838 | $108,304 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |
| CHILLGUY | survived-liquid | $1,666,654 | $222,614 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |
| TRUMP | survived-liquid | $4,463,709 | $922,778 | CAUTION | 89 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. |
| SAMO | survived-liquid | $209,659 | $10,831 | CAUTION | 86 | LP essentially unlocked (<10% locked): 0.6% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. |
| WEN | survived-liquid | $81,246 | $11,265 | CAUTION | 94 | 34.9% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). |
| LIBRA | grey | $20,654,995 | $0 | AVOID | 58 | Sellability quote fails: Buy route exists but no Jupiter sell route back into USDC — honeypot-style exit risk. |
| HAWK | grey | $241,425 | $0 | CAUTION | 92 | 24h volume $0, 0 trades. Zombie pool: reserve without a living market. |
| JENNER | grey | $95,029 | $0 | CAUTION | 94 | 24h volume $0, 0 trades. Zombie pool: reserve without a living market. |
| JASON | grey | $71,896 | $90 | CAUTION | 94 | 24h volume $90, 8 trades. Zombie pool: reserve without a living market. |
| SLOTH | dead-or-illiquid | $6,981 | $0 | CAUTION | 64 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. |
| TREMP | grey | $1,418,813 | $0 | CAUTION | 92 | 24h volume $0, 0 trades. Zombie pool: reserve without a living market. |
| MOTHER | grey | $50,361,034 | $0 | CAUTION | 94 | 24h volume $0, 0 trades. Zombie pool: reserve without a living market. |
| ENRON | grey | $5,042,204 | $0 | CAUTION | 79 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. |
| AI16Z-old | grey | $4,077,107 | $0 | CAUTION | 76 | Mint authority still active: Still active (AZtt8L…d8sp): supply can be inflated. |
| MELANIA | grey | $6,778,988 | $2,195 | CAUTION | 83 | LP essentially unlocked (<10% locked): 0.0% of LP is reported locked/burned by Rugcheck (third-party figure, cross-check before trusting). Essentially unlocked: liquidity can be pulled. |
| DADDY | grey | $1,150,033 | $0 | CAUTION | 94 | 24h volume $0, 0 trades. Zombie pool: reserve without a living market. |
| SLERF | grey | $11,665,249 | $51 | CAUTION | 92 | 24h volume $51, 47 trades. Zombie pool: reserve without a living market. |
| GOAT | survived-liquid | $2,128,136 | $26,141 | CAUTION | 100 | Could not verify top-10 holder concentration (ex-pool) — GO is blocked until it is verified. |

Generated by `scripts/backtest.mjs` on 2026-12-12T04:14:05.118Z. Read-only, not financial advice.
