import { Search, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useUIStore } from '@/store/uiStore';
import { useVisibleTasks } from '@/hooks/useVisibleTasks';
import { TaskList } from '@/features/tasks/TaskList';

export function SearchOverlay() {
  const isSearchOpen = useUIStore((s) => s.isSearchOpen);
  const closeSearch = useUIStore((s) => s.closeSearch);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const { tasks } = useVisibleTasks();

  return (
    <Modal open={isSearchOpen} onClose={closeSearch} className="max-w-lg">
      <div className="flex items-center gap-2 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
        <Search className="h-4 w-4 text-zinc-400" />
        <input
          autoFocus
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tasks, labels, projects…"
          className="flex-1 bg-transparent text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
        />
        <button
          onClick={closeSearch}
          className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto scrollbar-thin p-2">
        {searchQuery.trim() ? (
          <TaskList
            tasks={tasks}
            reorderable={false}
            selectable={false}
            emptyTitle="No matches"
          />
        ) : (
          <p className="px-2 py-6 text-center text-xs text-zinc-400">
            Start typing to search across all tasks, labels and projects.
          </p>
        )}
      </div>
    </Modal>
  );
}
