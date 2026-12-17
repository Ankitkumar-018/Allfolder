import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
  onRemove?: () => void;
}

export function Badge({ children, color, className, onRemove }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600',
        'dark:bg-zinc-800 dark:text-zinc-300',
        className,
      )}
    >
      {color && (
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      )}
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-100"
        >
          ×
        </button>
      )}
    </span>
  );
}
