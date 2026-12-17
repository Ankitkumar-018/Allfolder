import { create } from 'zustand';
import type { CustomFilter } from '@/types';
import { customFilterRepository } from '@/services/repositories/customFilterRepository';
import { createId } from '@/utils/id';

interface FilterState {
  customFilters: CustomFilter[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  createFilter: (filter: Omit<CustomFilter, 'id' | 'createdAt'>) => Promise<CustomFilter>;
  deleteFilter: (id: string) => Promise<void>;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  customFilters: [],
  hydrated: false,

  hydrate: async () => {
    const customFilters = await customFilterRepository.all();
    set({ customFilters, hydrated: true });
    customFilterRepository.subscribe((customFilters) => set({ customFilters }));
  },

  createFilter: async (filter) => {
    const newFilter: CustomFilter = {
      ...filter,
      id: createId(),
      createdAt: new Date().toISOString(),
    };
    set({ customFilters: [...get().customFilters, newFilter] });
    await customFilterRepository.insert(newFilter);
    return newFilter;
  },

  deleteFilter: async (id) => {
    set({ customFilters: get().customFilters.filter((f) => f.id !== id) });
    await customFilterRepository.remove(id);
  },
}));
