'use client';
import React, { useState, useMemo } from 'react';
import { AppIcons } from '../lib/iconSystem';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  taxCode?: string;
  taxRate?: number;
}

interface BulkTaxRateSelectorProps {
  sourceTransaction: Transaction;
  similarTransactions: Transaction[];
  suggestedTaxCode: string;
  availableTaxCodes: string[];
  onAccept: (selectedTransactionIds: string[]) => void;
  onReject: () => void;
  onClose: () => void;
}

const BulkTaxRateSelector: React.FC<BulkTaxRateSelectorProps> = ({
  sourceTransaction,
  similarTransactions,
  suggestedTaxCode,
  availableTaxCodes,
  onAccept,
  onReject,
  onClose
}) => {
  const [selectedTransactions, setSelectedTransactions] = useState<Set<string>>(
    new Set(similarTransactions.map(t => t.id))
  );

  // Extract vendor keyword for grouping
  const extractVendorKeyword = (description: string): string => {
    // Remove common transaction prefixes from the beginning of the description
    let desc = description.toUpperCase()
      .replace(/^DEBIT CARD PURCHASE\s*,?\s*/i, '')
      .replace(/^ONLINE BILL PAYMENT\s*,?\s*/i, '')
      .replace(/^ONLINE PURCHASE\s*,?\s*/i, '')
      .replace(/^BILL PAYMENT\s*,?\s*/i, '')
      .replace(/^E-TRANSFER\s*,?\s*/i, '')
      .replace(/^INTERAC E-TRANSFER\s*,?\s*/i, '')
      .replace(/^PRE-AUTHORIZED PAYMENT\s*,?\s*/i, '')
      .replace(/^AUTOMATIC PAYMENT\s*,?\s*/i, '')
      .trim();
    
    desc = desc.replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const words = desc.split(' ').filter(w => w.length > 2);
    return words[0] || desc.split(' ')[0];
  };

  // Group transactions by exact match and vendor match
  const groupedTransactions = useMemo(() => {
    const sourceDesc = sourceTransaction.description.trim().toUpperCase();
    const sourceVendor = extractVendorKeyword(sourceTransaction.description);
    
    const exactMatches: Transaction[] = [];
    const vendorMatches: Transaction[] = [];
    
    similarTransactions.forEach(tx => {
      if (tx.description.trim().toUpperCase() === sourceDesc) {
        exactMatches.push(tx);
      } else if (extractVendorKeyword(tx.description) === sourceVendor) {
        vendorMatches.push(tx);
      }
    });
    
    return { sourceVendor, exactMatches, vendorMatches };
  }, [sourceTransaction, similarTransactions]);

  const handleSelectAll = () => {
    if (selectedTransactions.size === similarTransactions.length) {
      setSelectedTransactions(new Set());
    } else {
      setSelectedTransactions(new Set(similarTransactions.map(t => t.id)));
    }
  };

  const handleAccept = () => {
    onAccept(Array.from(selectedTransactions));
  };

  const isAllSelected = similarTransactions.length > 0 && selectedTransactions.size === similarTransactions.length;

  // Extract tax rate from tax code for display
  const extractRateFromTaxCode = (taxCode: string): string => {
    const match = taxCode.match(/\((\d+(?:\.\d+)?)%\)/);
    return match ? match[1] : '0';
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px'
      }}
    >
      <div 
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          maxWidth: '900px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'hidden',
          border: '1px solid #E2E8F0'
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Similar Transactions Found</h2>
            <p className="text-slate-600 mt-1">
              Would you like to apply the same tax rate to {similarTransactions.length} similar transactions?
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <AppIcons.navigation.close className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        <div className="p-6">
          {/* Source Transaction */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="text-sm font-medium text-green-800 mb-2">Source Transaction</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-green-900">{sourceTransaction.description}</p>
                <p className="text-sm text-green-600">
                  {new Date(sourceTransaction.date).toLocaleDateString()} • ${Math.abs(sourceTransaction.amount).toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-green-700">Tax Rate: <span className="font-semibold">{suggestedTaxCode}</span></p>
              </div>
            </div>
          </div>

          {/* Grouped Transactions */}
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {/* Exact Matches */}
            {groupedTransactions.exactMatches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-slate-700">
                    Exact Match Group ({groupedTransactions.exactMatches.length} transactions)
                  </h4>
                  <button
                    onClick={() => {
                      const exactIds = new Set(groupedTransactions.exactMatches.map(t => t.id));
                      const newSelected = new Set(selectedTransactions);
                      const allExactSelected = groupedTransactions.exactMatches.every(t => newSelected.has(t.id));
                      
                      groupedTransactions.exactMatches.forEach(t => {
                        if (allExactSelected) {
                          newSelected.delete(t.id);
                        } else {
                          newSelected.add(t.id);
                        }
                      });
                      setSelectedTransactions(newSelected);
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    {groupedTransactions.exactMatches.every(t => selectedTransactions.has(t.id)) ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                
                <div className="space-y-2">
                  {groupedTransactions.exactMatches.map((transaction) => (
                    <div
                      key={transaction.id}
                      className={`flex items-center p-3 border rounded-lg hover:bg-slate-50 cursor-pointer ${
                        selectedTransactions.has(transaction.id) ? 'bg-blue-50 border-blue-200' : 'border-slate-200'
                      }`}
                      onClick={() => {
                        const newSelected = new Set(selectedTransactions);
                        if (newSelected.has(transaction.id)) {
                          newSelected.delete(transaction.id);
                        } else {
                          newSelected.add(transaction.id);
                        }
                        setSelectedTransactions(newSelected);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTransactions.has(transaction.id)}
                        onChange={() => {}} // Handled by onClick
                        className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-900">{transaction.description}</p>
                          <span className={`text-sm font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ${Math.abs(transaction.amount).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-slate-500">{new Date(transaction.date).toLocaleDateString()}</p>
                          <div className="text-xs text-slate-600">
                            Current: {transaction.taxCode || (transaction.taxRate !== undefined ? `${transaction.taxRate}%` : '—')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Vendor Matches */}
            {groupedTransactions.vendorMatches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-slate-700">
                    Similar Vendor Group ({groupedTransactions.vendorMatches.length} transactions)
                  </h4>
                  <button
                    onClick={() => {
                      const vendorIds = new Set(groupedTransactions.vendorMatches.map(t => t.id));
                      const newSelected = new Set(selectedTransactions);
                      const allVendorSelected = groupedTransactions.vendorMatches.every(t => newSelected.has(t.id));
                      
                      groupedTransactions.vendorMatches.forEach(t => {
                        if (allVendorSelected) {
                          newSelected.delete(t.id);
                        } else {
                          newSelected.add(t.id);
                        }
                      });
                      setSelectedTransactions(newSelected);
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    {groupedTransactions.vendorMatches.every(t => selectedTransactions.has(t.id)) ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                
                <div className="space-y-2">
                  {groupedTransactions.vendorMatches.map((transaction) => (
                    <div
                      key={transaction.id}
                      className={`flex items-center p-3 border rounded-lg hover:bg-slate-50 cursor-pointer ${
                        selectedTransactions.has(transaction.id) ? 'bg-blue-50 border-blue-200' : 'border-slate-200'
                      }`}
                      onClick={() => {
                        const newSelected = new Set(selectedTransactions);
                        if (newSelected.has(transaction.id)) {
                          newSelected.delete(transaction.id);
                        } else {
                          newSelected.add(transaction.id);
                        }
                        setSelectedTransactions(newSelected);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTransactions.has(transaction.id)}
                        onChange={() => {}} // Handled by onClick
                        className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-900">{transaction.description}</p>
                          <span className={`text-sm font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ${Math.abs(transaction.amount).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-slate-500">{new Date(transaction.date).toLocaleDateString()}</p>
                          <div className="text-xs text-slate-600">
                            Current: {transaction.taxCode || (transaction.taxRate !== undefined ? `${transaction.taxRate}%` : '—')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Selection Summary */}
          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-700">
                  {selectedTransactions.size} of {similarTransactions.length} transactions selected
                </p>
                <button
                  onClick={handleSelectAll}
                  className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                >
                  {isAllSelected ? 'Deselect All' : 'Select All'}
                </button>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-700">Will be updated to:</p>
                <p className="font-semibold text-slate-900">{suggestedTaxCode}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={onReject}
              className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              No, Keep Individual
            </button>
            <button
              onClick={handleAccept}
              disabled={selectedTransactions.size === 0}
              className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              Yes, Apply to All ({selectedTransactions.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkTaxRateSelector; 