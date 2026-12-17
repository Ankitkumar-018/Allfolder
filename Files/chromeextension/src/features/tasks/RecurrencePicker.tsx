import { Repeat, Ban } from 'lucide-react';
import { Popover, PopoverItem } from '@/components/ui/Popover';
import type { RecurrenceFreq, RecurrenceRule } from '@/types';
import { RECURRENCE_LABEL } from '@/utils/recurrence';

const OPTIONS: RecurrenceFreq[] = ['daily', 'weekdays', 'weekly', 'monthly', 'yearly'];

interface RecurrencePickerProps {
  recurrence: RecurrenceRule | null;
  onChange: (recurrence: RecurrenceRule | null) => void;
}

export function RecurrencePicker({ recurrence, onChange }: RecurrencePickerProps) {
  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Repeat className="h-3.5 w-3.5" />
          {recurrence ? RECURRENCE_LABEL[recurrence.freq] : 'Repeat'}
        </button>
      )}
    >
      {(close) => (
        <>
          {OPTIONS.map((freq) => (
            <PopoverItem
              key={freq}
              onClick={() => {
                onChange({ freq, interval: 1, endDate: null });
                close();
              }}
            >
              <Repeat className="h-4 w-4" /> {RECURRENCE_LABEL[freq]}
            </PopoverItem>
          ))}
          {recurrence && (
            <PopoverItem
              onClick={() => {
                onChange(null);
                close();
              }}
            >
              <Ban className="h-4 w-4" /> Don't repeat
            </PopoverItem>
          )}
        </>
      )}
    </Popover>
  );
}
