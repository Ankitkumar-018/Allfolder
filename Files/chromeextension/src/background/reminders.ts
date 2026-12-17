import { taskRepository } from '@/services/repositories/taskRepository';
import { loadSettings } from '@/services/settingsService';
import { playNotificationSound } from './offscreen';
import type { Task } from '@/types';

const REMINDER_PREFIX = 'flow-reminder:';

function alarmName(task: Task, reminderId: string): string {
  return `${REMINDER_PREFIX}${task.id}:${reminderId}`;
}

function parseAlarmName(name: string): { taskId: string; reminderId: string } | null {
  if (!name.startsWith(REMINDER_PREFIX)) return null;
  const [, taskId, reminderId] = name.split(':');
  return { taskId, reminderId };
}

/** Reconciles chrome.alarms with each task's pending reminders. */
export async function syncReminderAlarms(): Promise<void> {
  const settings = await loadSettings();
  const existing = await chrome.alarms.getAll();
  const existingReminderAlarms = existing.filter((a) =>
    a.name.startsWith(REMINDER_PREFIX),
  );
  for (const alarm of existingReminderAlarms) {
    await chrome.alarms.clear(alarm.name);
  }

  if (!settings.notifications.enabled || !settings.notifications.dueDateReminders) return;

  const tasks = await taskRepository.all();
  for (const task of tasks) {
    if (task.completed || task.archived) continue;
    for (const reminder of task.reminders) {
      if (reminder.fired) continue;
      const when = new Date(reminder.remindAt).getTime();
      if (Number.isNaN(when)) continue;
      await chrome.alarms.create(alarmName(task, reminder.id), { when });
    }
  }
}

export async function handleReminderAlarm(alarmName: string): Promise<boolean> {
  const parsed = parseAlarmName(alarmName);
  if (!parsed) return false;

  const task = await taskRepository.findById(parsed.taskId);
  if (!task) return true;

  const settings = await loadSettings();
  if (settings.notifications.enabled) {
    chrome.notifications.create(`flow-reminder-${task.id}`, {
      type: 'basic',
      iconUrl: 'public/icons/icon128.png',
      title: task.title,
      message: task.dueDate ? `Due ${task.dueDate}` : 'Reminder',
      priority: 2,
    });
    if (settings.notifications.sound) {
      await playNotificationSound();
    }
  }

  const reminders = task.reminders.map((r) =>
    r.id === parsed.reminderId ? { ...r, fired: true } : r,
  );
  await taskRepository.update(task.id, { reminders });
  return true;
}
