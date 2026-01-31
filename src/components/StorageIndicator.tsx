'use client';

import React, { useState, useEffect } from 'react';
import { useFinancialData } from '../context/FinancialDataContext';

export default function StorageIndicator() {
  const [showSaved, setShowSaved] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  
  // Always call useFinancialData hook (Rules of Hooks requirement)
  const { financialData } = useFinancialData();

  // Client-side mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Only proceed once component is mounted and data exists
    if (!mounted || !financialData) return;
    
    // Show "Saving..." indicator briefly
    setIsSaving(true);
    console.log('💾 Storage indicator: Starting save process');
    
    // After a short delay, show "Saved" indicator
    const saveTimer = setTimeout(() => {
      setIsSaving(false);
      setShowSaved(true);
      setLastSaved(new Date().toLocaleTimeString());
      console.log('💾 Storage indicator: Save completed successfully');
      
      // Hide after 2 seconds
      const hideTimer = setTimeout(() => {
        setShowSaved(false);
      }, 2000);

      return () => clearTimeout(hideTimer);
    }, 100);

    return () => clearTimeout(saveTimer);
  }, [financialData, mounted]);

  // Debug mode for development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
      const handleKeyPress = (e: KeyboardEvent) => {
        if (e.key === 'd' && e.ctrlKey) {
          setShowDebug(prev => !prev);
        }
      };
      
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, []);

  // Don't show anything if not mounted (avoid hydration mismatch)
  if (!mounted) {
    return null;
  }

  const getStorageInfo = () => {
    if (typeof window === 'undefined') return null;
    
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('accrued_')) {
        keys.push(key);
      }
    }
    
    return {
      totalKeys: keys.length,
      keys: keys,
      hasFinancialData: !!localStorage.getItem('accrued_financial_data'),
      hasTransactions: financialData?.dashboard?.transactions?.length || 0
    };
  };

  const storageInfo = getStorageInfo();

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isSaving && (
        <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 animate-pulse">
          <span className="text-sm">⏳</span>
          <span className="text-sm font-medium">Saving...</span>
        </div>
      )}
      
      {showSaved && (
        <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 animate-fade-in">
          <span className="text-sm">💾</span>
          <span className="text-sm font-medium">Saved</span>
          <span className="text-xs opacity-75">{lastSaved}</span>
        </div>
      )}
      
      {/* Auto-save messaging removed per user request */}

      {/* Debug information in development */}
      {showDebug && process.env.NODE_ENV === 'development' && storageInfo && (
        <div className="bg-black text-white p-4 rounded-lg shadow-lg max-w-sm text-xs">
          <div className="font-bold mb-2">Storage Debug (Ctrl+D to toggle)</div>
          <div>Total keys: {storageInfo.totalKeys}</div>
          <div>Has financial data: {storageInfo.hasFinancialData ? 'Yes' : 'No'}</div>
          <div>Transactions: {storageInfo.hasTransactions}</div>
          <div className="mt-2">
            <div className="font-bold">Keys:</div>
            {storageInfo.keys.map(key => (
              <div key={key} className="text-gray-300">{key}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 