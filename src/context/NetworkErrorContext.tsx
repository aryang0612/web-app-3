'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import NetworkErrorDialog from '../components/NetworkErrorDialog';

interface NetworkErrorContextType {
  showNetworkError: (error: string, retryFn?: () => void) => void;
  hideNetworkError: () => void;
  retryNetworkOperation: () => void;
  isNetworkErrorVisible: boolean;
  currentNetworkError: string | null;
}

const NetworkErrorContext = createContext<NetworkErrorContextType | undefined>(undefined);

interface NetworkErrorProviderProps {
  children: ReactNode;
}

export const NetworkErrorProvider: React.FC<NetworkErrorProviderProps> = ({ children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCallback, setRetryCallback] = useState<(() => void) | null>(null);

  const showNetworkError = useCallback((errorMessage: string, retryFn?: () => void) => {
    setError(errorMessage);
    setRetryCallback(() => retryFn || null);
    setIsVisible(true);
  }, []);

  const hideNetworkError = useCallback(() => {
    setIsVisible(false);
    setError(null);
    setRetryCallback(null);
  }, []);

  const retryNetworkOperation = useCallback(() => {
    if (retryCallback) {
      retryCallback();
    }
    hideNetworkError();
  }, [retryCallback, hideNetworkError]);

  const value: NetworkErrorContextType = {
    showNetworkError,
    hideNetworkError,
    retryNetworkOperation,
    isNetworkErrorVisible: isVisible,
    currentNetworkError: error,
  };

  return (
    <NetworkErrorContext.Provider value={value}>
      {children}
      <NetworkErrorDialog
        isOpen={isVisible}
        onClose={hideNetworkError}
        onRetry={retryNetworkOperation}
        error={error || undefined}
      />
    </NetworkErrorContext.Provider>
  );
};

export const useNetworkError = (): NetworkErrorContextType => {
  const context = useContext(NetworkErrorContext);
  if (context === undefined) {
    throw new Error('useNetworkError must be used within a NetworkErrorProvider');
  }
  return context;
}; 