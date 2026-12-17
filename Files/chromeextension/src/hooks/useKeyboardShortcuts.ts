import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useTaskStore } from '@/store/taskStore';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

/** App-level shortcuts: a=add task, /=search, e=complete selection, del=delete selection. */
export function useKeyboardShortcuts(): void {
  const openQuickAdd = useUIStore((s) => s.openQuickAdd);
  const openSearch = useUIStore((s) => s.openSearch);
  const selectedTaskIds = useUIStore((s) => s.selectedTaskIds);
  const clearTaskSelection = useUIStore((s) => s.clearTaskSelection);
  const bulkComplete = useTaskStore((s) => s.bulkComplete);
  const bulkDelete = useTaskStore((s) => s.bulkDelete);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'a') {
        e.preventDefault();
        openQuickAdd();
      } else if (e.key === '/') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'e' && selectedTaskIds.length > 0) {
        e.preventDefault();
        bulkComplete(selectedTaskIds);
        clearTaskSelection();
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedTaskIds.length > 0
      ) {
        e.preventDefault();
        bulkDelete(selectedTaskIds);
        clearTaskSelection();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    openQuickAdd,
    openSearch,
    selectedTaskIds,
    bulkComplete,
    bulkDelete,
    clearTaskSelection,
  ]);
}
