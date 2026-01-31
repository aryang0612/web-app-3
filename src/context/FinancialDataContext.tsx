'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Transaction, BankFormat, ValidationResult, FinancialData } from '../lib/types';
import { DuplicateDetectionResult } from '../lib/duplicateDetector';
import { sessionDataService, SessionData } from '../lib/sessionDataService';
import { useAuth } from './AuthContext';

interface DashboardData {
  transactions: Transaction[];
  processingResults?: {
    validation: ValidationResult;
    bankFormat: BankFormat | 'Unknown';
    stats: any;
  };
  currentStep?: 'upload' | 'review' | 'export';
  duplicateResult?: DuplicateDetectionResult;
  selectedProvince?: string;
  isProcessing?: boolean;
  processingStep?: string;
  processingProgress?: number;
}

interface ExtendedFinancialData extends FinancialData {
  transactions?: Transaction[];
  startDate?: Date;
  endDate?: Date;
  companyName?: string;
  reportDate?: Date;
  dashboard?: DashboardData;
}

type FinancialDataContextType = {
  financialData: ExtendedFinancialData | null;
  setFinancialData: (data: ExtendedFinancialData | null) => void;
  setDashboardData: (data: DashboardData) => void;
  isSample: boolean;
  setIsSample: (isSample: boolean) => void;
  // New persistent storage functions
  saveToStorage: () => void;
  loadFromStorage: () => void;
  clearStorage: () => void;
  // Server-side session data functions
  saveSessionData: (sessionKey: string) => Promise<boolean>;
  loadSessionData: (sessionKey: string) => Promise<SessionData | null>;
  clearSessionData: (sessionKey: string) => Promise<boolean>;
  clearAllSessionData: () => Promise<boolean>;
};

const FinancialDataContext = createContext<FinancialDataContextType | undefined>(undefined);

export const FinancialDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [financialData, setFinancialData] = useState<ExtendedFinancialData | null>(null);
  const [isSample, setIsSample] = useState<boolean>(false);
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();

  // Client-side mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  const setDashboardData = useCallback((dashboardData: DashboardData) => {
    console.log('🔍 FinancialDataContext: setDashboardData called', {
      transactionsCount: dashboardData.transactions?.length || 0,
      currentStep: dashboardData.currentStep,
      selectedProvince: dashboardData.selectedProvince,
      hasProcessingResults: !!dashboardData.processingResults
    });
    
    setFinancialData(prev => {
      if (!prev) {
        console.log('🆕 FinancialDataContext: Creating new financial data object');
        return {
          revenue: 0,
          expenses: 0,
          netIncome: 0,
          assets: 0,
          liabilities: 0,
          equity: 0,
          transactions: [],
          startDate: new Date(),
          endDate: new Date(),
          companyName: '',
          reportDate: new Date(),
          dashboard: dashboardData
        };
      }
      console.log('🔄 FinancialDataContext: Updating existing financial data object');
      return {
        ...prev,
        dashboard: dashboardData
      };
    });
  }, []);

  // Load data from storage on mount or when user changes (client-side only)
  useEffect(() => {
    if (!mounted) return; // Only run after client-side mount
    if (!user) return; // Only run when user is authenticated
    
    console.log('🔍 FinancialDataContext: Starting data loading from storage for user:', user.email);
    
    try {
      // Load existing data instead of clearing it
      const loadData = async () => {
        console.log('📥 FinancialDataContext: Loading session data...');
        
        const savedData = await sessionDataService.loadSessionData('accrued_financial_data');
        const savedIsSample = await sessionDataService.loadSessionData('accrued_is_sample');
        
        console.log('📋 FinancialDataContext: Loaded data results', {
          hasSavedData: !!savedData,
          hasSavedIsSample: !!savedIsSample,
          savedDataKeys: savedData ? Object.keys(savedData) : [],
          savedIsSampleValue: savedIsSample?.isSample
        });
        
        if (savedData) {
          console.log('🔄 FinancialDataContext: Converting saved data to ExtendedFinancialData');
          
          // Convert SessionData to ExtendedFinancialData
          const convertedData: ExtendedFinancialData = {
            revenue: savedData.revenue || 0,
            expenses: savedData.expenses || 0,
            netIncome: savedData.netIncome || 0,
            assets: savedData.assets || 0,
            liabilities: savedData.liabilities || 0,
            equity: savedData.equity || 0,
            transactions: savedData.transactions || [],
            startDate: savedData.startDate || new Date(),
            endDate: savedData.endDate || new Date(),
            companyName: savedData.companyName || '',
            reportDate: savedData.reportDate || new Date(),
            dashboard: savedData.dashboard
          };
          
          console.log('📊 FinancialDataContext: Converted data details', {
            transactionsCount: convertedData.transactions?.length || 0,
            dashboardTransactionsCount: convertedData.dashboard?.transactions?.length || 0,
            currentStep: convertedData.dashboard?.currentStep,
            selectedProvince: convertedData.dashboard?.selectedProvince,
            hasProcessingResults: !!convertedData.dashboard?.processingResults
          });
          
          setFinancialData(convertedData);
          console.log('✅ FinancialDataContext: Loaded financial data from storage');
        } else {
          console.log('⚠️ FinancialDataContext: No saved financial data found, setting empty state');
          // Set an empty state to indicate loading is complete but no data was found
          setFinancialData({
            revenue: 0,
            expenses: 0,
            netIncome: 0,
            assets: 0,
            liabilities: 0,
            equity: 0,
            transactions: [],
            startDate: new Date(),
            endDate: new Date(),
            companyName: '',
            reportDate: new Date(),
            dashboard: {
              transactions: [],
              currentStep: 'upload'
            }
          });
        }
        
        if (savedIsSample && typeof savedIsSample.isSample === 'boolean') {
          console.log(`🔄 FinancialDataContext: Setting isSample to ${savedIsSample.isSample}`);
          setIsSample(savedIsSample.isSample);
        } else {
          console.log('⚠️ FinancialDataContext: No saved isSample data found');
        }
        
        console.log('✅ FinancialDataContext: App initialization completed');
      };
      
      loadData();
    } catch (error) {
      console.error('❌ FinancialDataContext: Failed to load from storage:', error);
      // Continue with default state - no breaking
    }
  }, [mounted, user?.id]); // Added user?.id dependency

  // Auto-save when data changes (client-side only) - Save on every change
  useEffect(() => {
    if (!mounted) return; // Only run after client-side mount
    
    console.log('🔍 FinancialDataContext: Autosave effect triggered', {
      hasFinancialData: !!financialData,
      financialDataKeys: financialData ? Object.keys(financialData) : [],
      dashboardData: financialData?.dashboard ? {
        transactionsCount: financialData.dashboard.transactions?.length || 0,
        currentStep: financialData.dashboard.currentStep,
        selectedProvince: financialData.dashboard.selectedProvince
      } : null
    });
    
    // Save immediately on every change - even if financialData is null
    const saveData = async () => {
      if (!financialData) {
        console.log('⚠️ FinancialDataContext: No financial data to save');
        return;
      }
      
      console.log('💾 FinancialDataContext: Starting autosave...', {
        sessionKey: 'accrued_financial_data',
        dataSize: JSON.stringify(financialData).length,
        transactionsCount: financialData.dashboard?.transactions?.length || 0
      });
      
      const success = await sessionDataService.saveSessionData('accrued_financial_data', {
        ...financialData,
        transactions: financialData.dashboard?.transactions || [],
        processingResults: financialData.dashboard?.processingResults,
        currentStep: financialData.dashboard?.currentStep,
        selectedProvince: financialData.dashboard?.selectedProvince,
        timestamp: new Date().toISOString()
      });
      
      if (success) {
        await sessionDataService.saveSessionData('accrued_last_updated', {
          timestamp: new Date().toISOString(),
          transactions: []
        });
        console.log('✅ FinancialDataContext: Auto-saved financial data to storage - every change saved');
      } else {
        console.error('❌ FinancialDataContext: Failed to save financial data');
      }
    };
    
    saveData();
  }, [financialData, mounted]);

  useEffect(() => {
    if (!mounted) return; // Only run after client-side mount
    
    const saveIsSample = async () => {
      const success = await sessionDataService.saveSessionData('accrued_is_sample', {
        isSample,
        timestamp: new Date().toISOString()
      });
      
      if (success) {
        console.log('💾 Sample data flag saved to storage');
      }
    };
    
    saveIsSample();
  }, [isSample, mounted]);

  // Manual storage functions
  const saveToStorage = async () => {
    if (financialData) {
      const success = await sessionDataService.saveSessionData('accrued_financial_data', {
        ...financialData,
        transactions: financialData.dashboard?.transactions || [],
        processingResults: financialData.dashboard?.processingResults,
        currentStep: financialData.dashboard?.currentStep,
        selectedProvince: financialData.dashboard?.selectedProvince,
        timestamp: new Date().toISOString()
      });
      
      if (success) {
        await sessionDataService.saveSessionData('accrued_last_updated', {
          timestamp: new Date().toISOString(),
          transactions: []
        });
        console.log('✅ Data manually saved to storage');
      }
    }
  };

  const loadFromStorage = async () => {
    const savedData = await sessionDataService.loadSessionData('accrued_financial_data');
    if (savedData) {
      // Convert SessionData to ExtendedFinancialData
      const convertedData: ExtendedFinancialData = {
        revenue: savedData.revenue || 0,
        expenses: savedData.expenses || 0,
        netIncome: savedData.netIncome || 0,
        assets: savedData.assets || 0,
        liabilities: savedData.liabilities || 0,
        equity: savedData.equity || 0,
        transactions: savedData.transactions || [],
        startDate: savedData.startDate || new Date(),
        endDate: savedData.endDate || new Date(),
        companyName: savedData.companyName || '',
        reportDate: savedData.reportDate || new Date(),
        dashboard: savedData.dashboard
      };
      setFinancialData(convertedData);
      console.log('✅ Data loaded from storage');
    }
  };

  const clearStorage = async () => {
    // Clear all app-related localStorage data
    await sessionDataService.clearAllSessionData();
    setFinancialData(null);
    setIsSample(false);
    console.log('✅ All storage cleared');
  };

  // Server-side session data functions
  const saveSessionData = async (sessionKey: string) => {
    if (financialData) {
      return sessionDataService.saveSessionData(sessionKey, {
        ...financialData,
        transactions: financialData.dashboard?.transactions || [],
        processingResults: financialData.dashboard?.processingResults,
        currentStep: financialData.dashboard?.currentStep,
        selectedProvince: financialData.dashboard?.selectedProvince,
        timestamp: new Date().toISOString()
      });
    }
    return false;
  };

  const loadSessionData = async (sessionKey: string) => {
    return sessionDataService.loadSessionData(sessionKey);
  };

  const clearSessionData = async (sessionKey: string) => {
    return sessionDataService.deleteSessionData(sessionKey);
  };

  const clearAllSessionData = async () => {
    return sessionDataService.clearAllSessionData();
  };

  return (
    <FinancialDataContext.Provider value={{ 
      financialData, 
      setFinancialData, 
      setDashboardData,
      isSample, 
      setIsSample,
      saveToStorage,
      loadFromStorage,
      clearStorage,
      saveSessionData,
      loadSessionData,
      clearSessionData,
      clearAllSessionData
    }}>
      {children}
    </FinancialDataContext.Provider>
  );
};

export const useFinancialData = () => {
  const context = useContext(FinancialDataContext);
  if (context === undefined) {
    // During server-side rendering, context might not be available
    // Return a safe default instead of throwing
    if (typeof window === 'undefined') {
      return {
        financialData: null,
        setFinancialData: () => {},
        setDashboardData: () => {},
        isSample: false,
        setIsSample: () => {},
        saveToStorage: () => {},
        loadFromStorage: () => {},
        clearStorage: () => {},
        saveSessionData: async () => false,
        loadSessionData: async (sessionKey: string) => null,
        clearSessionData: async (sessionKey: string) => false,
        clearAllSessionData: async () => false
      };
    }
    throw new Error('useFinancialData must be used within a FinancialDataProvider');
  }
  return context;
}; 