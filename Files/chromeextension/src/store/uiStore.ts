import { create } from 'zustand';
import type { BuiltInFilterId } from '@/types';

export type ViewSelection =
  | { type: 'dashboard' }
  | { type: 'project'; projectId: string }
  | { type: 'label'; labelId: string }
  | { type: 'filter'; filterId: BuiltInFilterId }
  | { type: 'custom-filter'; filterId: string }
  | { type: 'calendar' }
  | { type: 'statistics' }
  | { type: 'settings' }
  | { type: 'pomodoro' };

interface UIState {
  view: ViewSelection;
  searchQuery: string;
  isSearchOpen: boolean;
  isQuickAddOpen: boolean;
  selectedTaskId: string | null;
  selectedTaskIds: string[];
  setView: (view: ViewSelection) => void;
  setSearchQuery: (query: string) => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickAdd: () => void;
  closeQuickAdd: () => void;
  openTaskDetail: (id: string) => void;
  closeTaskDetail: () => void;
  toggleTaskSelection: (id: string) => void;
  clearTaskSelection: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  view: { type: 'dashboard' },
  searchQuery: '',
  isSearchOpen: false,
  isQuickAddOpen: false,
  selectedTaskId: null,
  selectedTaskIds: [],

  setView: (view) => set({ view, selectedTaskIds: [] }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false, searchQuery: '' }),
  openQuickAdd: () => set({ isQuickAddOpen: true }),
  closeQuickAdd: () => set({ isQuickAddOpen: false }),
  openTaskDetail: (id) => set({ selectedTaskId: id }),
  closeTaskDetail: () => set({ selectedTaskId: null }),

  toggleTaskSelection: (id) => {
    const selected = get().selectedTaskIds;
    set({
      selectedTaskIds: selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    });
  },
  clearTaskSelection: () => set({ selectedTaskIds: [] }),
}));
