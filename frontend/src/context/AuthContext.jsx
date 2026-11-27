import React, { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

function readStoredUser() {
  const raw = localStorage.getItem('user') || localStorage.getItem('securebank_user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return readStoredUser();
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || localStorage.getItem('securebank_token'));
  const [loading, setLoading] = useState(() => {
    const hasStoredToken = Boolean(localStorage.getItem('token') || localStorage.getItem('securebank_token'));
    return hasStoredToken && !readStoredUser();
  });

  useEffect(() => {
    // Migrate the previous UI's local-storage keys without forcing a fresh login.
    const storedToken = localStorage.getItem('token') || localStorage.getItem('securebank_token');
    const storedUser = readStoredUser();
    if (storedToken && storedUser) {
      localStorage.setItem('token', storedToken);
      localStorage.setItem('user', JSON.stringify(storedUser));
    }
  }, []);

  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    localStorage.removeItem('securebank_token');
    localStorage.removeItem('securebank_user');
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('securebank_token');
    localStorage.removeItem('securebank_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.get('/auth/profile');
      if (res.data?.user) {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
      }
    } catch {
      // Handled by interceptor if 401
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token && !user) {
      refreshProfile();
    }
  }, [token, user, refreshProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        saveSession,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
