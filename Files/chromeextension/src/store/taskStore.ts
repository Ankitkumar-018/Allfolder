import { create } from 'zustand';
import type { Subtask, Task, TaskDraft } from '@/types';
import { taskRepository } from '@/services/repositories/taskRepository';
import { createId } from '@/utils/id';
import { nextOccurrence } from '@/utils/recurrence';

interface TaskState {
  tasks: Task[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  createTask: (draft: TaskDraft) => Promise<Task>;
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  duplicateTask: (id: string) => Promise<Task | undefined>;
  archiveTask: (id: string, archived: boolean) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  bulkDelete: (ids: string[]) => Promise<void>;
  bulkComplete: (ids: string[]) => Promise<void>;
  reorderTasks: (orderedIds: string[]) => Promise<void>;
  moveToDate: (id: string, dueDate: string | null) => Promise<void>;
  addSubtask: (taskId: string, title: string) => Promise<void>;
  toggleSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  removeSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
}

function nowISO(): string {
  return new Date().toISOString();
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  hydrated: false,

  hydrate: async () => {
    const tasks = await taskRepository.all();
    set({ tasks, hydrated: true });
    taskRepository.subscribe((tasks) => set({ tasks }));
  },

  createTask: async (draft) => {
    const tasks = get().tasks;
    const task: Task = {
      id: createId(),
      title: draft.title,
      description: draft.description ?? '',
      notes: draft.notes ?? '',
      completed: false,
      completedAt: null,
      archived: false,
      priority: draft.priority ?? 4,
      dueDate: draft.dueDate ?? null,
      dueTime: draft.dueTime ?? null,
      projectId: draft.projectId ?? '',
      workspaceId: draft.workspaceId ?? 'default',
      labelIds: draft.labelIds ?? [],
      subtasks: draft.subtasks ?? [],
      reminders: draft.reminders ?? [],
      recurrence: draft.recurrence ?? null,
      estimatedMinutes: draft.estimatedMinutes ?? null,
      pomodorosSpent: 0,
      pinned: draft.pinned ?? false,
      favorite: draft.favorite ?? false,
      order: tasks.length,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    const next = [...tasks, task];
    set({ tasks: next });
    await taskRepository.insert(task);
    return task;
  },

  updateTask: async (id, patch) => {
    const next = get().tasks.map((t) =>
      t.id === id ? { ...t, ...patch, updatedAt: nowISO() } : t,
    );
    set({ tasks: next });
    await taskRepository.update(id, { ...patch, updatedAt: nowISO() } as Partial<Task>);
  },

  deleteTask: async (id) => {
    set({ tasks: get().tasks.filter((t) => t.id !== id) });
    await taskRepository.remove(id);
  },

  duplicateTask: async (id) => {
    const source = get().tasks.find((t) => t.id === id);
    if (!source) return undefined;
    const copy: Task = {
      ...source,
      id: createId(),
      title: `${source.title} (copy)`,
      completed: false,
      completedAt: null,
      subtasks: source.subtasks.map((s) => ({ ...s, id: createId(), completed: false })),
      order: get().tasks.length,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    set({ tasks: [...get().tasks, copy] });
    await taskRepository.insert(copy);
    return copy;
  },

  archiveTask: async (id, archived) => {
    await get().updateTask(id, { archived });
  },

  toggleComplete: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    const completing = !task.completed;

    if (completing && task.recurrence && task.dueDate) {
      await get().updateTask(id, { completed: true, completedAt: nowISO() });
      const upcomingDue = nextOccurrence(task.dueDate, task.recurrence);
      if (upcomingDue) {
        const clone: Task = {
          ...task,
          id: createId(),
          completed: false,
          completedAt: null,
          dueDate: upcomingDue,
          subtasks: task.subtasks.map((s) => ({ ...s, completed: false })),
          pomodorosSpent: 0,
          order: get().tasks.length,
          createdAt: nowISO(),
          updatedAt: nowISO(),
        };
        set({ tasks: [...get().tasks, clone] });
        await taskRepository.insert(clone);
      }
      return;
    }

    await get().updateTask(id, {
      completed: completing,
      completedAt: completing ? nowISO() : null,
    });
  },

  bulkDelete: async (ids) => {
    const idSet = new Set(ids);
    set({ tasks: get().tasks.filter((t) => !idSet.has(t.id)) });
    await taskRepository.removeMany(ids);
  },

  bulkComplete: async (ids) => {
    for (const id of ids) {
      await get().toggleComplete(id);
    }
  },

  reorderTasks: async (orderedIds) => {
    const patchById: Record<string, Partial<Task>> = {};
    orderedIds.forEach((id, index) => {
      patchById[id] = { order: index };
    });
    const next = get().tasks.map((t) =>
      patchById[t.id] ? { ...t, ...patchById[t.id] } : t,
    );
    set({ tasks: next });
    await taskRepository.upsertMany(patchById);
  },

  moveToDate: async (id, dueDate) => {
    await get().updateTask(id, { dueDate });
  },

  addSubtask: async (taskId, title) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;
    const subtask: Subtask = {
      id: createId(),
      title,
      completed: false,
      order: task.subtasks.length,
    };
    await get().updateTask(taskId, { subtasks: [...task.subtasks, subtask] });
  },

  toggleSubtask: async (taskId, subtaskId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;
    const subtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s,
    );
    await get().updateTask(taskId, { subtasks });
  },

  removeSubtask: async (taskId, subtaskId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;
    await get().updateTask(taskId, {
      subtasks: task.subtasks.filter((s) => s.id !== subtaskId),
    });
  },

  togglePin: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    await get().updateTask(id, { pinned: !task.pinned });
  },

  toggleFavorite: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    await get().updateTask(id, { favorite: !task.favorite });
  },
}));
