import { create } from 'zustand';
import type { Label, ProjectColor } from '@/types';
import { labelRepository } from '@/services/repositories/labelRepository';
import { createId } from '@/utils/id';

interface LabelState {
  labels: Label[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  createLabel: (name: string, color: ProjectColor) => Promise<Label>;
  updateLabel: (id: string, patch: Partial<Label>) => Promise<void>;
  deleteLabel: (id: string) => Promise<void>;
}

export const useLabelStore = create<LabelState>((set, get) => ({
  labels: [],
  hydrated: false,

  hydrate: async () => {
    const labels = await labelRepository.all();
    set({ labels, hydrated: true });
    labelRepository.subscribe((labels) => set({ labels }));
  },

  createLabel: async (name, color) => {
    const label: Label = {
      id: createId(),
      name,
      color,
      workspaceId: 'default',
      createdAt: new Date().toISOString(),
    };
    set({ labels: [...get().labels, label] });
    await labelRepository.insert(label);
    return label;
  },

  updateLabel: async (id, patch) => {
    set({ labels: get().labels.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
    await labelRepository.update(id, patch);
  },

  deleteLabel: async (id) => {
    set({ labels: get().labels.filter((l) => l.id !== id) });
    await labelRepository.remove(id);
  },
}));
