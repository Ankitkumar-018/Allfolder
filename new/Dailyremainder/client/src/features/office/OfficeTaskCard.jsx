import dayjs from 'dayjs';
import { Check, Clock, Trash2 } from 'lucide-react';
import { Badge, PRIORITY_COLORS, STATUS_COLORS } from '../../components/Badge.jsx';

export function OfficeTaskCard({ task, onComplete, onDelete }) {
  const isDone = task.status === 'COMPLETED' || task.status === 'CANCELLED';

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={`truncate text-sm font-medium ${isDone ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'}`}>
            {task.title}
          </p>
          <Badge color={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
          <Badge color={STATUS_COLORS[task.status]}>{task.status.replace('_', ' ')}</Badge>
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
          <Clock size={12} /> {dayjs(task.deadline).format('MMM D, h:mm A')} · {task.estimatedMinutes} min
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {!isDone && (
          <button
            onClick={() => onComplete(task)}
            className="rounded-lg bg-emerald-50 p-2 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300"
            title="Mark completed"
          >
            <Check size={16} />
          </button>
        )}
        <button
          onClick={() => onDelete(task)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
