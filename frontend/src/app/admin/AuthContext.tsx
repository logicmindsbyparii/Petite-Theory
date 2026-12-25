"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import api, { TOKEN_KEY } from './api';

interface AuthContextType {
  username: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verify a token stored by an earlier visit. A rejected one is removed by the api client.
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (cancelled) return;
          setUsername(res.data.username);
          setToken(storedToken);
        } catch (error) {
          console.error('Could not restore the admin session', error);
        }
      }
      if (!cancelled) setIsLoading(false);
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (usernameInput: string, password: string) => {
    const res = await api.post('/auth/login', { username: usernameInput, password });
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setUsername(res.data.username);
    setToken(res.data.token);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUsername(null);
  };

  return (
    <AuthContext.Provider value={{ username, isAuthenticated: !!token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
