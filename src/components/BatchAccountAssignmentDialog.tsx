'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Building, CreditCard, PiggyBank, Plus, ChevronDown, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSupabaseClient } from '../lib/supabase';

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

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  accountId?: string;
  accountName?: string;
  category?: string;
  accountCode?: string;
  confidence?: number;
  clientId?: string;
}

interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card' | 'investment' | 'other';
  bankName?: string;
  accountNumber?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface BatchAccountAssignmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fileGroups: FileGroup[];
  onAccountsAssigned: (assignments: { fileGroupId: string; accountId: string; accountName: string }[]) => void;
  clientId?: string; // Optional client ID to filter accounts
}

export default function BatchAccountAssignmentDialog({
  isOpen,
  onClose,
  fileGroups,
  onAccountsAssigned,
  clientId
}: BatchAccountAssignmentDialogProps) {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignments, setAssignments] = useState<{ [fileGroupId: string]: { accountId: string; accountName: string } }>({});
  const [expandedFile, setExpandedFile] = useState<string | null>(null);

  // Use the same 4 accounts as the dashboard
  const mockAccounts: Account[] = [
    {
      id: 'acc-rbc-001',
      name: 'Business Chequing',
      type: 'checking',
      bankName: 'RBC',
      accountNumber: '1234',
      description: 'Business chequing account',
      isActive: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    },
    {
      id: 'acc-td-001',
      name: 'Business Savings',
      type: 'savings',
      bankName: 'TD Canada Trust',
      accountNumber: '5678',
      description: 'Business savings account',
      isActive: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    },
    {
      id: 'acc-cc-001',
      name: 'Business Credit Card',
      type: 'credit_card',
      bankName: 'RBC',
      accountNumber: '9012',
      description: 'RBC business credit card',
      isActive: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    },
    {
      id: 'acc-cc-002',
      name: 'Business Credit Card',
      type: 'credit_card',
      bankName: 'TD Canada Trust',
      accountNumber: '3456',
      description: 'TD business credit card',
      isActive: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }
  ];

  // Load accounts on component mount
  useEffect(() => {
    if (isOpen) {
      // Use mock accounts instead of loading from database
      setAccounts(mockAccounts);
      setIsLoading(false);
    } else {
      // Reset state when dialog closes
      setAssignments({});
      setExpandedFile(null);
      setIsAssigning(false);
    }
  }, [isOpen]);

  const handleAccountSelect = (fileGroupId: string, accountId: string, accountName: string) => {
    setAssignments(prev => ({
      ...prev,
      [fileGroupId]: { accountId, accountName }
    }));
  };

  const handleAssignAll = async () => {
    setIsAssigning(true);
    
    // 1 second delay before assigning
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const assignmentArray = Object.entries(assignments).map(([fileGroupId, assignment]) => ({
      fileGroupId,
      accountId: assignment.accountId,
      accountName: assignment.accountName
    }));
    
    onAccountsAssigned(assignmentArray);
    setIsAssigning(false);
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking': return <Building className="w-5 h-5" />;
      case 'savings': return <PiggyBank className="w-5 h-5" />;
      case 'credit_card': return <CreditCard className="w-5 h-5" />;
      default: return <Building className="w-5 h-5" />;
    }
  };

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'checking': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'savings': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'credit_card': return 'bg-teal-100 text-green-800 dark:bg-teal-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-black/30 dark:text-gray-300';
    }
  };

  const allFilesAssigned = fileGroups.every(group => assignments[group.id]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          onClick={onClose}
        >
          <motion.div 
            className="bg-white/95 dark:bg-black/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden border border-white/20 dark:border-gray-700/20"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
        {/* Header */}
        <div className="p-8 border-b border-gray-200/60 dark:border-gray-700/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Assign Accounts
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Match your files to the right accounts
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[60vh]">
          <div className="space-y-6">
            {fileGroups.map((group, index) => (
              <div key={group.id} className="bg-gray-50/50 dark:bg-gray-800/50 rounded-3xl overflow-hidden border border-gray-200/60 dark:border-gray-700/60 shadow-lg hover:shadow-xl transition-all duration-300">
                {/* File Header */}
                <div className="p-6 bg-white/80 dark:bg-black/80 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-sm">{index + 1}</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {group.fileName}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mt-2">
                           <span>{group.transactions.length} transactions</span>
                           <span>{group.fileSize > 0 ? (group.fileSize / 1024).toFixed(1) : '0.0'} KB</span>
                           {group.detectedBank && (
                            <span className="bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-full text-xs font-medium text-blue-700 dark:text-blue-300">
                               {group.detectedBank}
                             </span>
                           )}
                         </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setExpandedFile(expandedFile === group.id ? null : group.id)}
                      className="p-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <ChevronDown className={`w-5 h-5 transform transition-transform duration-300 ${expandedFile === group.id ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Account Selection */}
                <div className="p-6">
                  <div className="mb-6">
                    <label className="block text-lg font-bold text-gray-700 dark:text-gray-300 mb-4">
                      Select Account
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {accounts.map((account) => (
                        <button
                          key={account.id}
                          onClick={() => handleAccountSelect(group.id, account.id, account.name)}
                          className={`p-5 text-left rounded-2xl border-2 transition-all duration-300 group hover:shadow-xl transform hover:scale-[1.02] ${
                            assignments[group.id]?.accountId === account.id
                              ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-900/20 shadow-xl scale-105'
                              : 'border-gray-200/60 dark:border-gray-700/60 hover:border-teal-300/80 dark:hover:border-teal-600/80 bg-white/50 dark:bg-gray-800/50'
                          }`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`p-3 rounded-xl transition-all duration-300 ${
                              assignments[group.id]?.accountId === account.id
                                ? 'bg-teal-100 dark:bg-teal-900/30 scale-110'
                                : 'bg-gray-100 dark:bg-gray-800'
                            }`}>
                            {getAccountIcon(account.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-base font-bold text-gray-900 dark:text-white truncate">
                                {account.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1">
                                {account.bankName && `${account.bankName} • `}
                                {account.accountNumber && `#${account.accountNumber}`}
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className={`px-3 py-1 text-xs font-bold rounded-full ${getAccountTypeColor(account.type)}`}>
                              {account.type.replace('_', ' ')}
                            </span>
                              {assignments[group.id]?.accountId === account.id && (
                                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                  <Check className="w-5 h-5 text-white" />
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selected Account Display */}
                  {assignments[group.id] && (
                    <div className="mt-6 p-5 bg-green-50/80 dark:bg-green-900/20 border border-green-200/60 dark:border-green-800/60 rounded-2xl backdrop-blur-sm">
                      <div className="flex items-center space-x-4">
                        <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                        <span className="text-base font-bold text-green-700 dark:text-green-300">
                          Assigned to: {assignments[group.id].accountName}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Expanded Transaction Preview */}
                  {expandedFile === group.id && (
                    <div className="mt-6 p-5 bg-gray-50/80 dark:bg-gray-800/80 rounded-2xl backdrop-blur-sm">
                      <h4 className="text-base font-bold text-gray-700 dark:text-gray-300 mb-4">
                        Transaction Preview (first 5)
                      </h4>
                      <div className="space-y-3">
                        {group.transactions.slice(0, 5).map((transaction, idx) => (
                          <div key={idx} className="text-sm text-gray-600 dark:text-gray-400 flex justify-between items-center p-3 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-700/80 transition-all duration-200">
                            <span className="truncate flex-1 font-medium">{transaction.description}</span>
                            <span className={`font-bold ml-4 ${transaction.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                              ${transaction.amount.toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {group.transactions.length > 5 && (
                          <div className="text-sm text-gray-500 dark:text-gray-500 italic text-center py-3">
                            ... and {group.transactions.length - 5} more transactions
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-gray-200/60 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {allFilesAssigned ? (
                <div className="flex items-center space-x-3 text-green-600 dark:text-green-400">
                  <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                  <span className="text-base font-bold">All files assigned!</span>
                </div>
              ) : (
                <div className="flex items-center space-x-3 text-yellow-600 dark:text-yellow-400">
                  <div className="w-4 h-4 bg-yellow-500 rounded-full animate-pulse shadow-lg"></div>
                  <span className="text-base font-bold">
                    {fileGroups.length - Object.keys(assignments).length} file{fileGroups.length - Object.keys(assignments).length !== 1 ? 's' : ''} remaining
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={onClose}
                className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignAll}
                disabled={!allFilesAssigned || isAssigning}
                className="px-8 py-4 text-white rounded-xl disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 font-bold shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 disabled:transform-none flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(to right, #c084fc, #a855f7)', 
                  backgroundImage: 'linear-gradient(to right, #c084fc, #a855f7)' 
                }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.disabled) {
                    e.currentTarget.style.background = 'linear-gradient(to right, #a855f7, #9333ea)';
                    e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #a855f7, #9333ea)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.disabled) {
                    e.currentTarget.style.background = 'linear-gradient(to right, #c084fc, #a855f7)';
                    e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #c084fc, #a855f7)';
                  }
                }}
              >
                {isAssigning ? (
                  <>
                    <div className="relative w-5 h-5">
                      <div className="absolute inset-0 border-2 border-white/30 rounded-full"></div>
                      <div className="absolute inset-0 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
                    </div>
                    Assigning...
                  </>
                ) : (
                  'Assign All Accounts'
                )}
              </button>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 