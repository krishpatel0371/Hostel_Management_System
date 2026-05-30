'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'STUDENT' | 'WARDEN';
  studentProfile?: {
    id: string;
    rollNumber: string;
    phone: string;
    gender: string;
    emergencyContact: string;
    roomId: string | null;
    status: string;
    room?: {
      id: string;
      roomNumber: string;
      hostelName: string;
      type: string;
      acType: string;
      rentAmount: number;
      capacity: number;
    } | null;
  } | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  switchUser: (targetUser: any) => void;
  availableUsers: any[];
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const router = useRouter();

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('hostel_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }
    setLoading(false);
    fetchAvailableUsers();
  }, []);

  const fetchAvailableUsers = async () => {
    try {
      const res = await fetch('/api/auth');
      if (res.ok) {
        const data = await res.json();
        setAvailableUsers(data);
      }
    } catch (err) {
      console.error('Failed to fetch available users list for switching', err);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);
        localStorage.setItem('hostel_user', JSON.stringify(data));
        
        // Redirect based on role
        if (data.role === 'ADMIN') {
          router.push('/');
        } else {
          router.push('/');
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hostel_user');
    router.push('/');
  };

  const switchUser = async (targetUser: any) => {
    setLoading(true);
    try {
      // Re-fetch full user profile details from server
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetUser.email, password: 'password123' }), // standard seed password
      });

      let finalUser = targetUser;
      if (res.ok) {
        finalUser = await res.json();
      } else if (targetUser.role === 'ADMIN') {
        // Fallback if password is adminpassword
        const adminRes = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetUser.email, password: 'adminpassword' }),
        });
        if (adminRes.ok) finalUser = await adminRes.json();
      } else if (targetUser.role === 'WARDEN') {
        // Fallback if password is wardenpassword
        const wardenRes = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetUser.email, password: 'wardenpassword' }),
        });
        if (wardenRes.ok) finalUser = await wardenRes.json();
      }

      setUser(finalUser);
      localStorage.setItem('hostel_user', JSON.stringify(finalUser));
      router.refresh();
      router.push('/');
    } catch (err) {
      console.error('Failed to switch user:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (!user) return;
    try {
      const password = user.role === 'ADMIN' ? 'adminpassword' : user.role === 'WARDEN' ? 'wardenpassword' : 'password123';
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, password }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        localStorage.setItem('hostel_user', JSON.stringify(data));
      }
    } catch (err) {
      console.error('Failed to refresh user profile data:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, switchUser, availableUsers, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
