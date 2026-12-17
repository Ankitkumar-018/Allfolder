import { useState } from 'react';
import { Check, Plus, Tag } from 'lucide-react';
import { Popover, PopoverItem } from '@/components/ui/Popover';
import { Input } from '@/components/ui/Input';
import { useLabelStore } from '@/store/labelStore';
import { PROJECT_COLOR_HEX } from '@/types';

interface LabelPickerProps {
  labelIds: string[];
  onChange: (labelIds: string[]) => void;
}

export function LabelPicker({ labelIds, onChange }: LabelPickerProps) {
  const labels = useLabelStore((s) => s.labels);
  const createLabel = useLabelStore((s) => s.createLabel);
  const [newLabel, setNewLabel] = useState('');

  function toggle(id: string) {
    onChange(
      labelIds.includes(id) ? labelIds.filter((l) => l !== id) : [...labelIds, id],
    );
  }

  async function handleCreate() {
    const name = newLabel.trim();
    if (!name) return;
    const label = await createLabel(name, 'blue');
    onChange([...labelIds, label.id]);
    setNewLabel('');
  }

  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Tag className="h-3.5 w-3.5" />
          {labelIds.length > 0
            ? `${labelIds.length} label${labelIds.length > 1 ? 's' : ''}`
            : 'Labels'}
        </button>
      )}
    >
      {() => (
        <div className="max-h-64 w-56 overflow-y-auto scrollbar-thin">
          {labels.map((label) => (
            <PopoverItem key={label.id} onClick={() => toggle(label.id)}>
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: PROJECT_COLOR_HEX[label.color] }}
              />
              <span className="flex-1">{label.name}</span>
              {labelIds.includes(label.id) && (
                <Check className="h-3.5 w-3.5 text-brand-600" />
              )}
            </PopoverItem>
          ))}
          <div className="mt-1 flex items-center gap-1 border-t border-zinc-100 p-1.5 dark:border-zinc-800">
            <Input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="New label"
              className="h-7 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreate();
                }
              }}
            />
            <button
              type="button"
              onClick={handleCreate}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </Popover>
  );
}
