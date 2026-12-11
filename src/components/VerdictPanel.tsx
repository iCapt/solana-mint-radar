import type { Verdict } from '../lib/types';

const ICON: Record<string, string> = { pass: '✓', warn: '!', fail: '✕', unknown: '?' };

export default function VerdictPanel({ verdict }: { verdict: Verdict }) {
  return (
    <div className={`verdict verdict-${verdict.level}`}>
      <div className="verdict-head">
        <span className="verdict-score">{verdict.score}</span>
        <div>
          <div className="verdict-level">{verdict.level.replace('-', ' ').toUpperCase()}</div>
          <div className="verdict-headline">{verdict.headline}</div>
        </div>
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
        Deterministic score from the checks above · {new Date(verdict.generatedAt).toLocaleString()}
      </div>
    </div>
  );
}
