import { useEffect, useState } from 'react';
import type { Verdict } from '../lib/types';
import { verdictAgeLabel, VERDICT_STALE_AFTER_MS } from '../lib/verdictCache';

const ICON: Record<string, string> = { pass: '✓', warn: '!', fail: '✕', unknown: '?' };
const KILL_ICON: Record<string, string> = { triggered: '✕', clear: '✓', unknown: '?' };

export default function VerdictPanel({ verdict, onReaudit }: { verdict: Verdict; onReaudit?: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);
  const ageMs = Math.max(0, now - new Date(verdict.generatedAt).getTime());
  const stale = ageMs >= VERDICT_STALE_AFTER_MS;
  const exit = verdict.exitEstimate;
  const sell = verdict.sellability;
  return (
    <div className={`verdict verdict-${verdict.level} decision-border-${verdict.decision.toLowerCase()}`}>
      <div className="verdict-head">
        <span className="verdict-score">{verdict.score}</span>
        <div>
          <span className={`decision decision-${verdict.decision.toLowerCase()}`}>{verdict.decision}</span>
          <div className="verdict-level">{verdict.level.replace('-', ' ').toUpperCase()} · {verdict.score}/100</div>
          <div className="verdict-headline">{verdict.headline}</div>
          <p className="dominant-reason"><strong>Dominant reason:</strong> {verdict.dominantReason}</p>
        </div>
      </div>

      <div className="audit-grid">
        <section aria-label="Kill criteria">
          <h4>Kill criteria</h4>
          <ul className="kill-list">
            {verdict.killCriteria.map((k) => (
              <li key={k.id} className={`kill kill-${k.status}`}>
                <span className="check-icon">{KILL_ICON[k.status]}</span>
                <div><strong>{k.label}</strong><div className="evidence">{k.detail}</div></div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Exit cost estimator">
          <h4>Exit-cost estimator</h4>
          {exit ? (
            <>
              <p className={exit.hasExitRoute ? '' : 'error'}>{exit.label}</p>
              {exit.rows.length > 0 && (
                <table className="exit-table">
                  <thead><tr><th>Position</th><th>Slippage haircut</th><th>Est. back</th></tr></thead>
                  <tbody>
                    {exit.rows.map((r) => (
                      <tr key={r.positionUsd}>
                        <td>${r.positionUsd}</td>
                        <td>{r.costPct.toFixed(1)}%</td>
                        <td>${r.proceedsUsd.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className="evidence">{exit.assumption}</p>
            </>
          ) : <p className="muted">Exit estimate unavailable.</p>}

          <h4>Sellability quote</h4>
          {sell ? (
            <>
              <p>{sell.detail}</p>
              <p className="evidence">Evidence: {sell.evidence}</p>
            </>
          ) : <p className="muted">Sellability quote was not run.</p>}
        </section>
      </div>

      <ul className="checks">
        {verdict.checks.map((c) => (
          <li key={c.id} className={`check check-${c.status}`}>
            <span className="check-icon">{ICON[c.status]}</span>
            <div>
              <strong>{c.label}</strong> — {c.detail}
              <div className="evidence">Evidence: {c.evidence}</div>
            </div>
          </li>
        ))}
      </ul>
      <div className="verdict-foot">
        Deterministic score from the checks above · GO also requires pool age ≥10m, zero kill criteria,
        no unknown/failed check, and a passing sellability round trip · {new Date(verdict.generatedAt).toLocaleString()}
        {' · '}<span className={stale ? 'error' : undefined}>{verdictAgeLabel(verdict.generatedAt, now)}</span>
        {onReaudit && <> {' '}<button type="button" onClick={onReaudit}>Re-audit now</button></>}
      </div>
    </div>
  );
}
