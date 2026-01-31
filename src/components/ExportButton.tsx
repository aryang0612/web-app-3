'use client';

import React, { useState } from 'react';
import { Transaction } from '../lib/types';
import { exportTransactions, validateTransactionsForExport, canExportTransaction } from '../lib/exportTransactions';
import { useClient } from '../context/ClientContext';

interface ExportButtonProps {
  transactions: Transaction[];
  selectedTransactions: Set<string>;
  onTransactionUpdate: (id: string, updates: Partial<Transaction>) => void;
  disabled?: boolean;
}

export default function ExportButton({ 
  transactions, 
  selectedTransactions, 
  onTransactionUpdate, 
  disabled = false 
}: ExportButtonProps) {
  const { clientId, clientName } = useClient();
  const [isExporting, setIsExporting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Get transactions to export (selected or all if none selected)
  const transactionsToExport = selectedTransactions.size > 0
    ? transactions.filter(t => selectedTransactions.has(t.id))
    : transactions;

  // Check if any transactions can be exported
  const exportableTransactions = transactionsToExport.filter(t => 
    canExportTransaction(t, clientId || '')
  );

  const handleExport = async () => {
    if (!clientId) {
      alert('Please select a client before exporting transactions');
      return;
    }

    setIsExporting(true);

    try {
      // Validate transactions
      const validation = validateTransactionsForExport(exportableTransactions, clientId);
      
      if (!validation.isValid) {
        alert(`Export failed:\n${validation.errors.join('\n')}`);
        return;
      }

      // Export transactions
      const exportedTransactions = exportTransactions(exportableTransactions, clientId);
      
      // Update each transaction
      exportedTransactions.forEach(transaction => {
        onTransactionUpdate(transaction.id, {
          clientId: transaction.clientId,
          isReconciled: transaction.isReconciled,
          exportedAt: transaction.exportedAt,
          finalCategory: transaction.finalCategory
        });
      });

      // Show success message
      alert(`✅ Successfully exported ${exportedTransactions.length} transactions to ${clientName}'s ledger`);
      
      // Close confirmation dialog
      setShowConfirmation(false);
      
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportClick = () => {
    if (!clientId) {
      alert('Please select a client before exporting transactions');
      return;
    }

    if (exportableTransactions.length === 0) {
      alert('No transactions available for export. Please ensure transactions have accounts assigned and are not already reconciled.');
      return;
    }

    setShowConfirmation(true);
  };

  const getExportButtonText = () => {
    if (isExporting) return 'Exporting...';
    if (selectedTransactions.size > 0) {
      return `Export ${selectedTransactions.size} to Ledger`;
    }
    return `Export All (${exportableTransactions.length}) to Ledger`;
  };

  const getExportButtonDisabled = () => {
    return disabled || isExporting || !clientId || exportableTransactions.length === 0;
  };

  return (
    <>
      <button
        onClick={handleExportClick}
        disabled={getExportButtonDisabled()}
        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
          getExportButtonDisabled()
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-green-600 text-white hover:bg-green-700 active:scale-95 shadow-md hover:shadow-lg'
        }`}
        title={
          !clientId 
            ? 'Select a client first' 
            : exportableTransactions.length === 0 
              ? 'No transactions available for export'
              : `Export ${exportableTransactions.length} transactions to ${clientName}'s ledger`
        }
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span>{getExportButtonText()}</span>
      </button>

      {/* Confirmation Dialog */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Export to Client Ledger
              </h3>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Export {exportableTransactions.length} transaction{exportableTransactions.length !== 1 ? 's' : ''} to{' '}
              <span className="font-semibold text-green-600 dark:text-green-400">{clientName}</span>'s ledger and mark as reconciled?
            </p>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              This will mark the transactions as reconciled and they cannot be modified afterward.
            </p>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowConfirmation(false)}
                disabled={isExporting}
                className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {isExporting ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Confirm Export</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
} 