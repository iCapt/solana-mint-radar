# Superteam Long Tail — submission checklist

Track: AI Agents (Superteam × CoinGecko). Deadline: Wed 16 Dec 2026 07:59 WITA.
Submit buffer: Tue 15 Dec. Results: 22 Dec 2026.

## Ready / verified

- [x] Public repo: https://github.com/iCapt/solana-mint-radar
- [x] Live demo (keyless): https://icapt.github.io/solana-mint-radar/
      Verified live 12 Dec 2026 ~13:04 WITA in a real browser: title
      "Solana Mint Radar by Agent Celine", status "Live · GeckoTerminal API
      by CoinGecko (keyless) · 32 pools from 3 pages", agent run log,
      filters, board table rendering. No load error.
- [x] README: setup, `.env.example`, CoinGecko section, Solana section,
      attribution ("Data by CoinGecko"), demo link, video script link
- [x] 28/28 unit tests pass; production build keyless (Analyst key never in bundle)
- [x] Agent evidence: scheduled daily brief workflow (09:17 WITA, no secrets),
      `docs/briefs/latest.md`, append-only `docs/track-record.jsonl`
      with prospective scoring, backtest sanity check `docs/backtest.md`
      (25 tokens, hard error 0/14 decisive, honestly labeled non-predictive)
- [x] Demo video: 102-second cut exists locally (`docs/demo-video.mp4`,
      binary — upload to the submission form / video host, not via git);
      live-record script in `docs/demo-video-script.md`

## Still needed before submit

- [ ] Final live-data screenshots (2–4) from the deployed demo — board,
      token verdict detail, agent run log. Capture via device browser
      (sandbox Chromium cannot reach github.io: ERR_TUNNEL_CONNECTION_FAILED).
      Upload PNGs to `docs/screenshots/` via GitHub web so the README
      preview image resolves; do not present demo-data preview as live.
- [ ] Upload demo video (≤3 min) and paste its public link into the form
      and README.
- [ ] Repo About: description + website = live demo URL; topics:
      solana, coingecko, ai-agent, hackathon (manual, repo owner).
- [ ] Form fields: project name, one-liner, track = AI Agents, repo URL,
      demo URL, video URL, team (Fernando + Agent Celine), payout wallet
      on file with Superteam profile.
- [ ] Final read-through: no API key anywhere in repo history, `.env`
      untracked, claims match evidence (no predictive-backtest claim,
      Rugcheck labeled third-party, sellability quote-only).

## Pitch (one paragraph)

Solana Mint Radar is an autonomous read-only agent that watches new Solana
launches on CoinGecko onchain data, triages them, and audits the deepest
candidates itself with an 11-check on-chain safety battery (mint/freeze
authority, Token-2022 extensions, holder concentration ex-pool, LP lock,
Jupiter quote-only sellability round trip), publishing GO / CAUTION / AVOID
verdicts with evidence, a daily brief, and an append-only track record that
scores its own calls prospectively. No custody, no trading, no wallet.
