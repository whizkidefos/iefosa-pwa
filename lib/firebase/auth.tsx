"use client";

import { useEffect, useState, createContext, useContext, ReactNode } from 'react';
import { onIdTokenChanged, signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence, User } from 'firebase/auth';
import { auth, hasFirebaseConfiguration } from './client';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(hasFirebaseConfiguration);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(hasFirebaseConfiguration ? null : 'Firebase is not configured. Set the NEXT_PUBLIC_FIREBASE variables and restart the app.');

  useEffect(() => {
    if (!hasFirebaseConfiguration) return;
    let active = true;
    const unsub = onIdTokenChanged(auth, async (u) => {
      try {
        const token = u ? await u.getIdTokenResult() : null;
        if (!active) return;
        setUser(u);
        setIsAdmin(token?.claims.admin === true);
        setError(null);
      } catch {
        if (!active) return;
        setUser(null);
        setIsAdmin(false);
        setError('Unable to verify your session. Please sign in again.');
      } finally {
        if (active) setLoading(false);
      }
    }, () => {
      if (!active) return;
      setUser(null);
      setIsAdmin(false);
      setError('Authentication is unavailable. Please try again.');
      setLoading(false);
    });
    return () => { active = false; unsub(); };
  }, []);

  const login = async (email: string, password: string) => {
    if (!hasFirebaseConfiguration) throw new Error('Firebase is not configured');
    await setPersistence(auth, browserSessionPersistence);
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
