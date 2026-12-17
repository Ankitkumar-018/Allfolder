import { Maximize2, Search, Sun, Moon } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { useUIStore } from '@/store/uiStore';
import { useSettingsStore } from '@/store/settingsStore';

export function PopupHeader() {
  const openSearch = useUIStore((s) => s.openSearch);
  const theme = useSettingsStore((s) => s.settings.theme);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  async function openSidePanel() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.windowId !== undefined) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
    }
  }

  return (
    <div className="no-drag flex items-center justify-between border-b border-zinc-100 px-3 py-2.5 dark:border-zinc-800">
      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Flow</span>
      <div className="flex items-center gap-0.5">
        <IconButton label="Search" size="sm" onClick={openSearch}>
          <Search className="h-4 w-4" />
        </IconButton>
        <IconButton
          label="Toggle theme"
          size="sm"
          onClick={() => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </IconButton>
        <IconButton label="Open full view" size="sm" onClick={openSidePanel}>
          <Maximize2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
}
