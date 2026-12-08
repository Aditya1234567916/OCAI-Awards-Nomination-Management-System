import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { NominationQuota, User } from '../types';

interface AuthContextValue {
  user: User | null;
  quota: NominationQuota;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    organization?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  setQuota: React.Dispatch<React.SetStateAction<NominationQuota>>;
}

const DEFAULT_QUOTA: NominationQuota = {
  used: 0,
  max: 2,
  remaining: 2,
  nominatedCategoryIds: [],
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [quota, setQuota] = useState<NominationQuota>(DEFAULT_QUOTA);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('ocai_token');
    if (!token) {
      setUser(null);
      setQuota(DEFAULT_QUOTA);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
      setQuota(res.data.data.quota || DEFAULT_QUOTA);
    } catch {
      localStorage.removeItem('ocai_token');
      setUser(null);
      setQuota(DEFAULT_QUOTA);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedInUser } = res.data.data;
    localStorage.setItem('ocai_token', token);
    setUser(loggedInUser);
    await refreshProfile();
    return loggedInUser;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    organization?: string;
  }): Promise<User> => {
    const res = await api.post('/auth/register', payload);
    const { token, user: newUser } = res.data.data;
    localStorage.setItem('ocai_token', token);
    setUser(newUser);
    setQuota(DEFAULT_QUOTA);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('ocai_token');
    setUser(null);
    setQuota(DEFAULT_QUOTA);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        quota,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        setQuota,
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
