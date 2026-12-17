import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full resize-none rounded-lg border border-transparent bg-transparent px-0 py-1 text-sm text-zinc-900',
      'placeholder:text-zinc-400 dark:text-zinc-100',
      'focus:outline-none',
      className,
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
