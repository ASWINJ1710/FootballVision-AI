import React, { createContext, useContext, useState } from 'react';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemo: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'fv_user_profile';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  });

  const login = async (email: string, password: string) => {
    // Authentication-ready flow: validates input and sets local session.
    // Ready to swap with POST /api/auth/login/ once Django auth endpoints are added.
    if (!email.includes('@') || password.length < 6) {
      return { ok: false, error: 'Enter a valid email and a password of at least 6 characters.' };
    }
    const profile: UserProfile = {
      name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      role: 'Lead Tactical Analyst',
      club: 'FootballVision-AI Lab',
      isDemoSession: true,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setUser(profile);
    return { ok: true };
  };

  const loginDemo = () => {
    const profile: UserProfile = {
      name: 'Alex Mercer',
      email: 'analyst@footballvision.ai',
      role: 'Head of Performance',
      club: 'FootballVision-AI Studio',
      isDemoSession: true,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('fv_auth_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
