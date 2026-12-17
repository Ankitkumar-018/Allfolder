import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import * as quickUpdateApi from '../../services/quickUpdateApi.js';

export function QuickUpdatePanel({ onSaved }) {
  const [text, setText] = useState('');
  const [detected, setDetected] = useState(null);
  const [selection, setSelection] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleParse = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setMessage('');
    try {
      const result = await quickUpdateApi.parseQuickUpdate(text);
      setDetected(result);
      const initial = {};
      ['learning', 'office', 'expenses', 'habits'].forEach((key) => {
        result[key].forEach((_, i) => { initial[`${key}-${i}`] = true; });
      });
      setSelection(initial);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (key) => setSelection((s) => ({ ...s, [key]: !s[key] }));

  const handleConfirm = async () => {
    setLoading(true);
    setMessage('');
    try {
      const payload = {
        learning: detected.learning.filter((_, i) => selection[`learning-${i}`]),
        office: detected.office.filter((_, i) => selection[`office-${i}`]),
        expenses: detected.expenses.filter((_, i) => selection[`expenses-${i}`]),
        habits: detected.habits.filter((_, i) => selection[`habits-${i}`]),
      };
      await quickUpdateApi.confirmQuickUpdate(payload);
      setMessage('Saved.');
      setDetected(null);
      setText('');
      onSaved?.();
    } finally {
      setLoading(false);
    }
  };

  const hasAnyDetection = detected && (
    detected.learning.length || detected.office.length || detected.expenses.length || detected.habits.length
  );

  return (
    <div className="card">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles size={16} className="text-brand-600" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Quick update</h2>
      </div>
      <div className="flex gap-2">
        <input
          className="input-field"
          placeholder='e.g. "completed linear regression, studied 2 hours, spent 450 on food, completed gym"'
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleParse()}
        />
        <button onClick={handleParse} disabled={loading} className="btn-primary shrink-0">Parse</button>
      </div>

      {message && <p className="mt-2 text-xs text-emerald-600">{message}</p>}

      {detected && (
        <div className="mt-4 space-y-3">
          {!hasAnyDetection && (
            <p className="text-xs text-slate-400">
              Nothing matched your existing tasks, habits, or today's topic. Try being more specific, or log it directly in each section.
            </p>
          )}

          <DetectedGroup title="Learning" items={detected.learning} selection={selection} prefix="learning" toggle={toggle}
            render={(item) => `${item.topic}${item.actualMinutes ? ` — ${item.actualMinutes} min` : ''}${item.markCompleted ? ' — mark complete' : ''}`} />
          <DetectedGroup title="Office" items={detected.office} selection={selection} prefix="office" toggle={toggle}
            render={(item) => `${item.title} — ${item.status}`} />
          <DetectedGroup title="Expenses" items={detected.expenses} selection={selection} prefix="expenses" toggle={toggle}
            render={(item) => `₹${item.amount} — ${item.category} (${item.description})`} />
          <DetectedGroup title="Habits" items={detected.habits} selection={selection} prefix="habits" toggle={toggle}
            render={(item) => `${item.name} — ${item.status}`} />

          {hasAnyDetection && (
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setDetected(null)} className="btn-secondary">Discard</button>
              <button onClick={handleConfirm} disabled={loading} className="btn-primary">
                {loading ? 'Saving…' : 'Confirm & save'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DetectedGroup({ title, items, selection, prefix, toggle, render }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase text-slate-400">{title}</p>
      <div className="space-y-1">
        {items.map((item, i) => (
          <label key={i} className="flex items-center gap-2 rounded-lg border border-slate-100 px-2 py-1.5 text-sm dark:border-slate-800">
            <input
              type="checkbox"
              checked={!!selection[`${prefix}-${i}`]}
              onChange={() => toggle(`${prefix}-${i}`)}
              className="h-4 w-4 rounded border-slate-300"
            />
            <span className="text-slate-700 dark:text-slate-300">{render(item)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
