import { useMemo, useState } from 'react';
import { ListTodo, Timer } from 'lucide-react';
import { PopupHeader } from './PopupHeader';
import { QuickAddBar } from '@/features/tasks/QuickAddBar';
import { TaskList } from '@/features/tasks/TaskList';
import { PomodoroTimer } from '@/features/pomodoro/PomodoroTimer';
import { SearchOverlay } from '@/features/search/SearchOverlay';
import { TaskEditorModal } from '@/features/tasks/TaskEditorModal';
import { useHydrateStores } from '@/hooks/useHydrateStores';
import { useTaskStore } from '@/store/taskStore';
import { isDueToday, isOverdue } from '@/utils/date';
import { cn } from '@/utils/cn';

type Tab = 'today' | 'timer';

export default function App() {
  const ready = useHydrateStores();
  const [tab, setTab] = useState<Tab>('today');
  const allTasks = useTaskStore((s) => s.tasks);
  const todayTasks = useMemo(
    () =>
      allTasks.filter(
        (t) =>
          !t.archived && (isDueToday(t.dueDate) || isOverdue(t.dueDate, t.completed)),
      ),
    [allTasks],
  );

  if (!ready) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-zinc-400">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <PopupHeader />

      <div className="flex border-b border-zinc-100 dark:border-zinc-800">
        {[
          { id: 'today' as Tab, label: 'Today', icon: ListTodo },
          { id: 'timer' as Tab, label: 'Timer', icon: Timer },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium',
              tab === id
                ? 'border-b-2 border-brand-600 text-brand-600 dark:text-brand-400'
                : 'text-zinc-400',
            )}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        {tab === 'today' && (
          <div className="space-y-3">
            <QuickAddBar autoFocus />
            <TaskList
              tasks={todayTasks}
              reorderable={false}
              selectable={false}
              emptyTitle="All clear for today"
            />
          </div>
        )}
        {tab === 'timer' && (
          <div className="pt-4">
            <PomodoroTimer compact />
          </div>
        )}
      </div>

      <SearchOverlay />
      <TaskEditorModal />
    </div>
  );
}
