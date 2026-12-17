import { useEffect, useState } from 'react';
import { AlarmClock, Clock3, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { PriorityMenu } from '@/components/ui/PriorityMenu';
import { DueDatePicker } from '@/components/ui/DueDatePicker';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ProjectPicker } from './ProjectPicker';
import { LabelPicker } from './LabelPicker';
import { RecurrencePicker } from './RecurrencePicker';
import { SubtaskEditor } from './SubtaskEditor';
import { NotesEditor } from './NotesEditor';
import { useTaskStore } from '@/store/taskStore';
import { useUIStore } from '@/store/uiStore';
import { createId } from '@/utils/id';
import type { Task } from '@/types';

export function TaskEditorModal() {
  const selectedTaskId = useUIStore((s) => s.selectedTaskId);
  const closeTaskDetail = useUIStore((s) => s.closeTaskDetail);
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === selectedTaskId));
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const [draft, setDraft] = useState<Task | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setDraft(task ?? null);
  }, [task]);

  if (!task || !draft) return null;

  function patch(update: Partial<Task>) {
    setDraft((d) => (d ? { ...d, ...update } : d));
    updateTask(task!.id, update);
  }

  function toggleReminder() {
    if (!draft) return;
    if (draft.reminders.length > 0) {
      patch({ reminders: [] });
      return;
    }
    if (!draft.dueDate) return;
    const remindAt = new Date(
      `${draft.dueDate}T${draft.dueTime ?? '09:00'}:00`,
    ).toISOString();
    patch({ reminders: [{ id: createId(), remindAt, fired: false }] });
  }

  return (
    <>
      <Modal
        open={Boolean(selectedTaskId)}
        onClose={closeTaskDetail}
        className="max-w-xl"
      >
        <div className="max-h-[80vh] overflow-y-auto scrollbar-thin px-5 py-4">
          <Input
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
            className="border-none px-0 text-base font-medium shadow-none focus:ring-0"
            placeholder="Task title"
          />
          <Textarea
            value={draft.description}
            onChange={(e) => patch({ description: e.target.value })}
            placeholder="Description"
            rows={2}
            className="mt-1"
          />

          <div className="mt-3 flex flex-wrap items-center gap-1">
            <PriorityMenu
              priority={draft.priority}
              onChange={(priority) => patch({ priority })}
            />
            <DueDatePicker
              dueDate={draft.dueDate}
              onChange={(dueDate) => patch({ dueDate })}
            />
            {draft.dueDate && (
              <input
                type="time"
                value={draft.dueTime ?? ''}
                onChange={(e) => patch({ dueTime: e.target.value || null })}
                className="rounded-md border-none bg-transparent px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              />
            )}
            <ProjectPicker
              projectId={draft.projectId}
              onChange={(projectId) => patch({ projectId })}
            />
            <LabelPicker
              labelIds={draft.labelIds}
              onChange={(labelIds) => patch({ labelIds })}
            />
            <RecurrencePicker
              recurrence={draft.recurrence}
              onChange={(recurrence) => patch({ recurrence })}
            />
            {draft.dueDate && (
              <button
                type="button"
                onClick={toggleReminder}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <AlarmClock className="h-3.5 w-3.5" />
                {draft.reminders.length > 0 ? 'Reminder on' : 'Remind me'}
              </button>
            )}
            <label className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-600 dark:text-zinc-300">
              <Clock3 className="h-3.5 w-3.5" />
              <input
                type="number"
                min={0}
                value={draft.estimatedMinutes ?? ''}
                onChange={(e) =>
                  patch({
                    estimatedMinutes: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Est. min"
                className="w-16 bg-transparent focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4">
            <p className="mb-1.5 text-xs font-medium text-zinc-500">Subtasks</p>
            <SubtaskEditor
              subtasks={draft.subtasks}
              onChange={(subtasks) => patch({ subtasks })}
            />
          </div>

          <div className="mt-4">
            <NotesEditor notes={draft.notes} onChange={(notes) => patch({ notes })} />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-3 dark:border-zinc-800">
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
          <Button size="sm" onClick={closeTaskDetail}>
            Done
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete task?"
        description={`"${task.title}" will be permanently removed.`}
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          deleteTask(task.id);
          setConfirmDelete(false);
          closeTaskDetail();
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
