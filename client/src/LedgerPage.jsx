import { useEffect, useState } from 'react';
import { spendingGroups } from '../../shared/spending.js';
import { formatDay, formatMoney, localDateKey, spendingClient, spendingError } from './spendingClient.js';

function ExpenseForm({ onSave, busy, unavailable }) {
  function submitExpense(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    onSave({
      label: fields.get('label'),
      group: fields.get('group'),
      cents: Math.round(Number(fields.get('amount')) * 100),
      spentOn: fields.get('spentOn'),
    }, () => form.reset());
  }

  return (
    <section className="panel entry-panel" aria-labelledby="entry-title">
      <h2 id="entry-title">Add an expense</h2>
      <form onSubmit={submitExpense}>
        <fieldset disabled={busy || unavailable}>
          <label>Description
            <input name="label" placeholder="e.g. Bus ticket" maxLength={80} required />
          </label>
          <label>Amount (€)
            <input name="amount" type="number" placeholder="0.00" min="0.01" max="9999.99" step="0.01" required />
          </label>
          <label>Category
            <select name="group" defaultValue="" required>
              <option value="" disabled>Select a category</option>
              {spendingGroups.map((group) => <option key={group}>{group}</option>)}
            </select>
          </label>
          <label>Date
            <input name="spentOn" type="date" defaultValue={localDateKey()} required />
          </label>
          <button className="primary" type="submit">{busy ? 'Saving…' : 'Add expense'}</button>
        </fieldset>
      </form>
    </section>
  );
}

function ExpenseList({ entries, onRemove, disabled }) {
  if (!entries.length) {
    return <div className="empty">No expenses yet. Add your first expense to get started.</div>;
  }

  return (
    <ul className="expense-list">
      {entries.map((entry) => (
        <li key={entry._id}>
          <div className="expense-description">
            <strong>{entry.label}</strong>
            <span>{entry.group} · {formatDay(entry.spentOn)}</span>
          </div>
          <strong className="numeric">{formatMoney(entry.cents)}</strong>
          <button type="button" className="remove" disabled={disabled} aria-label={'Delete ' + entry.label}
            onClick={(event) => onRemove(entry, event.currentTarget)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}

export function LedgerPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleteChoice, setDeleteChoice] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    spendingClient.get('/ledger', { signal: controller.signal }).then(({ data }) => {
      setEntries(data);
    }).catch((error) => {
      if (!controller.signal.aborted) setLoadError(spendingError(error, 'Unable to load expenses. Please try again.'));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [loadAttempt]);

  async function saveExpense(entry, resetForm) {
    setSaving(true);
    setNotice('');
    setActionError('');
    try {
      const { data } = await spendingClient.post('/ledger', entry);
      setEntries((current) => [data, ...current].sort((left, right) =>
        right.spentOn.localeCompare(left.spentOn) || right.createdAt.localeCompare(left.createdAt)));
      resetForm();
      setNotice('Expense added.');
    } catch (error) {
      setActionError(spendingError(error, 'Unable to save the expense. Please try again.'));
    } finally {
      setSaving(false);
    }
  }

  function askToRemove(entry, trigger) {
    setActionError('');
    setNotice('');
    setDeleteChoice({ entry, trigger });
  }

  function cancelRemove() {
    const { trigger } = deleteChoice;
    setDeleteChoice(null);
    requestAnimationFrame(() => trigger.focus());
  }

  async function removeExpense() {
    setDeleting(true);
    setActionError('');
    try {
      await spendingClient.delete('/ledger/' + deleteChoice.entry._id);
      setEntries((current) => current.filter((entry) => entry._id !== deleteChoice.entry._id));
      setDeleteChoice(null);
      setNotice('Expense deleted.');
      document.getElementById('ledger-title')?.focus();
    } catch (error) {
      if (error.response?.status === 404) {
        setEntries((current) => current.filter((entry) => entry._id !== deleteChoice.entry._id));
        setDeleteChoice(null);
        setNotice('This expense was already deleted.');
        document.getElementById('ledger-title')?.focus();
      } else {
        setActionError(spendingError(error, 'Unable to delete the expense. Please try again.'));
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Expenses</h1>
        <p>Record everyday spending and see where your money goes.</p>
      </div>
      <div className="ledger-layout">
        <ExpenseForm onSave={saveExpense} busy={saving} unavailable={loading || Boolean(loadError)} />
        <section className="panel ledger-panel" aria-labelledby="ledger-title">
          <div className="panel-heading">
            <h2 id="ledger-title" tabIndex={-1}>Spending history</h2>
            {!loading && !loadError && <span className="badge">{entries.length} {entries.length === 1 ? 'expense' : 'expenses'}</span>}
          </div>
          {loading && <p role="status">Loading expenses…</p>}
          {loadError && <div className="feedback error" role="alert">{loadError}
            <button type="button" onClick={() => {
              setLoading(true);
              setLoadError('');
              setLoadAttempt((attempt) => attempt + 1);
            }}>Retry</button>
          </div>}
          {deleteChoice && <div className="confirm-box">
            <p>Delete <strong>{deleteChoice.entry.label}</strong>?</p>
            <div className="button-row">
              <button type="button" autoFocus disabled={deleting} onClick={cancelRemove}>Cancel</button>
              <button type="button" className="danger" disabled={deleting} onClick={removeExpense}>
                {deleting ? 'Deleting…' : 'Confirm delete'}
              </button>
            </div>
          </div>}
          {!loading && !loadError && <ExpenseList entries={entries} onRemove={askToRemove} disabled={Boolean(deleteChoice)} />}
        </section>
      </div>
      {actionError && <p className="feedback error" role="alert">{actionError}</p>}
      <p className="notification" role="status">{notice}</p>
    </>
  );
}
