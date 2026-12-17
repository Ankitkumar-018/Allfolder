import type { BuiltInFilterId } from '@/types/filter';
import type { Task } from '@/types/task';
import { isDueThisWeek, isDueToday, isDueTomorrow, isOverdue } from './date';

export function matchesBuiltInFilter(
  task: Task,
  filter: BuiltInFilterId,
  weekStartsOn: 0 | 1,
): boolean {
  switch (filter) {
    case 'today':
      return isDueToday(task.dueDate) && !task.completed;
    case 'tomorrow':
      return isDueTomorrow(task.dueDate) && !task.completed;
    case 'this-week':
      return isDueThisWeek(task.dueDate, weekStartsOn) && !task.completed;
    case 'high-priority':
      return task.priority === 1 && !task.completed;
    case 'completed':
      return task.completed;
    case 'pending':
      return !task.completed;
    case 'overdue':
      return isOverdue(task.dueDate, task.completed);
    case 'favorites':
      return task.favorite;
    case 'pinned':
      return task.pinned;
    default:
      return true;
  }
}

export const BUILT_IN_FILTERS: { id: BuiltInFilterId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'this-week', label: 'This Week' },
  { id: 'high-priority', label: 'High Priority' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
];
