import { create } from 'zustand';
import { GUEST_PROFILE, type UserProfile } from '@/types';
import { loadUser, saveUser, signOut } from '@/services/userService';

interface UserState {
  user: UserProfile;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  setUser: (user: UserProfile) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  user: GUEST_PROFILE,
  hydrated: false,

  hydrate: async () => {
    const user = await loadUser();
    set({ user, hydrated: true });
  },

  continueAsGuest: async () => {
    set({ user: GUEST_PROFILE });
    await saveUser(GUEST_PROFILE);
  },

  setUser: async (user) => {
    set({ user });
    await saveUser(user);
  },

  signOut: async () => {
    await signOut();
    set({ user: GUEST_PROFILE });
  },
}));
