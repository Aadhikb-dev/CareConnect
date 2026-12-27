'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthSessionUser } from '@/types';

interface AuthContextType {
  user: AuthSessionUser | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string; user?: AuthSessionUser }>;
  register: (formData: any) => Promise<{ success: boolean; error?: string; user?: AuthSessionUser }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  switchDemoAccount: (role: 'requester' | 'volunteer' | 'coordinator', email?: string) => Promise<void>;
  switchAccount: (emailOrId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const getStoredToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('careconnect_token');
  };

  const refreshUser = async () => {
    try {
      const token = getStoredToken();
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/auth/me', { headers });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password = 'Password123!') => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        if (data.token && typeof window !== 'undefined') {
          localStorage.setItem('careconnect_token', data.token);
        }
        setUser(data.user);
        // Route according to role
        if (data.user.role === 'coordinator') router.push('/coordinator');
        else if (data.user.role === 'volunteer') router.push('/volunteer');
        else router.push('/requester');
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error || 'Invalid credentials' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed.' };
    }
  };

  const register = async (formData: any) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success && data.user) {
        if (data.token && typeof window !== 'undefined') {
          localStorage.setItem('careconnect_token', data.token);
        }
        setUser(data.user);
        // Route according to role
        if (data.user.role === 'volunteer') router.push('/volunteer');
        else router.push('/requester');
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error || 'Registration failed.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error connecting to server.' };
    }
  };

  const logout = async () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('careconnect_token');
      }
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const switchAccount = async (emailOrId: string): Promise<boolean> => {
    try {
      const isEmail = emailOrId.includes('@');
      const payload = isEmail ? { email: emailOrId } : { userId: emailOrId };
      const res = await fetch('/api/auth/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.user) {
        if (data.token && typeof window !== 'undefined') {
          localStorage.setItem('careconnect_token', data.token);
        }
        setUser(data.user);
        if (data.user.role === 'coordinator') router.push('/coordinator');
        else if (data.user.role === 'volunteer') router.push('/volunteer');
        else router.push('/requester');
        return true;
      }
      return false;
    } catch (e) {
      console.error('Account switch failed:', e);
      return false;
    }
  };

  const switchDemoAccount = async (role: 'requester' | 'volunteer' | 'coordinator', customEmail?: string) => {
    let email = customEmail;
    if (!email) {
      if (role === 'coordinator') email = 'admin@careconnect.org';
      else if (role === 'volunteer') email = 'rahul@careconnect.org';
      else email = 'kamala@careconnect.org';
    }
    await switchAccount(email);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, switchDemoAccount, switchAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
