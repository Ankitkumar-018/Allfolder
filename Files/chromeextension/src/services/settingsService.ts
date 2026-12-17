import { chromeStorageAdapter } from './storage/ChromeStorageAdapter';
import { STORAGE_KEYS } from './storage/keys';
import { DEFAULT_SETTINGS, type Settings } from '@/types';

export async function loadSettings(): Promise<Settings> {
  const stored = await chromeStorageAdapter.get<Settings>(STORAGE_KEYS.settings);
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chromeStorageAdapter.set(STORAGE_KEYS.settings, settings);
}

export function subscribeSettings(callback: (settings: Settings) => void): () => void {
  return chromeStorageAdapter.onChange((changes) => {
    if (STORAGE_KEYS.settings in changes) {
      callback(changes[STORAGE_KEYS.settings].newValue as Settings);
    }
  });
}
