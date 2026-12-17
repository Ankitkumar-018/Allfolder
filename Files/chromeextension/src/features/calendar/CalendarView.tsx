import { useMemo, useState } from 'react';
import { addMonths, addWeeks, format } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { Button } from '@/components/ui/Button';
import { useTaskStore } from '@/store/taskStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUIStore } from '@/store/uiStore';
import { getMonthMatrix, getWeekDays, type CalendarDay } from '@/utils/date';
import { PROJECT_COLOR_HEX } from '@/types';
import { useProjectStore } from '@/store/projectStore';
import { cn } from '@/utils/cn';

type Mode = 'month' | 'week';

export function CalendarView() {
  const [mode, setMode] = useState<Mode>('month');
  const [anchor, setAnchor] = useState(new Date());
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const allTasks = useTaskStore((s) => s.tasks);
  const tasks = useMemo(
    () => allTasks.filter((t) => !t.archived && !t.completed),
    [allTasks],
  );
  const moveToDate = useTaskStore((s) => s.moveToDate);
  const projects = useProjectStore((s) => s.projects);
  const openTaskDetail = useUIStore((s) => s.openTaskDetail);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  const days: CalendarDay[] =
    mode === 'month'
      ? getMonthMatrix(anchor, weekStartsOn)
      : getWeekDays(anchor, weekStartsOn);

  function tasksForDay(iso: string) {
    return tasks.filter((t) => t.dueDate === iso);
  }

  function shift(amount: number) {
    setAnchor((a) => (mode === 'month' ? addMonths(a, amount) : addWeeks(a, amount)));
  }

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <IconButton label="Previous" onClick={() => shift(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </IconButton>
          <h2 className="w-40 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            {format(anchor, mode === 'month' ? 'MMMM yyyy' : "'Week of' MMM d")}
          </h2>
          <IconButton label="Next" onClick={() => shift(1)}>
            <ChevronRight className="h-4 w-4" />
          </IconButton>
          <Button size="sm" variant="secondary" onClick={() => setAnchor(new Date())}>
            Today
          </Button>
        </div>
        <div className="flex gap-1 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
          {(['month', 'week'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium capitalize',
                mode === m
                  ? 'bg-white text-zinc-800 shadow-sm dark:bg-zinc-700 dark:text-zinc-100'
                  : 'text-zinc-500',
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          'grid flex-1 grid-cols-7 gap-1.5 overflow-y-auto scrollbar-thin',
          mode === 'week' && 'grid-rows-1',
        )}
      >
        {days.map((day) => {
          const dayTasks = tasksForDay(day.iso);
          return (
            <div
              key={day.iso}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragTaskId) moveToDate(dragTaskId, day.iso);
                setDragTaskId(null);
              }}
              className={cn(
                'flex min-h-[90px] flex-col rounded-lg border border-zinc-100 p-1.5 dark:border-zinc-800',
                !day.inCurrentMonth && 'opacity-40',
                day.isToday && 'border-brand-400 bg-brand-50/50 dark:bg-brand-500/5',
              )}
            >
              <span
                className={cn(
                  'mb-1 text-[11px] font-medium text-zinc-400',
                  day.isToday && 'text-brand-600 dark:text-brand-400',
                )}
              >
                {format(day.date, 'd')}
              </span>
              <div className="flex flex-1 flex-col gap-1 overflow-y-auto scrollbar-thin">
                {dayTasks.map((task) => {
                  const project = projects.find((p) => p.id === task.projectId);
                  return (
                    <button
                      key={task.id}
                      draggable
                      onDragStart={() => setDragTaskId(task.id)}
                      onClick={() => openTaskDetail(task.id)}
                      className="truncate rounded-md px-1.5 py-1 text-left text-[11px] text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      style={{
                        borderLeft: `2px solid ${project ? PROJECT_COLOR_HEX[project.color] : '#a5a5a5'}`,
                      }}
                    >
                      {task.title}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
