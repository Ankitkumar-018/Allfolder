import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useLabelStore } from '@/store/labelStore';
import { useUIStore } from '@/store/uiStore';
import type { Label } from '@/types';

export function LabelManager() {
  const labels = useLabelStore((s) => s.labels);
  const createLabel = useLabelStore((s) => s.createLabel);
  const updateLabel = useLabelStore((s) => s.updateLabel);
  const deleteLabel = useLabelStore((s) => s.deleteLabel);
  const setView = useUIStore((s) => s.setView);
  const [name, setName] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Label | null>(null);

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await createLabel(trimmed, 'zinc');
    setName('');
  }

  return (
    <div className="space-y-1">
      {labels.map((label) => (
        <div
          key={label.id}
          className="flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
        >
          <ColorPicker
            color={label.color}
            onChange={(color) => updateLabel(label.id, { color })}
          />
          <button
            type="button"
            onClick={() => setView({ type: 'label', labelId: label.id })}
            className="flex-1 truncate text-left text-sm text-zinc-700 dark:text-zinc-200"
          >
            #{label.name}
          </button>
          <button
            type="button"
            onClick={() => setPendingDelete(label)}
            className="text-zinc-300 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}

      <div className="flex items-center gap-1.5 pt-1">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New label"
          className="h-8 text-xs"
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <Button size="sm" onClick={handleCreate}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete label?"
        description={
          pendingDelete
            ? `#${pendingDelete.name} will be removed from all tasks.`
            : undefined
        }
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          if (pendingDelete) deleteLabel(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
