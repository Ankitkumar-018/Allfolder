import { taskRepository } from '@/services/repositories/taskRepository';
import { projectRepository } from '@/services/repositories/projectRepository';
import { createId } from '@/utils/id';
import type { Task } from '@/types';

export async function quickCreateTask(title: string, description = ''): Promise<Task> {
  const [projects, tasks] = await Promise.all([
    projectRepository.all(),
    taskRepository.all(),
  ]);
  const defaultProject = projects.find((p) => p.isDefault) ?? projects[0];
  const now = new Date().toISOString();

  const task: Task = {
    id: createId(),
    title: title.slice(0, 200).trim(),
    description,
    notes: '',
    completed: false,
    completedAt: null,
    archived: false,
    priority: 4,
    dueDate: null,
    dueTime: null,
    projectId: defaultProject?.id ?? '',
    workspaceId: 'default',
    labelIds: [],
    subtasks: [],
    reminders: [],
    recurrence: null,
    estimatedMinutes: null,
    pomodorosSpent: 0,
    pinned: false,
    favorite: false,
    order: tasks.length,
    createdAt: now,
    updatedAt: now,
  };

  await taskRepository.insert(task);
  return task;
}
