'use client';

import React, { useState, useEffect } from 'react';
import { Transaction } from '../lib/types';
import TransactionTable from './TransactionTable';
import AccountDisplayHeader from './AccountDisplayHeader';
import { AIEngine } from '../lib/aiEngine';
import { PROVINCES } from '../data/provinces';

// Convert Transaction to EnhancedTransaction format
const convertToEnhancedTransaction = (tx: Transaction, accountName: string, accountId: string): any => ({
  id: tx.id,
  date: tx.date,
  description: tx.description,
  payee: tx.merchant || 'Unknown',
  category: tx.category || 'Uncategorized',
  amount: tx.amount,
  transactionType: tx.amount < 0 ? 'debit' : 'credit',
  isCategorized: !!tx.category && tx.category !== 'Uncategorized',
  isETransfer: false,
  accountId: accountId,
  accountName: accountName,
  accountType: 'checking', // Default type
  accountCode: tx.accountCode,
  taxCode: tx.taxCode,
  taxRate: tx.taxRate,
  confidence: tx.confidence || 0,
  status: tx.isReconciled ? 'reconciled' : 'pending'
});

interface FileGroup {
  id: string;
  fileName: string;
  fileSize: number;
  detectedBank?: string;
  accountId: string;
  accountName: string;
  transactions: Transaction[];
  validation: any;
  bankFormat: any;
  duplicateResult?: any;
  transferDuplicateResult?: any;
  stats: any;
  isProcessed: boolean;
}

interface MultiFileDisplayProps {
  fileGroups: FileGroup[];
  onAccountChange: (fileGroupId: string, accountId: string, accountName: string) => void;
  onTransactionUpdate: (id: string, updates: Partial<Transaction>) => void;
  aiEngine: AIEngine | null;
  selectedProvince: string;
  onExportFile?: (fileGroupId: string) => void;
  onStartOver?: (fileGroupId: string) => void;
}

export default function MultiFileDisplay({
  fileGroups,
  onAccountChange,
  onTransactionUpdate,
  aiEngine,
  selectedProvince,
  onExportFile,
  onStartOver
}: MultiFileDisplayProps) {
  // Initialize expanded groups - if single file, expand it; if multiple, expand first one
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    if (fileGroups.length === 1) {
      return new Set([fileGroups[0].id]);
    } else if (fileGroups.length > 1) {
      return new Set([fileGroups[0].id]);
    }
    return new Set();
  });

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        // Allow closing any group, but if it's the last one, expand the next available group
        newSet.delete(groupId);
        if (newSet.size === 0 && fileGroups.length > 0) {
          // Find the next group to expand (could be the same one if it's the only one)
          const nextGroupIndex = (fileGroups.findIndex(g => g.id === groupId) + 1) % fileGroups.length;
          newSet.add(fileGroups[nextGroupIndex].id);
        }
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  const handleAccountChangeForGroup = (fileGroupId: string) => (accountId: string, accountName: string) => {
    onAccountChange(fileGroupId, accountId, accountName);
  };

  // Update expanded groups when file groups change - ALWAYS keep at least one expanded
  useEffect(() => {
    if (fileGroups.length === 1) {
      // Single file - expand it
      setExpandedGroups(new Set([fileGroups[0].id]));
    } else if (fileGroups.length > 1 && expandedGroups.size === 0) {
      // Multiple files and nothing is expanded - expand the first one
      setExpandedGroups(new Set([fileGroups[0].id]));
    } else if (fileGroups.length > 0 && expandedGroups.size === 0) {
      // Fallback: if somehow nothing is expanded but we have files, expand the first one
      setExpandedGroups(new Set([fileGroups[0].id]));
    }
  }, [fileGroups.length, expandedGroups.size]);

  if (fileGroups.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No files uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {fileGroups.map((group, index) => (
        <div key={group.id} className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
          {/* File Group Header */}
          <div className="p-8 border-b border-slate-200/60 dark:border-gray-700/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                    <span className="text-white font-bold text-lg">
                      {index + 1}
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    {group.fileName}
                  </h3>
                  <div className="flex items-center space-x-6 text-sm text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      {group.transactions.length} transaction{group.transactions.length !== 1 ? 's' : ''}
                    </span>
                    <span className="flex items-center gap-2">
                       <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                       {group.fileSize > 0 ? (group.fileSize / 1024).toFixed(1) : '0.0'} KB
                     </span>

                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Account Status */}
                {group.isProcessed && group.accountName && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200/60 dark:border-green-800/60">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-700 dark:text-green-300">
                      {group.accountName}
                    </span>
                  </div>
                )}
                
                {/* Action Buttons */}
                <div className="flex items-center space-x-3">

                  
                  {onStartOver && (
                    <button
                      onClick={() => onStartOver(group.id)}
                      className="px-6 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-200 font-medium border border-red-200/60 dark:border-red-800/60"
                    >
                      Start Over
                    </button>
                  )}
                  
                  <button
                    onClick={() => toggleGroup(group.id)}
                    className="p-2.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/60"
                  >
                    <svg
                      className={`w-5 h-5 transform transition-transform ${expandedGroups.has(group.id) ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Expanded Content */}
          {expandedGroups.has(group.id) && (
            <div className="p-8">
              {/* Account Assignment Section */}
              {!group.isProcessed ? (
                <div className="mb-8 p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200/60 dark:border-yellow-800/60 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                    <div>
                      <h4 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-1">
                        Account Assignment Required
                      </h4>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        Please assign an account to this file to continue processing.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-8">
                  <AccountDisplayHeader
                    currentAccountId={group.accountId}
                    currentAccountName={group.accountName}
                    onAccountChange={handleAccountChangeForGroup(group.id)}
                    fileName={group.fileName}
                    transactionCount={group.transactions.length}
                  />
                </div>
              )}

              {/* Transaction Table */}
              <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
                <div className="p-6 border-b border-slate-200/60 dark:border-gray-700/60 bg-slate-50/50 dark:bg-slate-800/50 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Transactions for {group.fileName}
                    </h4>
                    <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        {group.transactions.length} transaction{group.transactions.length !== 1 ? 's' : ''}
                      </span>
                      {group.isProcessed && (
                        <span className="flex items-center gap-2 text-green-600 dark:text-green-400">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          Ready for export
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <TransactionTable
                    key={`transaction-table-${group.id}`}
                    className="w-full"
                    transactions={group.transactions.map(tx => convertToEnhancedTransaction(tx, group.accountName, group.accountId))}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
} 