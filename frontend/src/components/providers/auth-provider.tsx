'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { authApi, storeTokens, clearTokens, getAccessToken, type ApiUser } from '@/lib/api';
import { LOGIN_PATH } from '@/lib/auth/constants';

interface AuthContextType {
  user: ApiUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<ApiUser>) => void;
  refreshUser: () => Promise<void>;
}

export type SignupData = {
  email: string;
  password: string;
  slayerName: string;
  breathingStyle: string;
  affiliation?: string;
  title?: string;
  avatarUrl?: string;
  bannerUrl?: string;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PLAYER_STORAGE_KEY = 'kng-player-v2';

function clearLocalSession() {
  clearTokens();
  localStorage.removeItem(PLAYER_STORAGE_KEY);
  localStorage.removeItem('slayer-avatar');
  localStorage.removeItem('slayer-name');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await authApi.me();
      setUser(res.data.data);
    } catch {
      clearLocalSession();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  useEffect(() => {
    const onForcedLogout = () => {
      setUser(null);
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/auth')) {
        window.location.href = LOGIN_PATH;
      }
    };
    window.addEventListener('auth:logout', onForcedLogout);
    return () => window.removeEventListener('auth:logout', onForcedLogout);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const { user: apiUser, accessToken, refreshToken } = res.data.data;
    storeTokens(accessToken, refreshToken);
    setUser(apiUser);
    if (apiUser.breathingStyle) {
      localStorage.setItem('slayer-theme', apiUser.breathingStyle);
    }
  }, []);

  const signup = useCallback(async (data: SignupData) => {
    const res = await authApi.register(data);
    const { user: apiUser, accessToken, refreshToken } = res.data.data;
    storeTokens(accessToken, refreshToken);
    setUser(apiUser);
    if (apiUser.breathingStyle) {
      localStorage.setItem('slayer-theme', apiUser.breathingStyle);
    }
  }, []);

  const logout = useCallback(() => {
    clearLocalSession();
    setUser(null);
    window.location.href = LOGIN_PATH;
  }, []);

  const updateUser = useCallback((updates: Partial<ApiUser>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;
    try {
      const res = await authApi.me();
      setUser(res.data.data);
    } catch {
      /* keep existing user on transient errors */
    }
  }, []);

  const isAuthenticated = !!user && !!getAccessToken();

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
