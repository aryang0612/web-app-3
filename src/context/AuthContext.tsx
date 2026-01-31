'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  authError: string | null;
  isOffline: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user object - authentication is disabled
const mockUser: User = {
  id: 'mock-user-id',
  email: 'user@accrued.com',
  aud: 'authenticated',
  role: 'authenticated',
  email_confirmed_at: new Date().toISOString(),
  phone: '',
  confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  app_metadata: {},
  user_metadata: {
    name: 'Accrued User',
  },
  identities: [],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

// Mock session object
const mockSession: Session = {
  access_token: 'mock-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'mock-refresh-token',
  user: mockUser,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user] = useState<User | null>(mockUser);
  const [session] = useState<Session | null>(mockSession);
  const [loading] = useState(false);
  const [authError] = useState<string | null>(null);
  const [isOffline] = useState(false);

  // Session refresh function - no-op since auth is disabled
  const refreshSession = async (): Promise<boolean> => {
        return true;
  };

  const signOut = async () => {
    // No-op since auth is disabled
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      loading, 
      signOut, 
      refreshSession,
      authError,
      isOffline 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // During server-side rendering, context might not be available
    // Return a safe default instead of throwing
    if (typeof window === 'undefined') {
      return {
        user: null,
        session: null,
        loading: false,
        signOut: async () => {},
        refreshSession: async () => false,
        authError: null,
        isOffline: true
      };
    }
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 