import { Calendar as CalendarIcon, Ban, CalendarClock, Sunrise } from 'lucide-react';
import { Popover, PopoverItem } from './Popover';
import { MiniCalendar } from './MiniCalendar';
import { addDaysISO, formatFriendly, todayISO } from '@/utils/date';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/utils/cn';

interface DueDatePickerProps {
  dueDate: string | null;
  onChange: (dueDate: string | null) => void;
}

export function DueDatePicker({ dueDate, onChange }: DueDatePickerProps) {
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);

  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2 py-1 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800',
            dueDate
              ? 'text-brand-600 dark:text-brand-400'
              : 'text-zinc-500 dark:text-zinc-400',
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5" />
          {dueDate ? formatFriendly(dueDate) : 'Due date'}
        </button>
      )}
    >
      {(close) => (
        <div>
          <PopoverItem
            onClick={() => {
              onChange(todayISO());
              close();
            }}
          >
            <Sunrise className="h-4 w-4 text-emerald-500" /> Today
          </PopoverItem>
          <PopoverItem
            onClick={() => {
              onChange(addDaysISO(todayISO(), 1));
              close();
            }}
          >
            <CalendarClock className="h-4 w-4 text-amber-500" /> Tomorrow
          </PopoverItem>
          <PopoverItem
            onClick={() => {
              onChange(addDaysISO(todayISO(), 7));
              close();
            }}
          >
            <CalendarIcon className="h-4 w-4 text-brand-500" /> Next week
          </PopoverItem>
          {dueDate && (
            <PopoverItem
              onClick={() => {
                onChange(null);
                close();
              }}
            >
              <Ban className="h-4 w-4 text-zinc-400" /> No date
            </PopoverItem>
          )}
          <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />
          <MiniCalendar
            selectedISO={dueDate}
            weekStartsOn={weekStartsOn}
            onSelect={(iso) => {
              onChange(iso);
              close();
            }}
          />
        </div>
      )}
    </Popover>
  );
}
