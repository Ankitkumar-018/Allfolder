export type PomodoroPhase = 'work' | 'short-break' | 'long-break';

export interface PomodoroSession {
  id: string;
  taskId: string | null;
  phase: PomodoroPhase;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number;
  completed: boolean;
}

/** Persisted in chrome.storage so popup/sidepanel/background agree on the clock. */
export interface PomodoroRuntimeState {
  isRunning: boolean;
  phase: PomodoroPhase;
  /** epoch ms when the current phase ends; null while paused/idle */
  endsAt: number | null;
  /** seconds remaining, snapshotted whenever the timer is paused */
  remainingSeconds: number;
  sessionsCompleted: number;
  activeTaskId: string | null;
  currentSessionId: string | null;
}

export const DEFAULT_POMODORO_RUNTIME: PomodoroRuntimeState = {
  isRunning: false,
  phase: 'work',
  endsAt: null,
  remainingSeconds: 25 * 60,
  sessionsCompleted: 0,
  activeTaskId: null,
  currentSessionId: null,
};
