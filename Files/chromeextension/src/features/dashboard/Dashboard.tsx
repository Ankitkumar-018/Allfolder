import { useMemo } from 'react';
import { Flame } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import { ProductivityRing } from './ProductivityRing';
import { QuickAddBar } from '@/features/tasks/QuickAddBar';
import { TaskList } from '@/features/tasks/TaskList';
import { isDueToday, isOverdue, todayISO } from '@/utils/date';
import { productivityScore, completionStreak } from '@/utils/productivity';

export function Dashboard() {
  const allTasks = useTaskStore((s) => s.tasks);
  const tasks = useMemo(() => allTasks.filter((t) => !t.archived), [allTasks]);

  const todayTasks = useMemo(() => tasks.filter((t) => isDueToday(t.dueDate)), [tasks]);
  const overdueTasks = useMemo(
    () => tasks.filter((t) => isOverdue(t.dueDate, t.completed)),
    [tasks],
  );
  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.dueDate && t.dueDate > todayISO() && !t.completed)
        .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
        .slice(0, 8),
    [tasks],
  );
  const completedToday = useMemo(
    () => tasks.filter((t) => t.completed && t.completedAt?.startsWith(todayISO())),
    [tasks],
  );

  const score = productivityScore(todayTasks, overdueTasks.length);
  const streak = useMemo(
    () => completionStreak(tasks.filter((t) => t.completed)),
    [tasks],
  );

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surface-dark-muted">
        <div>
          <p className="text-sm text-zinc-500">Today's productivity</p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-amber-500">
            <Flame className="h-3.5 w-3.5" /> {streak} day streak
          </div>
        </div>
        <ProductivityRing score={score} />
      </div>

      <QuickAddBar />

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
          Today · {todayTasks.length}
        </h3>
        <TaskList
          tasks={todayTasks}
          emptyTitle="No tasks due today"
          reorderable={false}
        />
      </section>

      {overdueTasks.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-400">
            Overdue · {overdueTasks.length}
          </h3>
          <TaskList tasks={overdueTasks} reorderable={false} />
        </section>
      )}

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
          Upcoming
        </h3>
        <TaskList
          tasks={upcomingTasks}
          emptyTitle="Nothing coming up"
          reorderable={false}
        />
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
          Completed today · {completedToday.length}
        </h3>
        <TaskList
          tasks={completedToday}
          emptyTitle="Nothing completed yet"
          reorderable={false}
        />
      </section>
    </div>
  );
}
