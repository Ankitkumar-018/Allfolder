export const STORAGE_KEYS = {
  tasks: 'flow:tasks',
  projects: 'flow:projects',
  labels: 'flow:labels',
  workspaces: 'flow:workspaces',
  customFilters: 'flow:customFilters',
  settings: 'flow:settings',
  pomodoroSessions: 'flow:pomodoroSessions',
  pomodoroRuntime: 'flow:pomodoroRuntime',
  user: 'flow:user',
  schemaVersion: 'flow:schemaVersion',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
