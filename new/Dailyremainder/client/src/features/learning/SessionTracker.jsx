import { useState } from 'react';
import * as learningService from '../../services/learningService.js';

const CONFIDENCE_LABELS = {
  1: "Don't understand", 2: 'Weak', 3: 'Basic', 4: 'Good', 5: 'Can explain & implement independently',
};

export function SessionTracker({ session, onUpdated }) {
  const [form, setForm] = useState({
    actualMinutes: session.actualMinutes || 0,
    confidenceScore: session.confidenceScore || 3,
    implementationCompleted: session.implementationCompleted,
    practiceCompleted: session.practiceCompleted,
    projectWorkCompleted: session.projectWorkCompleted,
    notes: session.notes || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const save = async (status) => {
    setSaving(true);
    setMessage('');
    try {
      const updated = await learningService.updateLearningSession(session._id, { ...form, status });
      onUpdated?.(updated);
      setMessage(
        updated.status === 'COMPLETED'
          ? 'Marked complete.'
          : updated.status === 'NEEDS_REVISION'
            ? 'Saved — flagged for revision (implementation, practice, and confidence ≥ 3 are all required to complete).'
            : 'Progress saved.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="actualMinutes">Minutes spent today</label>
        <input
          id="actualMinutes"
          type="number"
          min={0}
          className="input-field"
          value={form.actualMinutes}
          onChange={(e) => setForm((f) => ({ ...f, actualMinutes: Number(e.target.value) }))}
        />
      </div>

      <div className="space-y-2">
        {[
          ['implementationCompleted', 'Implemented from scratch / in library'],
          ['practiceCompleted', 'Practiced independently'],
          ['projectWorkCompleted', 'Project work done (if applicable)'],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300"
            />
            {label}
          </label>
        ))}
      </div>

      <div>
        <label className="label" htmlFor="confidenceScore">
          Confidence: {form.confidenceScore} — {CONFIDENCE_LABELS[form.confidenceScore]}
        </label>
        <input
          id="confidenceScore"
          type="range"
          min={1}
          max={5}
          className="w-full"
          value={form.confidenceScore}
          onChange={(e) => setForm((f) => ({ ...f, confidenceScore: Number(e.target.value) }))}
        />
      </div>

      <div>
        <label className="label" htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          rows={2}
          className="input-field"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
        />
      </div>

      {message && <p className="text-xs text-slate-500 dark:text-slate-400">{message}</p>}

      <div className="flex gap-2">
        <button disabled={saving} onClick={() => save('IN_PROGRESS')} className="btn-secondary flex-1">
          Save progress
        </button>
        <button disabled={saving} onClick={() => save('COMPLETED')} className="btn-primary flex-1">
          Mark complete
        </button>
      </div>
    </div>
  );
}
