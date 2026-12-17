import { taskRepository } from '@/services/repositories/taskRepository';
import { isDueToday, isOverdue } from '@/utils/date';

export async function refreshBadge(): Promise<void> {
  const tasks = await taskRepository.all();
  const pending = tasks.filter(
    (t) =>
      !t.completed &&
      !t.archived &&
      (isDueToday(t.dueDate) || isOverdue(t.dueDate, t.completed)),
  );

  await chrome.action.setBadgeText({
    text: pending.length > 0 ? String(pending.length) : '',
  });
  await chrome.action.setBadgeBackgroundColor({ color: '#6c5cf5' });
}
