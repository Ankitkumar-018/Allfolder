export type ProjectColor =
  | 'red'
  | 'orange'
  | 'amber'
  | 'lime'
  | 'emerald'
  | 'teal'
  | 'sky'
  | 'blue'
  | 'violet'
  | 'purple'
  | 'pink'
  | 'zinc';

export interface Project {
  id: string;
  name: string;
  color: ProjectColor;
  icon: string;
  workspaceId: string;
  order: number;
  isDefault: boolean;
  archived: boolean;
  createdAt: string;
}

export const PROJECT_COLOR_HEX: Record<ProjectColor, string> = {
  red: '#e8453c',
  orange: '#f2994a',
  amber: '#f2c94c',
  lime: '#94c748',
  emerald: '#2ecc71',
  teal: '#16a5a5',
  sky: '#4ea8de',
  blue: '#4573fa',
  violet: '#6c5cf5',
  purple: '#a463d9',
  pink: '#e05fa0',
  zinc: '#808080',
};
