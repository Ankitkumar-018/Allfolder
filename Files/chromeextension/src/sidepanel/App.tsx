import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ViewRouter } from './ViewRouter';
import { QuickAddModal } from './QuickAddModal';
import { SearchOverlay } from '@/features/search/SearchOverlay';
import { TaskEditorModal } from '@/features/tasks/TaskEditorModal';
import { useHydrateStores } from '@/hooks/useHydrateStores';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useRuntimeMessages } from '@/hooks/useRuntimeMessages';

export default function App() {
  const ready = useHydrateStores();
  useKeyboardShortcuts();
  useRuntimeMessages();

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-zinc-400">
        Loading Flow…
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-surface-dark">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <ViewRouter />
        </main>
      </div>

      <QuickAddModal />
      <SearchOverlay />
      <TaskEditorModal />
    </div>
  );
}
