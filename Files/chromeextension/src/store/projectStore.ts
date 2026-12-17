import { create } from 'zustand';
import type { Project, ProjectColor } from '@/types';
import { projectRepository } from '@/services/repositories/projectRepository';
import { createId } from '@/utils/id';
import { seedProjects } from '@/utils/seed';

interface ProjectState {
  projects: Project[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  createProject: (name: string, color: ProjectColor, icon: string) => Promise<Project>;
  updateProject: (id: string, patch: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  reorderProjects: (orderedIds: string[]) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  hydrated: false,

  hydrate: async () => {
    let projects = await projectRepository.all();
    if (projects.length === 0) {
      projects = seedProjects();
      await projectRepository.replaceAll(projects);
    }
    set({ projects, hydrated: true });
    projectRepository.subscribe((projects) => set({ projects }));
  },

  createProject: async (name, color, icon) => {
    const project: Project = {
      id: createId(),
      name,
      color,
      icon,
      workspaceId: 'default',
      order: get().projects.length,
      isDefault: false,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    set({ projects: [...get().projects, project] });
    await projectRepository.insert(project);
    return project;
  },

  updateProject: async (id, patch) => {
    set({ projects: get().projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
    await projectRepository.update(id, patch);
  },

  deleteProject: async (id) => {
    set({ projects: get().projects.filter((p) => p.id !== id) });
    await projectRepository.remove(id);
  },

  reorderProjects: async (orderedIds) => {
    const patchById: Record<string, Partial<Project>> = {};
    orderedIds.forEach((id, index) => {
      patchById[id] = { order: index };
    });
    set({
      projects: get().projects.map((p) =>
        patchById[p.id] ? { ...p, ...patchById[p.id] } : p,
      ),
    });
    await projectRepository.upsertMany(patchById);
  },
}));
