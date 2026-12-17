import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { useProjectStore } from '@/store/projectStore';
import { useLabelStore } from '@/store/labelStore';
import { useFilterStore } from '@/store/filterStore';
import { PROJECT_COLOR_HEX, type Priority, type ProjectColor } from '@/types';
import { cn } from '@/utils/cn';

interface CustomFilterModalProps {
  open: boolean;
  onClose: () => void;
}

export function CustomFilterModal({ open, onClose }: CustomFilterModalProps) {
  const projects = useProjectStore((s) => s.projects);
  const labels = useLabelStore((s) => s.labels);
  const createFilter = useFilterStore((s) => s.createFilter);
  const [name, setName] = useState('');
  const [color, setColor] = useState<ProjectColor>('violet');
  const [projectIds, setProjectIds] = useState<string[]>([]);
  const [labelIds, setLabelIds] = useState<string[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);

  function toggle<T>(list: T[], value: T, setter: (v: T[]) => void) {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await createFilter({
      name: trimmed,
      color: PROJECT_COLOR_HEX[color],
      projectIds,
      labelIds,
      priorities,
    });
    setName('');
    setProjectIds([]);
    setLabelIds([]);
    setPriorities([]);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="New filter">
      <div className="space-y-4 px-5 py-4">
        <div className="flex items-center gap-2">
          <ColorPicker color={color} onChange={setColor} />
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Filter name"
          />
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-zinc-500">Projects</p>
          <div className="flex flex-wrap gap-1.5">
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(projectIds, p.id, setProjectIds)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs',
                  projectIds.includes(p.id)
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300',
                )}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-zinc-500">Labels</p>
          <div className="flex flex-wrap gap-1.5">
            {labels.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => toggle(labelIds, l.id, setLabelIds)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs',
                  labelIds.includes(l.id)
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300',
                )}
              >
                #{l.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-zinc-500">Priority</p>
          <div className="flex flex-wrap gap-1.5">
            {([1, 2, 3, 4] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => toggle(priorities, p, setPriorities)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs',
                  priorities.includes(p)
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300',
                )}
              >
                P{p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!name.trim()}>
            Create filter
          </Button>
        </div>
      </div>
    </Modal>
  );
}
