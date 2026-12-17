import type { Project, Workspace } from '@/types';
import { createId } from './id';

export const DEFAULT_WORKSPACE_ID = 'default';

export function seedWorkspace(): Workspace {
  return {
    id: DEFAULT_WORKSPACE_ID,
    name: 'My Workspace',
    createdAt: new Date().toISOString(),
  };
}

export function seedProjects(): Project[] {
  const now = new Date().toISOString();
  const base = { workspaceId: DEFAULT_WORKSPACE_ID, archived: false, createdAt: now };
  return [
    {
      id: createId(),
      name: 'Personal',
      color: 'violet',
      icon: 'Home',
      order: 0,
      isDefault: true,
      ...base,
    },
    {
      id: createId(),
      name: 'Work',
      color: 'blue',
      icon: 'Briefcase',
      order: 1,
      isDefault: false,
      ...base,
    },
    {
      id: createId(),
      name: 'Study',
      color: 'emerald',
      icon: 'GraduationCap',
      order: 2,
      isDefault: false,
      ...base,
    },
  ];
}
