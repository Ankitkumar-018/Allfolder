import { STORAGE_KEYS } from '@/services/storage/keys';
import { ensureSeedData } from './seed';
import { refreshBadge } from './badge';
import { syncReminderAlarms, handleReminderAlarm } from './reminders';
import { registerContextMenu, handleContextMenuClick } from './contextMenu';
import { registerOmnibox } from './omnibox';
import { handlePomodoroAlarm } from './pomodoroAlarm';
import { POMODORO_ALARM_NAME } from '@/services/pomodoroService';
import {
  syncDailyDigestAlarm,
  handleDailyDigestAlarm,
  DAILY_DIGEST_ALARM,
} from './dailyDigest';

async function bootstrap(): Promise<void> {
  await ensureSeedData();
  await Promise.all([refreshBadge(), syncReminderAlarms(), syncDailyDigestAlarm()]);
}

chrome.runtime.onInstalled.addListener(() => {
  registerContextMenu();
  registerOmnibox();
  bootstrap();
});

chrome.runtime.onStartup.addListener(() => {
  bootstrap();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  if (STORAGE_KEYS.tasks in changes) {
    refreshBadge();
    syncReminderAlarms();
  }
  if (STORAGE_KEYS.settings in changes) {
    syncReminderAlarms();
    syncDailyDigestAlarm();
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === POMODORO_ALARM_NAME) {
    await handlePomodoroAlarm();
    return;
  }
  if (alarm.name === DAILY_DIGEST_ALARM) {
    await handleDailyDigestAlarm();
    return;
  }
  await handleReminderAlarm(alarm.name);
});

chrome.contextMenus.onClicked.addListener(handleContextMenuClick);

chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.windowId === undefined) return;

  if (command === 'quick-add') {
    await chrome.sidePanel.open({ windowId: tab.windowId });
    chrome.runtime.sendMessage({ type: 'flow:open-quick-add' });
  } else if (command === 'open-search') {
    await chrome.sidePanel.open({ windowId: tab.windowId });
    chrome.runtime.sendMessage({ type: 'flow:open-search' });
  }
});
