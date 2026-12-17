import { useState } from 'react';
import { addMonths, format, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getMonthMatrix } from '@/utils/date';
import { cn } from '@/utils/cn';
import { IconButton } from './IconButton';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

interface MiniCalendarProps {
  selectedISO: string | null;
  weekStartsOn: 0 | 1;
  onSelect: (iso: string) => void;
}

export function MiniCalendar({ selectedISO, weekStartsOn, onSelect }: MiniCalendarProps) {
  const [month, setMonth] = useState(new Date());
  const days = getMonthMatrix(month, weekStartsOn);
  const orderedWeekdays =
    weekStartsOn === 1 ? [...WEEKDAYS.slice(1), WEEKDAYS[0]] : WEEKDAYS;

  return (
    <div className="w-64 p-2">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
          {format(month, 'MMMM yyyy')}
        </span>
        <div className="flex gap-1">
          <IconButton
            label="Previous month"
            size="sm"
            onClick={() => setMonth((m) => subMonths(m, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </IconButton>
          <IconButton
            label="Next month"
            size="sm"
            onClick={() => setMonth((m) => addMonths(m, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] text-zinc-400">
        {orderedWeekdays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
        {days.map((day) => (
          <button
            key={day.iso}
            type="button"
            onClick={() => onSelect(day.iso)}
            className={cn(
              'mx-auto flex h-7 w-7 items-center justify-center rounded-full transition-colors',
              !day.inCurrentMonth && 'text-zinc-300 dark:text-zinc-700',
              day.inCurrentMonth && 'text-zinc-700 dark:text-zinc-200',
              day.isToday && 'font-semibold text-brand-600 dark:text-brand-400',
              selectedISO === day.iso && 'bg-brand-600 text-white hover:bg-brand-700',
              selectedISO !== day.iso && 'hover:bg-zinc-100 dark:hover:bg-zinc-800',
            )}
          >
            {format(day.date, 'd')}
          </button>
        ))}
      </div>
    </div>
  );
}
