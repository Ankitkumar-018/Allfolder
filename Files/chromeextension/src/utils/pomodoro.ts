import type { PomodoroPhase, PomodoroPreferences } from '@/types';

export function phaseDurationMinutes(
  phase: PomodoroPhase,
  prefs: PomodoroPreferences,
): number {
  if (phase === 'work') return prefs.workMinutes;
  if (phase === 'short-break') return prefs.shortBreakMinutes;
  return prefs.longBreakMinutes;
}

export function nextPomodoroPhase(
  current: PomodoroPhase,
  sessionsCompleted: number,
  prefs: PomodoroPreferences,
): PomodoroPhase {
  if (current !== 'work') return 'work';
  const isLongBreakDue = (sessionsCompleted + 1) % prefs.sessionsBeforeLongBreak === 0;
  return isLongBreakDue ? 'long-break' : 'short-break';
}
