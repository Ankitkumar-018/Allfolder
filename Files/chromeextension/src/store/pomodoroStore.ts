import { create } from 'zustand';
import type { PomodoroRuntimeState } from '@/types';
import { DEFAULT_POMODORO_RUNTIME } from '@/types';
import {
  clearAlarm,
  loadRuntime,
  saveRuntime,
  scheduleAlarm,
  subscribeRuntime,
} from '@/services/pomodoroService';
import { pomodoroRepository } from '@/services/repositories/pomodoroRepository';
import { createId } from '@/utils/id';
import { nextPomodoroPhase, phaseDurationMinutes } from '@/utils/pomodoro';
import { useSettingsStore } from './settingsStore';

interface PomodoroState extends PomodoroRuntimeState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  start: (taskId?: string | null) => Promise<void>;
  pause: () => Promise<void>;
  reset: () => Promise<void>;
  skip: () => Promise<void>;
  tickCompleteIfDue: () => Promise<void>;
  secondsRemainingNow: () => number;
}

export const usePomodoroStore = create<PomodoroState>((set, get) => ({
  ...DEFAULT_POMODORO_RUNTIME,
  hydrated: false,

  hydrate: async () => {
    const runtime = await loadRuntime();
    set({ ...runtime, hydrated: true });
    subscribeRuntime((runtime) => set({ ...runtime }));
  },

  start: async (taskId = null) => {
    const state = get();
    const prefs = useSettingsStore.getState().settings.pomodoro;
    const seconds =
      state.remainingSeconds > 0
        ? state.remainingSeconds
        : phaseDurationMinutes(state.phase, prefs) * 60;
    const endsAt = Date.now() + seconds * 1000;
    const sessionId = state.currentSessionId ?? createId();

    if (!state.currentSessionId) {
      await pomodoroRepository.insert({
        id: sessionId,
        taskId: taskId ?? state.activeTaskId,
        phase: state.phase,
        startedAt: new Date().toISOString(),
        endedAt: null,
        durationMinutes: phaseDurationMinutes(state.phase, prefs),
        completed: false,
      });
    }

    const next: PomodoroRuntimeState = {
      ...state,
      isRunning: true,
      endsAt,
      activeTaskId: taskId ?? state.activeTaskId,
      currentSessionId: sessionId,
    };
    set(next);
    await saveRuntime(next);
    await scheduleAlarm(endsAt);
  },

  pause: async () => {
    const state = get();
    const remainingSeconds = state.endsAt
      ? Math.max(0, Math.round((state.endsAt - Date.now()) / 1000))
      : state.remainingSeconds;
    const next: PomodoroRuntimeState = {
      ...state,
      isRunning: false,
      endsAt: null,
      remainingSeconds,
    };
    set(next);
    await saveRuntime(next);
    await clearAlarm();
  },

  reset: async () => {
    const state = get();
    const prefs = useSettingsStore.getState().settings.pomodoro;
    const next: PomodoroRuntimeState = {
      ...DEFAULT_POMODORO_RUNTIME,
      phase: 'work',
      remainingSeconds: phaseDurationMinutes('work', prefs) * 60,
      sessionsCompleted: state.sessionsCompleted,
    };
    set(next);
    await saveRuntime(next);
    await clearAlarm();
  },

  skip: async () => {
    await get().tickCompleteIfDue();
  },

  tickCompleteIfDue: async () => {
    const state = get();
    const prefs = useSettingsStore.getState().settings.pomodoro;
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
    const remainingSeconds = phaseDurationMinutes(phase, prefs) * 60;
    const next: PomodoroRuntimeState = {
      isRunning: false,
      phase,
      endsAt: null,
      remainingSeconds,
      sessionsCompleted,
      activeTaskId: state.activeTaskId,
      currentSessionId: null,
    };
    set(next);
    await saveRuntime(next);
    await clearAlarm();

    if (prefs.autoStartNext) {
      await get().start(next.activeTaskId);
    }
  },

  secondsRemainingNow: () => {
    const state = get();
    if (!state.isRunning || !state.endsAt) return state.remainingSeconds;
    return Math.max(0, Math.round((state.endsAt - Date.now()) / 1000));
  },
}));
