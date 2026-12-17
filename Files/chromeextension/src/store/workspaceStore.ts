import { create } from 'zustand';
import type { Workspace } from '@/types';
import { workspaceRepository } from '@/services/repositories/workspaceRepository';
import { createId } from '@/utils/id';
import { seedWorkspace } from '@/utils/seed';

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  createWorkspace: (name: string) => Promise<Workspace>;
  setActiveWorkspace: (id: string) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: 'default',
  hydrated: false,

  hydrate: async () => {
    let workspaces = await workspaceRepository.all();
    if (workspaces.length === 0) {
      workspaces = [seedWorkspace()];
      await workspaceRepository.replaceAll(workspaces);
    }
    set({ workspaces, activeWorkspaceId: workspaces[0].id, hydrated: true });
    workspaceRepository.subscribe((workspaces) => set({ workspaces }));
  },

  createWorkspace: async (name) => {
    const workspace: Workspace = {
      id: createId(),
      name,
      createdAt: new Date().toISOString(),
    };
    set({ workspaces: [...get().workspaces, workspace] });
    await workspaceRepository.insert(workspace);
    return workspace;
  },

  setActiveWorkspace: (id) => set({ activeWorkspaceId: id }),
}));
