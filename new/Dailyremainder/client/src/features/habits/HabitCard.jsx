import { useEffect, useState } from 'react';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { getHabitConsistency, logHabit } from '../../services/habitService.js';

const STATUS_BUTTONS = [
  { status: 'COMPLETED', label: 'Done', color: 'bg-emerald-600 hover:bg-emerald-700' },
  { status: 'PARTIALLY_COMPLETED', label: 'Partial', color: 'bg-amber-500 hover:bg-amber-600' },
  { status: 'MISSED', label: 'Missed', color: 'bg-slate-400 hover:bg-slate-500' },
];

export function HabitCard({ habit, onLogged }) {
  const [consistency, setConsistency] = useState(null);
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    getHabitConsistency(habit._id, 7).then(setConsistency);
  }, [habit._id]);

  const handleLog = async (status) => {
    setLogging(true);
    try {
      await logHabit(habit._id, { status });
      const updated = await getHabitConsistency(habit._id, 7);
      setConsistency(updated);
      onLogged?.();
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="card">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="font-medium text-slate-900 dark:text-white">{habit.name}</p>
          <p className="text-xs text-slate-400">{habit.preferredTime} · {habit.duration} min · {habit.targetFrequency}x/week</p>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        {STATUS_BUTTONS.map((b) => (
          <button
            key={b.status}
            disabled={logging}
            onClick={() => handleLog(b.status)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium text-white transition disabled:opacity-50 ${b.color}`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {consistency && (
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
            <span>7-day consistency</span>
            <span>{consistency.consistencyPct}%</span>
          </div>
          <ProgressBar value={consistency.consistencyPct} color={consistency.consistencyPct >= 70 ? 'emerald' : consistency.consistencyPct >= 40 ? 'amber' : 'rose'} />
        </div>
      )}
    </div>
  );
}
