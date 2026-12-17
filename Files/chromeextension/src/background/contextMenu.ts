import { quickCreateTask } from './quickCreateTask';

const MENU_ID = 'flow-add-selection-as-task';

export function registerContextMenu(): void {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: 'Add “%s” as a task in Flow',
    contexts: ['selection'],
  });
}

export async function handleContextMenuClick(
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab,
): Promise<void> {
  if (info.menuItemId !== MENU_ID || !info.selectionText) return;

  const task = await quickCreateTask(
    info.selectionText,
    info.pageUrl ? `From: ${info.pageUrl}` : '',
  );

  chrome.notifications.create(`flow-task-created-${task.id}`, {
    type: 'basic',
    iconUrl: 'public/icons/icon128.png',
    title: 'Task added to Flow',
    message: task.title,
    priority: 1,
  });

  if (tab?.id !== undefined) {
    chrome.tabs
      .sendMessage(tab.id, { type: 'flow:task-created', text: task.title })
      .catch(() => undefined);
  }
}
