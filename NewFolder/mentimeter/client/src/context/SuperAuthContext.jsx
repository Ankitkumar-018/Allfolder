import { createContext, useContext, useState, useEffect } from 'react';
import superApi from '../services/superApi';

const SuperAuthContext = createContext(null);

export const SuperAuthProvider = ({ children }) => {
  const [superAdmin, setSuperAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('superToken');
    if (token) {
      superApi.get('/super/dashboard')
        .then(() => {
          // Token is valid — decode admin info from token payload
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setSuperAdmin({ id: payload.id });
          } catch {
            setSuperAdmin({ id: null });
          }
        })
        .catch(() => {
          localStorage.removeItem('superToken');
          setSuperAdmin(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const superLogin = async (email, password) => {
    const { data } = await superApi.post('/super/login', { email, password });
    localStorage.setItem('superToken', data.token);
    setSuperAdmin(data.admin);
    return data;
  };

  const superLogout = () => {
    localStorage.removeItem('superToken');
    setSuperAdmin(null);
  };

  return (
    <SuperAuthContext.Provider value={{ superAdmin, loading, superLogin, superLogout }}>
      {children}
    </SuperAuthContext.Provider>
  );
};

export const useSuperAuth = () => useContext(SuperAuthContext);
