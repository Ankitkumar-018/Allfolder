import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';

/** Reacts to commands forwarded from the background service worker (e.g. keyboard shortcuts). */
export function useRuntimeMessages(): void {
  const openQuickAdd = useUIStore((s) => s.openQuickAdd);
  const openSearch = useUIStore((s) => s.openSearch);

  useEffect(() => {
    function handleMessage(message: { type?: string }) {
      if (message?.type === 'flow:open-quick-add') openQuickAdd();
      if (message?.type === 'flow:open-search') openSearch();
    }
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [openQuickAdd, openSearch]);
}
