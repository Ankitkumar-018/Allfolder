export type Priority = 1 | 2 | 3 | 4;

export type RecurrenceFreq = 'daily' | 'weekdays' | 'weekly' | 'monthly' | 'yearly';

export interface RecurrenceRule {
  freq: RecurrenceFreq;
  interval: number;
  byDay?: number[];
  endDate?: string | null;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}

export interface Reminder {
  id: string;
  /** ISO datetime the reminder should fire at */
  remindAt: string;
  fired: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  notes: string;
  completed: boolean;
  completedAt: string | null;
  archived: boolean;
  priority: Priority;
  dueDate: string | null;
  dueTime: string | null;
  projectId: string;
  workspaceId: string;
  labelIds: string[];
  subtasks: Subtask[];
  reminders: Reminder[];
  recurrence: RecurrenceRule | null;
  estimatedMinutes: number | null;
  pomodorosSpent: number;
  pinned: boolean;
  favorite: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskDraft = Pick<Task, 'title'> &
  Partial<
    Omit<Task, 'id' | 'title' | 'createdAt' | 'updatedAt' | 'order' | 'completedAt'>
  >;

export const PRIORITY_LABEL: Record<Priority, string> = {
  1: 'Priority 1',
  2: 'Priority 2',
  3: 'Priority 3',
  4: 'Priority 4',
};
