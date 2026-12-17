import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PriorityMenu } from '@/components/ui/PriorityMenu';
import { DueDatePicker } from '@/components/ui/DueDatePicker';
import { useTaskStore } from '@/store/taskStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useProjectStore } from '@/store/projectStore';
import type { Priority } from '@/types';

interface QuickAddBarProps {
  defaultProjectId?: string;
  autoFocus?: boolean;
  onCreated?: () => void;
}

export function QuickAddBar({
  defaultProjectId,
  autoFocus,
  onCreated,
}: QuickAddBarProps) {
  const createTask = useTaskStore((s) => s.createTask);
  const defaultPriority = useSettingsStore((s) => s.settings.defaultPriority);
  const defaultProject = useProjectStore((s) => s.projects.find((p) => p.isDefault));
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>(defaultPriority);
  const [dueDate, setDueDate] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await createTask({
      title: trimmed,
      priority,
      dueDate,
      projectId: defaultProjectId ?? defaultProject?.id ?? '',
    });
    setTitle('');
    setDueDate(null);
    setPriority(defaultPriority);
    onCreated?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-2.5 shadow-sm dark:border-zinc-800 dark:bg-surface-dark-muted"
    >
      <Input
        autoFocus={autoFocus}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a task… e.g. Draft Q3 report"
        className="border-none px-0 shadow-none focus:ring-0"
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <PriorityMenu priority={priority} onChange={setPriority} />
          <DueDatePicker dueDate={dueDate} onChange={setDueDate} />
        </div>
        <Button type="submit" size="sm" disabled={!title.trim()}>
          <Plus className="h-3.5 w-3.5" /> Add
        </Button>
      </div>
    </form>
  );
}
