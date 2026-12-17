export type StorageChange<T = unknown> = { oldValue?: T; newValue?: T };
export type StorageChangeMap = Record<string, StorageChange>;

/**
 * Storage is accessed only through this interface. Swapping the persistence
 * layer (e.g. to Firebase/Supabase for cloud sync) means implementing this
 * interface again — nothing above the service layer needs to change.
 */
export interface StorageAdapter {
  get<T>(key: string): Promise<T | undefined>;
  getMany<T>(keys: string[]): Promise<Record<string, T | undefined>>;
  set<T>(key: string, value: T): Promise<void>;
  setMany(entries: Record<string, unknown>): Promise<void>;
  remove(key: string): Promise<void>;
  onChange(callback: (changes: StorageChangeMap) => void): () => void;
}
