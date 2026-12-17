import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { Priority } from '@/types';

const PRIORITY_RING: Record<Priority, string> = {
  1: 'border-priority-p1 text-priority-p1',
  2: 'border-priority-p2 text-priority-p2',
  3: 'border-priority-p3 text-priority-p3',
  4: 'border-zinc-300 text-zinc-400 dark:border-zinc-600',
};

interface TaskCheckboxProps {
  checked: boolean;
  priority: Priority;
  onChange: () => void;
}

export function TaskCheckbox({ checked, priority, onChange }: TaskCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        'relative flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2',
        'transition-colors duration-150 hover:bg-current/10',
        PRIORITY_RING[priority],
      )}
    >
      {checked && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="absolute inset-0 flex items-center justify-center rounded-full bg-current"
        >
          <Check className="h-3 w-3 text-white" strokeWidth={3} />
        </motion.div>
      )}
    </button>
  );
}
