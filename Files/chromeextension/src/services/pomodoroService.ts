import { chromeStorageAdapter } from './storage/ChromeStorageAdapter';
import { STORAGE_KEYS } from './storage/keys';
import { DEFAULT_POMODORO_RUNTIME, type PomodoroRuntimeState } from '@/types';

export const POMODORO_ALARM_NAME = 'flow-pomodoro-end';

export async function loadRuntime(): Promise<PomodoroRuntimeState> {
  const stored = await chromeStorageAdapter.get<PomodoroRuntimeState>(
    STORAGE_KEYS.pomodoroRuntime,
  );
  return { ...DEFAULT_POMODORO_RUNTIME, ...stored };
}

export async function saveRuntime(state: PomodoroRuntimeState): Promise<void> {
  await chromeStorageAdapter.set(STORAGE_KEYS.pomodoroRuntime, state);
}

export function subscribeRuntime(
  callback: (state: PomodoroRuntimeState) => void,
): () => void {
  return chromeStorageAdapter.onChange((changes) => {
    if (STORAGE_KEYS.pomodoroRuntime in changes) {
      callback(changes[STORAGE_KEYS.pomodoroRuntime].newValue as PomodoroRuntimeState);
    }
  });
}

export async function scheduleAlarm(endsAt: number): Promise<void> {
  await chrome.alarms.create(POMODORO_ALARM_NAME, { when: endsAt });
}

export async function clearAlarm(): Promise<void> {
  await chrome.alarms.clear(POMODORO_ALARM_NAME);
}
