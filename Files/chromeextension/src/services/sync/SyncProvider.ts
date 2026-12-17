/**
 * Contract a future cloud backend (Firebase, Supabase, ...) must satisfy to
 * plug into the sync manager. The app runs fully offline against
 * chrome.storage.local without any provider registered.
 */
export interface SyncProvider {
  readonly id: string;
  isConfigured(): boolean;
  pull<T>(collection: string): Promise<T[]>;
  push<T>(collection: string, items: T[]): Promise<void>;
}

export class NoopSyncProvider implements SyncProvider {
  readonly id = 'noop';
  isConfigured(): boolean {
    return false;
  }
  async pull<T>(): Promise<T[]> {
    return [];
  }
  async push<T>(_collection: string, _items: T[]): Promise<void> {
    // Local-only mode: nothing to push anywhere.
  }
}
