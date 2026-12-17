import { Flag } from 'lucide-react';
import { Popover, PopoverItem } from './Popover';
import type { Priority } from '@/types';
import { PRIORITY_LABEL } from '@/types';
import { cn } from '@/utils/cn';

const PRIORITY_COLOR: Record<Priority, string> = {
  1: 'text-priority-p1',
  2: 'text-priority-p2',
  3: 'text-priority-p3',
  4: 'text-priority-p4',
};

export function PriorityIcon({
  priority,
  className,
}: {
  priority: Priority;
  className?: string;
}) {
  return <Flag className={cn('h-3.5 w-3.5', PRIORITY_COLOR[priority], className)} />;
}

interface PriorityMenuProps {
  priority: Priority;
  onChange: (priority: Priority) => void;
}

export function PriorityMenu({ priority, onChange }: PriorityMenuProps) {
  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <PriorityIcon priority={priority} />
          {PRIORITY_LABEL[priority]}
        </button>
      )}
    >
      {(close) => (
        <>
          {([1, 2, 3, 4] as Priority[]).map((p) => (
            <PopoverItem
              key={p}
              onClick={() => {
                onChange(p);
                close();
              }}
            >
              <PriorityIcon priority={p} />
              {PRIORITY_LABEL[p]}
            </PopoverItem>
          ))}
        </>
      )}
    </Popover>
  );
}
