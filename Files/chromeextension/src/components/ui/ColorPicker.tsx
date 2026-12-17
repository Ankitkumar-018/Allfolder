import { Popover } from './Popover';
import { PROJECT_COLOR_HEX, type ProjectColor } from '@/types';
import { cn } from '@/utils/cn';

interface ColorPickerProps {
  color: ProjectColor;
  onChange: (color: ProjectColor) => void;
}

export function ColorPicker({ color, onChange }: ColorPickerProps) {
  const colors = Object.keys(PROJECT_COLOR_HEX) as ProjectColor[];

  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-white dark:ring-offset-surface-dark-subtle"
          style={{ backgroundColor: PROJECT_COLOR_HEX[color] }}
        />
      )}
    >
      {(close) => (
        <div className="grid grid-cols-6 gap-2 p-1.5">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                onChange(c);
                close();
              }}
              className={cn(
                'h-6 w-6 rounded-full transition-transform hover:scale-110',
                color === c &&
                  'ring-2 ring-brand-500 ring-offset-2 ring-offset-white dark:ring-offset-surface-dark-subtle',
              )}
              style={{ backgroundColor: PROJECT_COLOR_HEX[c] }}
            />
          ))}
        </div>
      )}
    </Popover>
  );
}
