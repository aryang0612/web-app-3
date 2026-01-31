'use client';

import React, { useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Calendar, DollarSign, X } from 'lucide-react';
import { TransferDuplicateGroup, TransferOverwriteAction } from '../lib/transferDuplicateDetector';
import { Transaction } from '../lib/types';
import { formatCurrency } from '../lib/formatUtils';

interface TransferOverwriteDialogProps {
  duplicateGroup: TransferDuplicateGroup;
  onAction: (action: TransferOverwriteAction) => void;
  onCancel: () => void;
}

const TransferOverwriteDialog: React.FC<TransferOverwriteDialogProps> = ({
  duplicateGroup,
  onAction,
  onCancel
}) => {
  const [selectedAction, setSelectedAction] = useState<'overwrite' | 'keep_both' | null>(null);
  
  const { originalTransaction, duplicates, transferType } = duplicateGroup;
  
  const getTransferTypeIcon = (type: string) => {
    switch (type) {
      case 'send':
        return '📤';
      case 'receive':
        return '📥';
      case 'internal':
        return '🔄';
      default:
        return '💸';
    }
  };
  
  const getTransferTypeColor = (type: string) => {
    switch (type) {
      case 'send':
        return 'text-red-600 bg-red-50';
      case 'receive':
        return 'text-green-600 bg-green-50';
      case 'internal':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };
  
  const handleConfirm = () => {
    if (!selectedAction) return;
    
    const action: TransferOverwriteAction = {
      action: selectedAction,
      transactionToKeep: originalTransaction,
      transactionToRemove: duplicates[0] // For simplicity, remove the first duplicate
    };
    
    onAction(action);
  };
  
  const TransactionCard = ({ transaction, isNew = false }: { transaction: Transaction; isNew?: boolean }) => (
    <div className={`p-4 rounded-lg border-2 ${isNew ? 'border-blue-200 bg-blue-50' : 'border-amber-200 bg-amber-50'}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{getTransferTypeIcon(transferType)}</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTransferTypeColor(transferType)}`}>
            {transferType.charAt(0).toUpperCase() + transferType.slice(1)} Transfer
          </span>
          {isNew && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
              New
            </span>
          )}
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          <span>{new Date(transaction.date).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div className="mb-3">
        <div className="text-sm font-medium text-gray-900 mb-1">
          {transaction.description}
        </div>
        <div className="flex items-center space-x-1">
          <DollarSign className="w-4 h-4 text-gray-400" />
          <span className={`font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(Math.abs(transaction.amount))}
          </span>
        </div>
      </div>
      
      {transaction.accountCode && (
        <div className="text-xs text-gray-500">
          Account: {transaction.accountCode}
        </div>
      )}
    </div>
  );
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Transfer Conflict Detected
                </h3>
                <p className="text-sm text-gray-600">
                  Similar transfer already exists in your data
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="px-6 py-4">
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-3">
              <ArrowLeftRight className="w-5 h-5 text-amber-600" />
              <span className="text-sm font-medium text-gray-900">
                We found {duplicates.length} similar transfer{duplicates.length > 1 ? 's' : ''} that might be duplicate{duplicates.length > 1 ? 's' : ''}:
              </span>
            </div>
            
            <div className="space-y-4">
              {/* New Transaction */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">New Transaction:</h4>
                <TransactionCard transaction={originalTransaction} isNew={true} />
              </div>
              
              {/* Existing Transactions */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Existing Transaction{duplicates.length > 1 ? 's' : ''}:
                </h4>
                <div className="space-y-2">
                  {duplicates.map((duplicate, index) => (
                    <TransactionCard key={duplicate.id} transaction={duplicate} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Options */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              What would you like to do?
            </h4>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="action"
                  value="overwrite"
                  checked={selectedAction === 'overwrite'}
                  onChange={() => setSelectedAction('overwrite')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    Overwrite existing transfer{duplicates.length > 1 ? 's' : ''}
                  </div>
                  <div className="text-xs text-gray-500">
                    Remove the existing transfer{duplicates.length > 1 ? 's' : ''} and keep the new one
                  </div>
                </div>
              </label>
              
              <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="action"
                  value="keep_both"
                  checked={selectedAction === 'keep_both'}
                  onChange={() => setSelectedAction('keep_both')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    Keep both transfers
                  </div>
                  <div className="text-xs text-gray-500">
                    They might be separate transactions (e.g., failed and successful transfers)
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-end space-x-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedAction}
              className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                selectedAction
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferOverwriteDialog; 