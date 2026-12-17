import type { ProjectColor } from './project';

export interface Label {
  id: string;
  name: string;
  color: ProjectColor;
  workspaceId: string;
  createdAt: string;
}
