import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Copy,
  GripVertical,
  MoreHorizontal,
  Pin,
  Star,
  Archive,
  Trash2,
  Pencil,
} from 'lucide-react';
import { TaskCheckbox } from '@/components/ui/TaskCheckbox';
import { Popover, PopoverItem } from '@/components/ui/Popover';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useTaskStore } from '@/store/taskStore';
import { useProjectStore } from '@/store/projectStore';
import { useLabelStore } from '@/store/labelStore';
import { useUIStore } from '@/store/uiStore';
import { PROJECT_COLOR_HEX } from '@/types';
import { formatFriendly, formatTime, isOverdue } from '@/utils/date';
import { cn } from '@/utils/cn';
import type { Task } from '@/types';

interface TaskItemProps {
  task: Task;
  draggable?: boolean;
  onDragStart?: (id: string) => void;
  onDragOver?: (id: string) => void;
  onDrop?: () => void;
  selectable?: boolean;
}

export function TaskItem({
  task,
  draggable,
  onDragStart,
  onDragOver,
  onDrop,
  selectable,
}: TaskItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const toggleComplete = useTaskStore((s) => s.toggleComplete);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const duplicateTask = useTaskStore((s) => s.duplicateTask);
  const archiveTask = useTaskStore((s) => s.archiveTask);
  const togglePin = useTaskStore((s) => s.togglePin);
  const toggleFavorite = useTaskStore((s) => s.toggleFavorite);
  const project = useProjectStore((s) => s.projects.find((p) => p.id === task.projectId));
  const allLabels = useLabelStore((s) => s.labels);
  const labels = useMemo(
    () => allLabels.filter((l) => task.labelIds.includes(l.id)),
    [allLabels, task.labelIds],
  );
  const openTaskDetail = useUIStore((s) => s.openTaskDetail);
  const selectedTaskIds = useUIStore((s) => s.selectedTaskIds);
  const toggleTaskSelection = useUIStore((s) => s.toggleTaskSelection);

  const overdue = isOverdue(task.dueDate, task.completed);
  const subtaskDone = task.subtasks.filter((s) => s.completed).length;
  const isSelected = selectedTaskIds.includes(task.id);

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, height: 0 }}
        draggable={draggable}
        onDragStart={() => onDragStart?.(task.id)}
        onDragOver={(e) => {
          e.preventDefault();
          onDragOver?.(task.id);
        }}
        onDrop={onDrop}
        className={cn(
          'group flex items-start gap-2.5 rounded-xl border border-transparent px-2.5 py-2.5',
          'hover:border-zinc-200 hover:bg-zinc-50 dark:hover:border-zinc-800 dark:hover:bg-zinc-900/60',
          isSelected && 'bg-brand-50 dark:bg-brand-500/10',
        )}
      >
        {draggable && (
          <GripVertical className="mt-1 h-4 w-4 shrink-0 cursor-grab text-zinc-300 opacity-0 group-hover:opacity-100" />
        )}
        {selectable && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleTaskSelection(task.id)}
            className="mt-1.5 h-3.5 w-3.5 shrink-0 accent-brand-600"
          />
        )}

        <div className="mt-0.5">
          <TaskCheckbox
            checked={task.completed}
            priority={task.priority}
            onChange={() => toggleComplete(task.id)}
          />
        </div>

        <button
          type="button"
          onClick={() => openTaskDetail(task.id)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'truncate text-sm text-zinc-800 dark:text-zinc-100',
                task.completed && 'text-zinc-400 line-through dark:text-zinc-600',
              )}
            >
              {task.title}
            </span>
            {task.pinned && (
              <Pin className="h-3 w-3 shrink-0 fill-current text-amber-500" />
            )}
            {task.favorite && (
              <Star className="h-3 w-3 shrink-0 fill-current text-amber-400" />
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {task.dueDate && (
              <span
                className={cn(
                  'text-[11px]',
                  overdue ? 'font-medium text-red-500' : 'text-zinc-400',
                )}
              >
                {formatFriendly(task.dueDate)}
                {task.dueTime ? ` · ${formatTime(task.dueTime)}` : ''}
              </span>
            )}
            {project && (
              <Badge color={PROJECT_COLOR_HEX[project.color]}>{project.name}</Badge>
            )}
            {labels.map((label) => (
              <Badge key={label.id} color={PROJECT_COLOR_HEX[label.color]}>
                {label.name}
              </Badge>
            ))}
            {task.subtasks.length > 0 && (
              <span className="text-[11px] text-zinc-400">
                {subtaskDone}/{task.subtasks.length}
              </span>
            )}
          </div>
        </button>

        <Popover
          align="right"
          trigger={({ toggle }) => (
            <button
              type="button"
              onClick={toggle}
              className="rounded-md p-1 text-zinc-300 opacity-0 hover:bg-zinc-200 hover:text-zinc-600 group-hover:opacity-100 dark:hover:bg-zinc-700"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          )}
        >
          {(close) => (
            <>
              <PopoverItem
                onClick={() => {
                  openTaskDetail(task.id);
                  close();
                }}
              >
                <Pencil className="h-4 w-4" /> Edit
              </PopoverItem>
              <PopoverItem
                onClick={() => {
                  togglePin(task.id);
                  close();
                }}
              >
                <Pin className="h-4 w-4" /> {task.pinned ? 'Unpin' : 'Pin'}
              </PopoverItem>
              <PopoverItem
                onClick={() => {
                  toggleFavorite(task.id);
                  close();
                }}
              >
                <Star className="h-4 w-4" /> {task.favorite ? 'Unfavorite' : 'Favorite'}
              </PopoverItem>
              <PopoverItem
                onClick={() => {
                  duplicateTask(task.id);
                  close();
                }}
              >
                <Copy className="h-4 w-4" /> Duplicate
              </PopoverItem>
              <PopoverItem
                onClick={() => {
                  archiveTask(task.id, true);
                  close();
                }}
              >
                <Archive className="h-4 w-4" /> Archive
              </PopoverItem>
              <PopoverItem
                className="text-red-500 dark:text-red-400"
                onClick={() => {
                  setConfirmDelete(true);
                  close();
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </PopoverItem>
            </>
          )}
        </Popover>
      </motion.div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete task?"
        description={`"${task.title}" will be permanently removed.`}
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          deleteTask(task.id);
          setConfirmDelete(false);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
