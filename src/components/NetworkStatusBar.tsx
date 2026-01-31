'use client';

import React, { useState, useEffect } from 'react';
import { AppIcons, IconSizes } from '../lib/iconSystem';

interface NetworkStatusBarProps {
  className?: string;
}

export const NetworkStatusBar: React.FC<NetworkStatusBarProps> = ({ className = '' }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [showOfflineMessage, setShowOfflineMessage] = useState(false);

  useEffect(() => {
    const updateNetworkStatus = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      
      if (!online) {
        setShowOfflineMessage(true);
        // Hide the message after 5 seconds
        setTimeout(() => setShowOfflineMessage(false), 5000);
      }
    };

    // Set initial status
    updateNetworkStatus();

    // Add event listeners
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
    };
  }, []);

  if (isOnline) {
    return null; // Don't show anything when online
  }

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      showOfflineMessage ? 'translate-y-0' : '-translate-y-full'
    } ${className}`}>
      <div className="bg-red-500 text-white px-4 py-2 text-center text-sm font-medium shadow-lg">
        <div className="flex items-center justify-center space-x-2">
          <AppIcons.status.error className={`${IconSizes.sm} text-white`} />
          <span>You're currently offline. Some features may not work properly.</span>
        </div>
      </div>
    </div>
  );
};

export default NetworkStatusBar; 