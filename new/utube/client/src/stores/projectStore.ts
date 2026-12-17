import { create } from "zustand";
import { api, type Project } from "../services/api";

interface ProjectStoreState {
  projects: Project[];
  loading: boolean;
  error: string | null;
  fetchProjects: () => Promise<void>;
  createProject: (data: {
    name: string;
    language: string;
    style: string;
    voice?: string;
    script?: string;
  }) => Promise<Project>;
}

export const useProjectStore = create<ProjectStoreState>((set) => ({
  projects: [],
  loading: false,
  error: null,

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const projects = await api.listProjects();
      set({ projects, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  createProject: async (data) => {
    const project = await api.createProject(data);
    set((state) => ({ projects: [project, ...state.projects] }));
    return project;
  },
}));
