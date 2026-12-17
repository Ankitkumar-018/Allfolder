import { chromeStorageAdapter } from './storage/ChromeStorageAdapter';
import { STORAGE_KEYS } from './storage/keys';
import { GUEST_PROFILE, type UserProfile } from '@/types';

export async function loadUser(): Promise<UserProfile> {
  const stored = await chromeStorageAdapter.get<UserProfile>(STORAGE_KEYS.user);
  return stored ?? GUEST_PROFILE;
}

export async function saveUser(user: UserProfile): Promise<void> {
  await chromeStorageAdapter.set(STORAGE_KEYS.user, user);
}

export async function signOut(): Promise<void> {
  await saveUser(GUEST_PROFILE);
}
