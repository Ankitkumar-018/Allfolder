import { workspaceRepository } from '@/services/repositories/workspaceRepository';
import { projectRepository } from '@/services/repositories/projectRepository';
import { seedProjects, seedWorkspace } from '@/utils/seed';

/** Ensures a default workspace/projects exist even if no UI has hydrated yet. */
export async function ensureSeedData(): Promise<void> {
  const [workspaces, projects] = await Promise.all([
    workspaceRepository.all(),
    projectRepository.all(),
  ]);
  if (workspaces.length === 0) {
    await workspaceRepository.replaceAll([seedWorkspace()]);
  }
  if (projects.length === 0) {
    await projectRepository.replaceAll(seedProjects());
  }
}
