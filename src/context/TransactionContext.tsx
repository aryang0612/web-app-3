'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  charter: string;
  payee?: string;
  notes?: string;
  isCategorized?: boolean;
  isApproved: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionState {
  approvedTransactions: Transaction[];
  unapprovedTransactions: Transaction[];
  uncategorizedTransactions: Transaction[];
  isLoading: boolean;
  lastUpdated: string | null;
}

interface TransactionContextType {
  // State
  state: TransactionState;
  
  // Actions
  moveToUnapproved: (transaction: Transaction) => void;
  moveToApproved: (transaction: Transaction) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  addTransaction: (transaction: Transaction) => void;
  removeTransaction: (id: string) => void;
  
  // Batch operations
  bulkMoveToApproved: (transactionIds: string[]) => void;
  bulkMoveToUnapproved: (transactionIds: string[]) => void;
  
  // Utilities
  getTransactionById: (id: string) => Transaction | undefined;
  getTotalAmount: (transactions: Transaction[]) => number;
  getTransactionsByStatus: (status: 'approved' | 'unapproved' | 'uncategorized') => Transaction[];
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

const initialState: TransactionState = {
  approvedTransactions: [
    {
      id: 'tx-chase-001',
      date: '2024-07-30',
      amount: 156.78,
      description: 'DEBIT CARD PURCHASE 07/30 AMAZON.COM 57420992 1234',
      charter: 'Office Expenses',
      isApproved: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tx-chase-004', 
      date: '2024-07-27',
      amount: 247.83,
      description: 'DEBIT CARD PURCHASE 07/27 QUANTUM DYNAMICS LAB 4567',
      charter: 'Office Expenses',
      isApproved: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tx-bofa-003',
      date: '2024-07-28', 
      amount: 79.99,
      description: 'SOFTWARE SUBSCRIPTION - ADOBE 07/28',
      charter: 'Software & Technology',
      isApproved: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tx-amex-006',
      date: '2024-07-25',
      amount: 198.76,
      description: 'PURCHASE AUTHORIZED ON 0716 COWORKING SPACE 2345-6789-0123-4567',
      charter: 'Travel & Transportation',
      isApproved: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tx-amex-007',
      date: '2024-07-24',
      amount: 60.00,
      description: 'PURCHASE AUTHORIZED ON 0717 OFFICE SUPPLIES 3456-7890-1234-5678',
      charter: 'Office Expenses',
      isApproved: true,
      createdAt: new Date().toISOString(),
    }
  ],
  unapprovedTransactions: [],
  uncategorizedTransactions: [
    {
      id: 'tx-1',
      date: '2024-07-25',
      description: 'Debit Card Purchase – Walmart 57420992 1234',
      payee: 'Walmart',
      amount: -89.23,
      charter: '',
      notes: '',
      isCategorized: false,
      isApproved: false,
    },
    {
      id: 'tx-2',
      date: '2024-07-17',
      description: 'Purchase Authorized – Office Supplies 3456...5678',
      payee: 'Office Supplies',
      amount: 60.00,
      charter: '',
      notes: '',
      isCategorized: false,
      isApproved: false,
    },
    {
      id: 'tx-3',
      date: '2024-07-24',
      description: 'Debit Card Purchase – Netflix 57420992 1234',
      payee: 'Netflix',
      amount: -15.99,
      charter: '',
      notes: '',
      isCategorized: false,
      isApproved: false,
    },
    {
      id: 'tx-4',
      date: '2024-07-18',
      description: 'Purchase Authorized – Netflix.com 4567...6789',
      payee: 'Netflix',
      amount: 15.99,
      charter: '',
      notes: '',
      isCategorized: false,
      isApproved: false,
    },
  ],
  isLoading: false,
  lastUpdated: null,
};

interface TransactionProviderProps {
  children: ReactNode;
}

export function TransactionProvider({ children }: TransactionProviderProps) {
  const [state, setState] = useState<TransactionState>(initialState);

  const updateLastModified = useCallback(() => {
    setState(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString()
    }));
  }, []);

  const moveToUnapproved = useCallback((transaction: Transaction) => {
    setState(prev => {
      const updatedTransaction = { 
        ...transaction, 
        isApproved: false, 
        updatedAt: new Date().toISOString() 
      };

      return {
        ...prev,
        approvedTransactions: prev.approvedTransactions.filter(t => t.id !== transaction.id),
        unapprovedTransactions: [...prev.unapprovedTransactions, updatedTransaction],
        lastUpdated: new Date().toISOString()
      };
    });
  }, []);

  const moveToApproved = useCallback((transaction: Transaction) => {
    setState(prev => {
      const updatedTransaction = { 
        ...transaction, 
        isApproved: true, 
        updatedAt: new Date().toISOString() 
      };

      return {
        ...prev,
        unapprovedTransactions: prev.unapprovedTransactions.filter(t => t.id !== transaction.id),
        uncategorizedTransactions: prev.uncategorizedTransactions.filter(t => t.id !== transaction.id),
        approvedTransactions: [...prev.approvedTransactions, updatedTransaction],
        lastUpdated: new Date().toISOString()
      };
    });
  }, []);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    setState(prev => {
      const updatedTransaction = { ...updates, updatedAt: new Date().toISOString() };

      return {
        ...prev,
        approvedTransactions: prev.approvedTransactions.map(t => 
          t.id === id ? { ...t, ...updatedTransaction } : t
        ),
        unapprovedTransactions: prev.unapprovedTransactions.map(t => 
          t.id === id ? { ...t, ...updatedTransaction } : t
        ),
        uncategorizedTransactions: prev.uncategorizedTransactions.map(t => 
          t.id === id ? { ...t, ...updatedTransaction } : t
        ),
        lastUpdated: new Date().toISOString()
      };
    });
  }, []);

  const addTransaction = useCallback((transaction: Transaction) => {
    setState(prev => {
      const newTransaction = { 
        ...transaction, 
        createdAt: new Date().toISOString() 
      };

      if (transaction.isApproved) {
        return {
          ...prev,
          approvedTransactions: [...prev.approvedTransactions, newTransaction],
          lastUpdated: new Date().toISOString()
        };
      } else if (transaction.isCategorized === false) {
        return {
          ...prev,
          uncategorizedTransactions: [...prev.uncategorizedTransactions, newTransaction],
          lastUpdated: new Date().toISOString()
        };
      } else {
        return {
          ...prev,
          unapprovedTransactions: [...prev.unapprovedTransactions, newTransaction],
          lastUpdated: new Date().toISOString()
        };
      }
    });
  }, []);

  const removeTransaction = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      approvedTransactions: prev.approvedTransactions.filter(t => t.id !== id),
      unapprovedTransactions: prev.unapprovedTransactions.filter(t => t.id !== id),
      uncategorizedTransactions: prev.uncategorizedTransactions.filter(t => t.id !== id),
      lastUpdated: new Date().toISOString()
    }));
  }, []);

  const bulkMoveToApproved = useCallback((transactionIds: string[]) => {
    setState(prev => {
      const transactionsToMove = [
        ...prev.unapprovedTransactions.filter(t => transactionIds.includes(t.id)),
        ...prev.uncategorizedTransactions.filter(t => transactionIds.includes(t.id))
      ].map(t => ({ 
        ...t, 
        isApproved: true, 
        updatedAt: new Date().toISOString() 
      }));

      return {
        ...prev,
        approvedTransactions: [...prev.approvedTransactions, ...transactionsToMove],
        unapprovedTransactions: prev.unapprovedTransactions.filter(t => !transactionIds.includes(t.id)),
        uncategorizedTransactions: prev.uncategorizedTransactions.filter(t => !transactionIds.includes(t.id)),
        lastUpdated: new Date().toISOString()
      };
    });
  }, []);

  const bulkMoveToUnapproved = useCallback((transactionIds: string[]) => {
    setState(prev => {
      const transactionsToMove = prev.approvedTransactions
        .filter(t => transactionIds.includes(t.id))
        .map(t => ({ 
          ...t, 
          isApproved: false, 
          updatedAt: new Date().toISOString() 
        }));

      return {
        ...prev,
        approvedTransactions: prev.approvedTransactions.filter(t => !transactionIds.includes(t.id)),
        unapprovedTransactions: [...prev.unapprovedTransactions, ...transactionsToMove],
        lastUpdated: new Date().toISOString()
      };
    });
  }, []);

  const getTransactionById = useCallback((id: string): Transaction | undefined => {
    return [
      ...state.approvedTransactions,
      ...state.unapprovedTransactions,
      ...state.uncategorizedTransactions
    ].find(t => t.id === id);
  }, [state]);

  const getTotalAmount = useCallback((transactions: Transaction[]): number => {
    return transactions.reduce((sum, t) => sum + t.amount, 0);
  }, []);

  const getTransactionsByStatus = useCallback((status: 'approved' | 'unapproved' | 'uncategorized'): Transaction[] => {
    switch (status) {
      case 'approved':
        return state.approvedTransactions;
      case 'unapproved':
        return state.unapprovedTransactions;
      case 'uncategorized':
        return state.uncategorizedTransactions;
      default:
        return [];
    }
  }, [state]);

  const contextValue: TransactionContextType = {
    state,
    moveToUnapproved,
    moveToApproved,
    updateTransaction,
    addTransaction,
    removeTransaction,
    bulkMoveToApproved,
    bulkMoveToUnapproved,
    getTransactionById,
    getTotalAmount,
    getTransactionsByStatus,
  };

  return (
    <TransactionContext.Provider value={contextValue}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions(): TransactionContextType {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
}

// Animation variants for consistent transaction animations
const transactionAnimations = {
  initial: { 
    opacity: 0, 
    y: -20, 
    scale: 0.95,
    backgroundColor: 'rgba(59, 130, 246, 0.1)' 
  },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    backgroundColor: 'transparent',
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
      mass: 0.8
    }
  },
  exit: { 
    opacity: 0, 
    y: -20,
    scale: 0.95,
    transition: { 
      duration: 0.3,
      ease: "easeInOut"
    }
  },
  // Special animation for moving between panels
  moveToApproved: {
    initial: { 
      opacity: 0, 
      x: -50, 
      backgroundColor: 'rgba(16, 185, 129, 0.1)' 
    },
    animate: { 
      opacity: 1, 
      x: 0, 
      backgroundColor: 'transparent',
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
        mass: 0.8
      }
    }
  },
  moveToUnapproved: {
    initial: { 
      opacity: 0, 
      x: 50, 
      backgroundColor: 'rgba(245, 158, 11, 0.1)' 
    },
    animate: { 
      opacity: 1, 
      x: 0, 
      backgroundColor: 'transparent',
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
        mass: 0.8
      }
    }
  }
};

// Export the animations
export { transactionAnimations };