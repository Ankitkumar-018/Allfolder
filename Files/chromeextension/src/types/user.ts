export interface UserProfile {
  id: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  isAuthenticated: boolean;
  provider: 'google' | 'guest';
}

export const GUEST_PROFILE: UserProfile = {
  id: 'guest',
  name: 'Guest',
  email: null,
  avatarUrl: null,
  isAuthenticated: false,
  provider: 'guest',
};
