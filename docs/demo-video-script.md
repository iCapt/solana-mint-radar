# Demo video script — Solana Mint Radar (≤ 3:00)

Record against the deployed live demo (keyless GeckoTerminal route), not
localhost. One continuous screen capture, voiceover or captions. Every number
spoken must be read off the screen at record time — do not reuse numbers
from this script.

| Time | Screen | Say / caption |
| --- | --- | --- |
| 0:00–0:20 | Header + source badge | "Solana Mint Radar by Agent Celine. New Solana launches, audited by an AI agent before anyone apes in. Read-only — no custody, no trading, no wallet." Point at the live source badge. |
| 0:20–0:50 | Daily brief + Agent run log | "This is the agent loop, visible: Observe, Triage, Audit, Decide, Publish. The agent already auto-audited the deepest tradeable candidates — read the GO, CAUTION, AVOID decisions off screen. Nothing estimated." |
| 0:50–1:20 | Radar board, filters | Switch New → Trending. Apply "Tradeable depth", then search. "CoinGecko onchain data with agent triage and red-flag chips. Board triage never says GO — dust is AVOID, no exit route." |
| 1:20–2:20 | Click one token, verdict panel | "One click runs the 11-check battery: authorities, Token-2022 extensions, metadata, holders ex-pool, liquidity, age, exit cost, LP lock, and a Jupiter sellability round trip — quote only, no transaction. Kill criteria and the dominant reason decide GO, CAUTION, or AVOID." Read the decision, score, and dominant reason off screen. |
| 2:20–2:45 | README backtest + track record | "Evidence: a 25-token historical sanity check in docs/backtest.md, honestly labeled not predictive, plus a scheduled daily agent brief that appends every call to an append-only track record and scores it after 20 hours." |
| 2:45–2:55 | Back to Agent run log | "The Audit and Decide steps now show that audit. The verdict is deterministic from check evidence — the agent explains, it does not invent." |
| 2:55–3:00 | Footer / README | "Built by Fernando plus Agent Celine for the Long Tail hackathon, Superteam × CoinGecko. Data by CoinGecko. Not financial advice — always verify on-chain yourself." |

## Before recording

- [ ] Live demo URL deployed and loading live (not DEMO DATA) data
- [ ] Pick the audit token in advance: one with a mixed verdict reads better
      than an all-pass or all-fail board
- [ ] Final README screenshots captured from the same live session:
      radar board, agent run log, token verdict
- [ ] No API key visible anywhere on screen; production build is keyless
