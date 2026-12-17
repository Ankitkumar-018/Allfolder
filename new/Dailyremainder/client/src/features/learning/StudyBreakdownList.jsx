import { Clock } from 'lucide-react';

export function StudyBreakdownList({ breakdown }) {
  if (!breakdown) return null;

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Clock size={14} />
        Total: {formatMinutes(breakdown.plannedMinutes)}
      </div>
      <ul className="space-y-2">
        {breakdown.segments.map((seg) => (
          <li key={seg.label} className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-300">{seg.label}</span>
            <span className="font-medium text-slate-900 dark:text-white">{seg.minutes} min</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatMinutes(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return `${h} hour${h > 1 ? 's' : ''}`;
  return `${h}h ${m}m`;
}
