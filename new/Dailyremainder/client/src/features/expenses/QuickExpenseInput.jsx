import { useState } from 'react';
import * as expenseService from '../../services/expenseService.js';
import { EXPENSE_CATEGORIES } from './constants.js';

export function QuickExpenseInput({ onSaved }) {
  const [text, setText] = useState('');
  const [candidates, setCandidates] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleParse = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    try {
      const parsed = await expenseService.parseExpenseText(text);
      setCandidates(parsed.map((c) => ({ ...c, include: c.amount !== null })));
    } finally {
      setLoading(false);
    }
  };

  const updateCandidate = (index, field, value) => {
    setCandidates((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  };

  const handleConfirm = async () => {
    const toSave = candidates.filter((c) => c.include && c.amount);
    if (toSave.length === 0) return;
    setLoading(true);
    setError('');
    try {
      await expenseService.createExpensesBulk(
        toSave.map((c) => ({ amount: Number(c.amount), category: c.category, description: c.description }))
      );
      setText('');
      setCandidates(null);
      onSaved?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save expenses');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Quick add</h2>
      <div className="flex gap-2">
        <input
          className="input-field"
          placeholder='e.g. "Food 250, Uber 180, Shopping 500"'
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleParse()}
        />
        <button onClick={handleParse} disabled={loading} className="btn-primary shrink-0">Parse</button>
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {candidates && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-slate-400">Review before saving — nothing is recorded automatically.</p>
          {candidates.map((c, i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-800">
              <input
                type="checkbox"
                checked={c.include}
                onChange={(e) => updateCandidate(i, 'include', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <input
                type="number"
                value={c.amount ?? ''}
                onChange={(e) => updateCandidate(i, 'amount', e.target.value)}
                className="w-20 rounded border border-slate-200 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
                placeholder="Amount"
              />
              <input
                value={c.description}
                onChange={(e) => updateCandidate(i, 'description', e.target.value)}
                className="flex-1 rounded border border-slate-200 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={c.category}
                onChange={(e) => updateCandidate(i, 'category', e.target.value)}
                className="rounded border border-slate-200 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {EXPENSE_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setCandidates(null)} className="btn-secondary">Discard</button>
            <button onClick={handleConfirm} disabled={loading} className="btn-primary">
              {loading ? 'Saving…' : 'Confirm & save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
