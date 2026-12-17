import type { StorageAdapter, StorageChangeMap } from './StorageAdapter';

/** chrome.storage.local-backed adapter. Works fully offline. */
export class ChromeStorageAdapter implements StorageAdapter {
  async get<T>(key: string): Promise<T | undefined> {
    const result = await chrome.storage.local.get(key);
    return result[key] as T | undefined;
  }

  async getMany<T>(keys: string[]): Promise<Record<string, T | undefined>> {
    const result = await chrome.storage.local.get(keys);
    return result as Record<string, T | undefined>;
  }

  async set<T>(key: string, value: T): Promise<void> {
    await chrome.storage.local.set({ [key]: value });
  }

  async setMany(entries: Record<string, unknown>): Promise<void> {
    await chrome.storage.local.set(entries);
  }

  async remove(key: string): Promise<void> {
    await chrome.storage.local.remove(key);
  }

  onChange(callback: (changes: StorageChangeMap) => void): () => void {
    const listener = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== 'local') return;
      callback(changes as StorageChangeMap);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }
}

export const chromeStorageAdapter = new ChromeStorageAdapter();
