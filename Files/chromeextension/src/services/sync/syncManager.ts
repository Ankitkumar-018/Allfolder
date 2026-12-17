import { NoopSyncProvider, type SyncProvider } from './SyncProvider';

let activeProvider: SyncProvider = new NoopSyncProvider();

export function registerSyncProvider(provider: SyncProvider): void {
  activeProvider = provider;
}

export function getSyncProvider(): SyncProvider {
  return activeProvider;
}

export function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

/**
 * Runs `task` immediately (offline-first) and, if a real provider is ever
 * registered and the browser is online, mirrors the change to the cloud.
 * A no-op until a provider like Firebase/Supabase is registered.
 */
export async function syncCollection<T>(collection: string, items: T[]): Promise<void> {
  if (!activeProvider.isConfigured() || !isOnline()) return;
  await activeProvider.push(collection, items);
}
