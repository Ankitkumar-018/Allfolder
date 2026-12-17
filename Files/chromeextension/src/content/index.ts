import { showToast } from './toast';

chrome.runtime.onMessage.addListener((message: { type?: string; text?: string }) => {
  if (message?.type === 'flow:task-created') {
    showToast(`✓ Added to Flow: ${message.text ?? ''}`);
  }
});
