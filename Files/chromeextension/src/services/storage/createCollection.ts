import { chromeStorageAdapter } from './ChromeStorageAdapter';
import type { StorageAdapter } from './StorageAdapter';

interface Entity {
  id: string;
}

/**
 * A tiny document-collection abstraction on top of a StorageAdapter.
 * Each collection is persisted as a single JSON array under one key,
 * which is plenty fast for the entity counts a personal task manager
 * produces and keeps reads/writes atomic and simple to reason about.
 */
export function createCollection<T extends Entity>(
  key: string,
  adapter: StorageAdapter = chromeStorageAdapter,
) {
  async function all(): Promise<T[]> {
    const items = await adapter.get<T[]>(key);
    return items ?? [];
  }

  async function findById(id: string): Promise<T | undefined> {
    const items = await all();
    return items.find((item) => item.id === id);
  }

  async function replaceAll(items: T[]): Promise<void> {
    await adapter.set(key, items);
  }

  async function insert(item: T): Promise<T> {
    const items = await all();
    items.push(item);
    await replaceAll(items);
    return item;
  }

  async function update(id: string, patch: Partial<T>): Promise<T | undefined> {
    const items = await all();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return undefined;
    items[index] = { ...items[index], ...patch };
    await replaceAll(items);
    return items[index];
  }

  async function upsertMany(patchById: Record<string, Partial<T>>): Promise<T[]> {
    const items = await all();
    const next = items.map((item) =>
      patchById[item.id] ? { ...item, ...patchById[item.id] } : item,
    );
    await replaceAll(next);
    return next;
  }

  async function remove(id: string): Promise<void> {
    const items = await all();
    await replaceAll(items.filter((item) => item.id !== id));
  }

  async function removeMany(ids: string[]): Promise<void> {
    const idSet = new Set(ids);
    const items = await all();
    await replaceAll(items.filter((item) => !idSet.has(item.id)));
  }

  function subscribe(callback: (items: T[]) => void): () => void {
    return adapter.onChange((changes) => {
      if (key in changes) {
        callback((changes[key].newValue as T[]) ?? []);
      }
    });
  }

  return {
    all,
    findById,
    replaceAll,
    insert,
    update,
    upsertMany,
    remove,
    removeMany,
    subscribe,
  };
}

export type Collection<T extends Entity> = ReturnType<typeof createCollection<T>>;
