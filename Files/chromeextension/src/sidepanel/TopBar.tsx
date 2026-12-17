import { Plus, Search, Sun, Moon, LayoutGrid } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/store/uiStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useVisibleTasks } from '@/hooks/useVisibleTasks';

export function TopBar() {
  const { title } = useVisibleTasks();
  const openSearch = useUIStore((s) => s.openSearch);
  const openQuickAdd = useUIStore((s) => s.openQuickAdd);
  const theme = useSettingsStore((s) => s.settings.theme);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  return (
    <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3 dark:border-zinc-800">
      <div className="flex items-center gap-2">
        <LayoutGrid className="h-4 w-4 text-zinc-400" />
        <h1 className="text-sm font-semibold capitalize text-zinc-800 dark:text-zinc-100">
          {title}
        </h1>
      </div>
      <div className="flex items-center gap-1">
        <IconButton label="Search" onClick={openSearch}>
          <Search className="h-4 w-4" />
        </IconButton>
        <IconButton
          label="Toggle theme"
          onClick={() => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </IconButton>
        <Button size="sm" onClick={openQuickAdd}>
          <Plus className="h-3.5 w-3.5" /> Add task
        </Button>
      </div>
    </div>
  );
}
