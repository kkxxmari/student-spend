import { useEffect, useState } from 'react';
import { formatMoney, formatMonth, localDateKey, spendingClient, spendingError } from './spendingClient.js';
import { SpendingChart } from './SpendingChart.jsx';

function ComparisonTable({ rows, baseline, target }) {
  const totals = rows.reduce((sum, row) => ({
    baselineCents: sum.baselineCents + row.baselineCents,
    targetCents: sum.targetCents + row.targetCents,
    changeCents: sum.changeCents + row.changeCents,
  }), { baselineCents: 0, targetCents: 0, changeCents: 0 });
  const largestChange = rows.reduce((largest, row) =>
    Math.abs(row.changeCents) > Math.abs(largest.changeCents) ? row : largest);

  function signedChange(cents) {
    return (cents > 0 ? '+' : '') + formatMoney(cents);
  }

  return (
    <>
      <div className="comparison-summary">
        <div><span>{formatMonth(baseline)}</span><strong>{formatMoney(totals.baselineCents)}</strong></div>
        <div><span>{formatMonth(target)}</span><strong>{formatMoney(totals.targetCents)}</strong></div>
        <div><span>Total change</span><strong>{signedChange(totals.changeCents)}</strong></div>
      </div>
      <p className="insight">
        {largestChange.changeCents === 0 ? 'Spending was the same in every category.' :
          <>Biggest change: <strong>{largestChange.group}</strong> ({signedChange(largestChange.changeCents)})</>}
      </p>
      <SpendingChart rows={rows} baseline={baseline} target={target} />
      <div className="table-scroll" tabIndex={0} aria-label="Spending comparison by category">
        <table>
          <thead><tr><th scope="col">Category</th><th scope="col">{formatMonth(baseline)}</th>
            <th scope="col">{formatMonth(target)}</th><th scope="col">Change</th></tr></thead>
          <tbody>{rows.map((row) => (
            <tr key={row.group}><th scope="row">{row.group}</th>
              <td>{formatMoney(row.baselineCents)}</td><td>{formatMoney(row.targetCents)}</td>
              <td>{signedChange(row.changeCents)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

export function ComparisonPage() {
  const today = new Date();
  const [baseline, setBaseline] = useState(() =>
    localDateKey(new Date(today.getFullYear(), today.getMonth() - 1, 1)).slice(0, 7));
  const [target, setTarget] = useState(() => localDateKey(today).slice(0, 7));
  const [comparison, setComparison] = useState(() => ({ baseline, target }));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectionError, setSelectionError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    spendingClient.get('/month-diff', { params: comparison, signal: controller.signal })
      .then(({ data }) => setResult(data))
      .catch((failure) => {
        if (!controller.signal.aborted) setError(spendingError(failure, 'Unable to compare months. Please try again.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [comparison]);

  function compareMonths(event) {
    event.preventDefault();
    if (baseline === target) {
      setSelectionError('Choose two different months.');
      return;
    }
    setSelectionError('');
    setError('');
    setResult(null);
    setLoading(true);
    setComparison({ baseline, target });
  }

  return (
    <>
      <div className="page-header">
        <h1>Compare months</h1>
        <p>See how your spending changed from one month to another.</p>
      </div>
      <section className="panel comparison-panel" aria-labelledby="period-title">
        <h2 id="period-title">Choose two months</h2>
        <form className="month-form" onSubmit={compareMonths}>
          <label>Baseline month<input type="month" value={baseline} required onChange={(event) => {
            setBaseline(event.target.value);
            setSelectionError('');
          }} /></label>
          <label>Comparison month<input type="month" value={target} required onChange={(event) => {
            setTarget(event.target.value);
            setSelectionError('');
          }} /></label>
          <button className="primary" type="submit" disabled={loading}>Compare</button>
        </form>
        {selectionError && <p className="feedback error" role="alert">{selectionError}</p>}
      </section>
      <section className="panel results-panel" aria-labelledby="results-title">
        <h2 id="results-title">Spending by category</h2>
        {loading && <p role="status">Comparing spending…</p>}
        {error && <p className="feedback error" role="alert">{error}</p>}
        {result?.entryCount === 0 && <div className="empty">No expenses were recorded in either selected month.</div>}
        {result?.entryCount > 0 && <ComparisonTable rows={result.rows} {...comparison} />}
      </section>
    </>
  );
}
