'use client';

import React, { createContext, useContext, useState } from 'react';

interface SessionRestorationContextType {
  isRestoringSession: boolean;
  setIsRestoringSession: (restoring: boolean) => void;
  hasSavedSession: boolean | undefined;
  setHasSavedSession: (hasSession: boolean | undefined) => void;
}

const SessionRestorationContext = createContext<SessionRestorationContextType | undefined>(undefined);

export function SessionRestorationProvider({ children }: { children: React.ReactNode }) {
  const [isRestoringSession, setIsRestoringSession] = useState(false);
  const [hasSavedSession, setHasSavedSession] = useState<boolean | undefined>(undefined);

  return (
    <SessionRestorationContext.Provider value={{
      isRestoringSession,
      setIsRestoringSession,
      hasSavedSession,
      setHasSavedSession
    }}>
      {children}
    </SessionRestorationContext.Provider>
  );
}

export const useSessionRestoration = () => {
  const context = useContext(SessionRestorationContext);
  if (context === undefined) {
    throw new Error('useSessionRestoration must be used within a SessionRestorationProvider');
  }
  return context;
}; 