import { loadRuntime, saveRuntime, clearAlarm } from '@/services/pomodoroService';
import { pomodoroRepository } from '@/services/repositories/pomodoroRepository';
import { loadSettings } from '@/services/settingsService';
import { nextPomodoroPhase, phaseDurationMinutes } from '@/utils/pomodoro';
import { playNotificationSound } from './offscreen';

const PHASE_MESSAGE = {
  work: 'Focus session complete — time for a break.',
  'short-break': 'Break over — ready for another focus session?',
  'long-break': 'Long break over — ready to get back to it?',
} as const;

/** Advances the pomodoro phase when its alarm fires with no popup/side panel open. */
export async function handlePomodoroAlarm(): Promise<void> {
  const state = await loadRuntime();
  const settings = await loadSettings();
  const prefs = settings.pomodoro;

  if (state.currentSessionId) {
    await pomodoroRepository.update(state.currentSessionId, {
      endedAt: new Date().toISOString(),
      completed: true,
    });
  }

  const wasWork = state.phase === 'work';
  const sessionsCompleted = wasWork
    ? state.sessionsCompleted + 1
    : state.sessionsCompleted;
  const phase = nextPomodoroPhase(state.phase, state.sessionsCompleted, prefs);

  const next = {
    isRunning: false,
    phase,
    endsAt: null,
    remainingSeconds: phaseDurationMinutes(phase, prefs) * 60,
    sessionsCompleted,
    activeTaskId: state.activeTaskId,
    currentSessionId: null,
  };
  await saveRuntime(next);
  await clearAlarm();

  if (settings.notifications.enabled) {
    chrome.notifications.create('flow-pomodoro-done', {
      type: 'basic',
      iconUrl: 'public/icons/icon128.png',
      title: 'Pomodoro',
      message: PHASE_MESSAGE[state.phase],
      priority: 2,
    });
    if (settings.notifications.sound) {
      await playNotificationSound();
    }
  }
}
