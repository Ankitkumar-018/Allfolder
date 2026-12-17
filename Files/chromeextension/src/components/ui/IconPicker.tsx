import { Popover } from './Popover';
import { DynamicIcon } from './DynamicIcon';
import { PROJECT_ICON_NAMES } from './iconRegistry';
import { cn } from '@/utils/cn';

interface IconPickerProps {
  icon: string;
  onChange: (icon: string) => void;
}

export function IconPicker({ icon, onChange }: IconPickerProps) {
  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
        >
          <DynamicIcon name={icon} />
        </button>
      )}
    >
      {(close) => (
        <div className="grid grid-cols-6 gap-1 p-1">
          {PROJECT_ICON_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                onChange(name);
                close();
              }}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800',
                icon === name && 'bg-brand-50 text-brand-600 dark:bg-brand-500/10',
              )}
            >
              <DynamicIcon name={name} />
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
}
