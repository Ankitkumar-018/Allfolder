import { useUIStore } from '@/store/uiStore';
import { useVisibleTasks } from '@/hooks/useVisibleTasks';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { TaskList } from '@/features/tasks/TaskList';
import { CalendarView } from '@/features/calendar/CalendarView';
import { StatisticsView } from '@/features/statistics/StatisticsView';
import { SettingsView } from '@/features/settings/SettingsView';
import { PomodoroTimer } from '@/features/pomodoro/PomodoroTimer';

export function ViewRouter() {
  const view = useUIStore((s) => s.view);
  const { tasks } = useVisibleTasks();

  switch (view.type) {
    case 'dashboard':
      return <Dashboard />;
    case 'calendar':
      return <CalendarView />;
    case 'statistics':
      return <StatisticsView />;
    case 'settings':
      return <SettingsView />;
    case 'pomodoro':
      return (
        <div className="flex h-full items-center justify-center p-8">
          <PomodoroTimer />
        </div>
      );
    case 'project':
    case 'label':
    case 'filter':
    case 'custom-filter':
      return (
        <div className="p-4">
          <TaskList tasks={tasks} />
        </div>
      );
    default:
      return null;
  }
}
