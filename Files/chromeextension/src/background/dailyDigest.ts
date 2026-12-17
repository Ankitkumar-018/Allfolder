import { taskRepository } from '@/services/repositories/taskRepository';
import { loadSettings } from '@/services/settingsService';
import { isDueToday, isOverdue } from '@/utils/date';

export const DAILY_DIGEST_ALARM = 'flow-daily-digest';

function nextDigestTime(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  const next = new Date();
  next.setHours(hours, minutes, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  return next.getTime();
}

export async function syncDailyDigestAlarm(): Promise<void> {
  await chrome.alarms.clear(DAILY_DIGEST_ALARM);
  const settings = await loadSettings();
  if (!settings.notifications.enabled || !settings.notifications.dailyDigest) return;

  await chrome.alarms.create(DAILY_DIGEST_ALARM, {
    when: nextDigestTime(settings.notifications.dailyDigestTime),
    periodInMinutes: 24 * 60,
  });
}

export async function handleDailyDigestAlarm(): Promise<void> {
  const tasks = await taskRepository.all();
  const pending = tasks.filter(
    (t) =>
      !t.completed &&
      !t.archived &&
      (isDueToday(t.dueDate) || isOverdue(t.dueDate, t.completed)),
  );

  chrome.notifications.create('flow-daily-digest', {
    type: 'basic',
    iconUrl: 'public/icons/icon128.png',
    title: 'Your day ahead',
    message:
      pending.length > 0
        ? `You have ${pending.length} task${pending.length > 1 ? 's' : ''} due today.`
        : 'Nothing due today — enjoy the clear schedule!',
    priority: 1,
  });
}
