import type { Priority } from './task';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface NotificationPreferences {
  enabled: boolean;
  sound: boolean;
  dueDateReminders: boolean;
  dailyDigest: boolean;
  dailyDigestTime: string;
}

export interface PomodoroPreferences {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartNext: boolean;
  tickSound: boolean;
}

export interface Settings {
  theme: ThemeMode;
  defaultPriority: Priority;
  weekStartsOn: 0 | 1;
  notifications: NotificationPreferences;
  pomodoro: PomodoroPreferences;
  defaultProjectId: string | null;
  activeWorkspaceId: string;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  defaultPriority: 4,
  weekStartsOn: 1,
  notifications: {
    enabled: true,
    sound: true,
    dueDateReminders: true,
    dailyDigest: false,
    dailyDigestTime: '09:00',
  },
  pomodoro: {
    workMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
    autoStartNext: false,
    tickSound: false,
  },
  defaultProjectId: null,
  activeWorkspaceId: 'default',
};
