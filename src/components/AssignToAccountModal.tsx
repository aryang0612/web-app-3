'use client';

import React, { useState } from 'react';
import { X, Check, AlertCircle, FileText, Banknote } from 'lucide-react';
import { Transaction } from '../lib/types';
import { Account } from '../interfaces/Account';
import AccountSelector from './AccountSelector';
import { useClient } from '../context/ClientContext';
import { useAuth } from '../context/AuthContext';

interface AssignToAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction;
  onAssign: (transactionId: string, accountId: string, isReconciled: boolean) => void;
  title?: string;
  fileName?: string;
  fileSize?: number;
  detectedBank?: string;
  transactionCount?: number;
  isFileGroupAssignment?: boolean;
}

export default function AssignToAccountModal({
  isOpen,
  onClose,
  transaction,
  onAssign,
  title = "Assign to Account",
  fileName,
  fileSize,
  detectedBank,
  transactionCount,
  isFileGroupAssignment = false
}: AssignToAccountModalProps) {
  const { clientId, isClientSelected } = useClient();
  const { user, loading: authLoading } = useAuth();
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isReconciled, setIsReconciled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset state when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setSelectedAccount(null);
      setIsReconciled(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleAccountSelect = (account: Account) => {
    setSelectedAccount(account);
  };

  const handleSubmit = async () => {
    if (!selectedAccount) {
      return;
    }

    // Check authentication before proceeding
    if (!user && !authLoading) {
      console.warn('⚠️ User not authenticated - cannot assign account');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAssign(transaction.id, selectedAccount.id, isReconciled);
      onClose();
    } catch (error) {
      console.error('Error assigning transaction to account:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Banknote className="w-5 h-5 text-white" />
            </div>
            <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
              {isFileGroupAssignment && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Assign account for this file
                </p>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Authentication Check */}
          {!user && !authLoading && (
            <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              <div className="text-sm text-red-800 dark:text-red-200">
                Please sign in to assign transactions to accounts
              </div>
            </div>
          )}

          {/* Client Check */}
          {!isClientSelected && (
            <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
              <div className="text-sm text-yellow-800 dark:text-yellow-200">
                Please select a client first to assign accounts
              </div>
            </div>
          )}

          {/* File Information - Show when available */}
          {fileName && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                File Information
              </h3>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">File Name:</span>
                  <span className="font-medium text-gray-900 dark:text-white text-sm truncate max-w-48">
                    {fileName}
                  </span>
                </div>
                {fileSize && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">File Size:</span>
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {(fileSize / 1024).toFixed(1)} KB
                    </span>
                  </div>
                )}
                {detectedBank && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Detected Bank:</span>
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {detectedBank}
                    </span>
                  </div>
                )}
                {transactionCount && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Transactions:</span>
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {transactionCount} transactions
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Transaction Details - Show for individual transactions */}
          {!isFileGroupAssignment && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Transaction Details
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Description:</span>
                <span className="font-medium text-gray-900 dark:text-white truncate max-w-48">
                  {transaction.description}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                <span className={`font-medium ${transaction.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  ${Math.abs(transaction.amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Date:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {new Date(transaction.date).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          )}

          {/* Account Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {isFileGroupAssignment ? 'Select Account for File *' : 'Select Account *'}
            </label>
            {isClientSelected && clientId ? (
              <AccountSelector
                clientId={clientId}
                selectedAccountId={selectedAccount?.id}
                onSelect={handleAccountSelect}
                placeholder={isFileGroupAssignment ? "Choose account for this file..." : "Choose an account..."}
                disabled={isSubmitting}
              />
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                No client selected
              </div>
            )}
          </div>

          {/* Reconciliation Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Mark as Reconciled
              </label>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {isFileGroupAssignment 
                  ? "All transactions in this file will be marked as reconciled"
                  : "This transaction will be marked as reconciled and ready for export"
                }
              </p>
            </div>
            <button
              onClick={() => setIsReconciled(!isReconciled)}
              disabled={isSubmitting}
              className={`
                relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50
                ${isReconciled
                  ? 'bg-purple-600 dark:bg-purple-500'
                  : 'bg-gray-200 dark:bg-gray-700'
                }
              `}
            >
              <span
                className={`
                  inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                  ${isReconciled ? 'translate-x-6' : 'translate-x-1'}
                `}
              />
            </button>
          </div>

          {/* Selected Account Preview */}
          {selectedAccount && (
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                  Selected: {selectedAccount.name}
                </span>
              </div>
              {selectedAccount.lastFour && (
                <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                  Account ending in •••• {selectedAccount.lastFour}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedAccount || isSubmitting || (!user && !authLoading)}
            className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                {isFileGroupAssignment ? 'Assign File to Account' : 'Assign to Account'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
} 