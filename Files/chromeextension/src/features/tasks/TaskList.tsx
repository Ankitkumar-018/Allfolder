import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CheckCircle2, ListChecks, Trash2, X } from 'lucide-react';
import { TaskItem } from './TaskItem';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { useTaskStore } from '@/store/taskStore';
import { useUIStore } from '@/store/uiStore';
import type { Task } from '@/types';

interface TaskListProps {
  tasks: Task[];
  emptyTitle?: string;
  emptyDescription?: string;
  reorderable?: boolean;
  selectable?: boolean;
}

export function TaskList({
  tasks,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Add a task to get started.',
  reorderable = true,
  selectable = true,
}: TaskListProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const reorderTasks = useTaskStore((s) => s.reorderTasks);
  const bulkDelete = useTaskStore((s) => s.bulkDelete);
  const bulkComplete = useTaskStore((s) => s.bulkComplete);
  const selectedTaskIds = useUIStore((s) => s.selectedTaskIds);
  const clearTaskSelection = useUIStore((s) => s.clearTaskSelection);

  if (tasks.length === 0) {
    return (
      <EmptyState icon={ListChecks} title={emptyTitle} description={emptyDescription} />
    );
  }

  function handleDrop() {
    if (!dragId || !overId || dragId === overId) {
      setDragId(null);
      setOverId(null);
      return;
    }
    const ids = tasks.map((t) => t.id);
    const fromIndex = ids.indexOf(dragId);
    const toIndex = ids.indexOf(overId);
    ids.splice(fromIndex, 1);
    ids.splice(toIndex, 0, dragId);
    reorderTasks(ids);
    setDragId(null);
    setOverId(null);
  }

  return (
    <div className="flex flex-col gap-0.5">
      {selectedTaskIds.length > 0 && (
        <div className="sticky top-0 z-10 mb-2 flex items-center justify-between rounded-xl bg-zinc-900 px-3 py-2 text-white shadow-soft dark:bg-zinc-100 dark:text-zinc-900">
          <span className="text-xs font-medium">{selectedTaskIds.length} selected</span>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => bulkComplete(selectedTaskIds)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Complete
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => bulkDelete(selectedTaskIds)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={clearTaskSelection}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
      <AnimatePresence initial={false}>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            draggable={reorderable}
            selectable={selectable}
            onDragStart={setDragId}
            onDragOver={setOverId}
            onDrop={handleDrop}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
