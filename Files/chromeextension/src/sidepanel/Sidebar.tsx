import {
  CalendarDays,
  LayoutDashboard,
  BarChart3,
  Settings,
  Timer,
  ChevronDown,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useUserStore } from '@/store/userStore';
import { Avatar } from '@/components/ui/Avatar';
import { FilterList } from '@/features/filters/FilterList';
import { ProjectManager } from '@/features/projects/ProjectManager';
import { LabelManager } from '@/features/labels/LabelManager';
import { cn } from '@/utils/cn';

function NavButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof CalendarDays;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium',
        active
          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-2 py-1 text-xs font-semibold uppercase tracking-wide text-zinc-400"
      >
        {title}
        <ChevronDown
          className={cn('h-3 w-3 transition-transform', !open && '-rotate-90')}
        />
      </button>
      {open && <div className="mt-0.5">{children}</div>}
    </div>
  );
}

export function Sidebar() {
  const view = useUIStore((s) => s.view);
  const setView = useUIStore((s) => s.setView);
  const user = useUserStore((s) => s.user);

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-100 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex items-center gap-2 px-3 py-3">
        <Avatar name={user.name} avatarUrl={user.avatarUrl} size={28} />
        <span className="truncate text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {user.name}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-3">
        <NavButton
          icon={LayoutDashboard}
          label="Dashboard"
          active={view.type === 'dashboard'}
          onClick={() => setView({ type: 'dashboard' })}
        />
        <NavButton
          icon={CalendarDays}
          label="Calendar"
          active={view.type === 'calendar'}
          onClick={() => setView({ type: 'calendar' })}
        />
        <NavButton
          icon={Timer}
          label="Pomodoro"
          active={view.type === 'pomodoro'}
          onClick={() => setView({ type: 'pomodoro' })}
        />
        <NavButton
          icon={BarChart3}
          label="Statistics"
          active={view.type === 'statistics'}
          onClick={() => setView({ type: 'statistics' })}
        />

        <Section title="Filters">
          <FilterList />
        </Section>
        <Section title="Projects">
          <ProjectManager />
        </Section>
        <Section title="Labels">
          <LabelManager />
        </Section>
      </nav>

      <div className="border-t border-zinc-100 p-2 dark:border-zinc-800">
        <NavButton
          icon={Settings}
          label="Settings"
          active={view.type === 'settings'}
          onClick={() => setView({ type: 'settings' })}
        />
      </div>
    </aside>
  );
}
