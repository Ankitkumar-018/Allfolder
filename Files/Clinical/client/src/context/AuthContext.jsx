import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('clinic_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextUser, token) => {
    setUser(nextUser);
    localStorage.setItem('clinic_user', JSON.stringify(nextUser));
    localStorage.setItem('clinic_token', token);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { user: loggedInUser, token } = await authService.login(credentials);
      persistSession(loggedInUser, token);
      return loggedInUser;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const { user: newUser, token } = await authService.register(payload);
      persistSession(newUser, token);
      return newUser;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('clinic_user');
    localStorage.removeItem('clinic_token');
  }, []);

  const refreshProfile = useCallback(async () => {
    const { user: freshUser } = await authService.getProfile();
    setUser(freshUser);
    localStorage.setItem('clinic_user', JSON.stringify(freshUser));
    return freshUser;
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('clinic_token');
    if (!token) {
      setLoading(false);
      return;
    }
    refreshProfile()
      .catch(() => logout())
      .finally(() => setLoading(false));
    // Only run once on mount to validate a persisted session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
