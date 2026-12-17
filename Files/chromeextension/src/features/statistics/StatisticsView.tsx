import { Flame, CheckCircle2, ListChecks, Timer } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import { usePomodoroStore } from '@/store/pomodoroStore';
import { WeeklyBarChart } from './WeeklyBarChart';
import { completionStreak, weeklyCompletionSeries } from '@/utils/productivity';
import { isThisMonth, isThisWeek, parseISO } from 'date-fns';

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Flame;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surface-dark-muted">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div>
        <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">{value}</p>
        <p className="text-xs text-zinc-400">{label}</p>
      </div>
    </div>
  );
}

export function StatisticsView() {
  const tasks = useTaskStore((s) => s.tasks);
  const sessionsCompleted = usePomodoroStore((s) => s.sessionsCompleted);

  const completed = tasks.filter((t) => t.completed);
  const completedThisWeek = completed.filter(
    (t) => t.completedAt && isThisWeek(parseISO(t.completedAt), { weekStartsOn: 1 }),
  );
  const completedThisMonth = completed.filter(
    (t) => t.completedAt && isThisMonth(parseISO(t.completedAt)),
  );
  const streak = completionStreak(completed);
  const series = weeklyCompletionSeries(tasks);

  return (
    <div className="space-y-6 p-4">
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={CheckCircle2}
          label="Completed all-time"
          value={completed.length}
        />
        <StatCard icon={Flame} label="Day streak" value={streak} />
        <StatCard
          icon={ListChecks}
          label="Completed this week"
          value={completedThisWeek.length}
        />
        <StatCard icon={Timer} label="Pomodoro sessions" value={sessionsCompleted} />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surface-dark-muted">
        <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
          Weekly report
        </h3>
        <WeeklyBarChart series={series} />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surface-dark-muted">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
          Monthly report
        </h3>
        <p className="mt-1 text-2xl font-semibold text-zinc-800 dark:text-zinc-100">
          {completedThisMonth.length}
        </p>
        <p className="text-xs text-zinc-400">tasks completed this month</p>
      </div>
    </div>
  );
}
