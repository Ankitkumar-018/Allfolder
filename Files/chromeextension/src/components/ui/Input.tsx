import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900',
        'placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-surface-dark-muted dark:text-zinc-100',
        'focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500',
        'transition-shadow duration-150',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';
