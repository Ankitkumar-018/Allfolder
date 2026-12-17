import { quickCreateTask } from './quickCreateTask';

export function registerOmnibox(): void {
  chrome.omnibox.setDefaultSuggestion({
    description: 'Press Enter to add this as a task in Flow',
  });

  chrome.omnibox.onInputChanged.addListener((text, suggest) => {
    if (!text.trim()) return;
    suggest([{ content: text, description: `Add task: <match>${text}</match>` }]);
  });

  chrome.omnibox.onInputEntered.addListener(async (text) => {
    const title = text.trim();
    if (!title) return;
    const task = await quickCreateTask(title);
    chrome.notifications.create(`flow-task-created-${task.id}`, {
      type: 'basic',
      iconUrl: 'public/icons/icon128.png',
      title: 'Task added to Flow',
      message: task.title,
      priority: 1,
    });
  });
}
