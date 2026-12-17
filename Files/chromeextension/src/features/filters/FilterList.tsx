import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  CalendarDays,
  CalendarClock,
  CalendarRange,
  Flag,
  CheckCircle2,
  Circle,
  AlarmClockOff,
} from 'lucide-react';
import { BUILT_IN_FILTERS } from '@/utils/taskFilters';
import { useFilterStore } from '@/store/filterStore';
import { useUIStore } from '@/store/uiStore';
import { CustomFilterModal } from './CustomFilterModal';
import { cn } from '@/utils/cn';
import type { BuiltInFilterId } from '@/types';

const FILTER_ICON: Record<BuiltInFilterId, typeof CalendarDays> = {
  today: CalendarDays,
  tomorrow: CalendarClock,
  'this-week': CalendarRange,
  'high-priority': Flag,
  completed: CheckCircle2,
  pending: Circle,
  overdue: AlarmClockOff,
  favorites: Circle,
  pinned: Circle,
};

export function FilterList() {
  const view = useUIStore((s) => s.view);
  const setView = useUIStore((s) => s.setView);
  const customFilters = useFilterStore((s) => s.customFilters);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-0.5">
      {BUILT_IN_FILTERS.map(({ id, label }) => {
        const Icon = FILTER_ICON[id];
        const active = view.type === 'filter' && view.filterId === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setView({ type: 'filter', filterId: id })}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm',
              active
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        );
      })}

      {customFilters.map((filter) => {
        const active = view.type === 'custom-filter' && view.filterId === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            onClick={() => setView({ type: 'custom-filter', filterId: filter.id })}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm',
              active
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
            )}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: filter.color }}
            />
            {filter.name}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
      >
        <Plus className="h-4 w-4" /> New filter
      </button>

      <CustomFilterModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
