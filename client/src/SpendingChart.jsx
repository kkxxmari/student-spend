import { formatMoney, formatMonth } from './spendingClient.js';

function SpendingBar({ month, cents, maximum, variant }) {
  return (
    <div className="spending-bar-row">
      <span>{formatMonth(month)}</span>
      <div className="spending-bar-track" aria-hidden="true">
        <div className={'spending-bar ' + variant} style={{ width: (cents / maximum) * 100 + '%' }} />
      </div>
      <strong>{formatMoney(cents)}</strong>
    </div>
  );
}

export function SpendingChart({ rows, baseline, target }) {
  const activeRows = rows.filter(({ baselineCents, targetCents }) => baselineCents > 0 || targetCents > 0);
  if (!activeRows.length) return null;

  const maximum = Math.max(...activeRows.flatMap(({ baselineCents, targetCents }) => [baselineCents, targetCents]));

  return (
    <section className="spending-chart" aria-labelledby="spending-chart-title">
      <h3 id="spending-chart-title">Monthly spending chart</h3>
      <ul className="spending-chart-list">
        {activeRows.map(({ group, baselineCents, targetCents }) => (
          <li key={group}>
            <h4>{group}</h4>
            <SpendingBar month={baseline} cents={baselineCents} maximum={maximum} variant="baseline" />
            <SpendingBar month={target} cents={targetCents} maximum={maximum} variant="target" />
          </li>
        ))}
      </ul>
    </section>
  );
}
