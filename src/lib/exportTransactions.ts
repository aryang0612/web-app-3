import { Transaction } from './types';

/**
 * Export transactions to a client's ledger and mark them as reconciled
 * @param transactions - Array of transactions to export
 * @param clientId - ID of the client these transactions belong to
 * @returns Array of updated transactions with reconciliation data
 */
export function exportTransactions(transactions: Transaction[], clientId: string): Transaction[] {
  const now = new Date();
  
  return transactions.map(transaction => ({
    ...transaction,
    clientId,
    isReconciled: true,
    exportedAt: now,
    // Ensure finalCategory is set (use category if not already set)
    finalCategory: transaction.finalCategory || transaction.category || transaction.accountCode || ''
  }));
}

/**
 * Validate transactions before export
 * @param transactions - Array of transactions to validate
 * @param clientId - ID of the client these transactions belong to
 * @returns Validation result with errors if any
 */
export function validateTransactionsForExport(transactions: Transaction[], clientId: string): {
  isValid: boolean;
  errors: string[];
  invalidTransactions: Transaction[];
} {
  const errors: string[] = [];
  const invalidTransactions: Transaction[] = [];

  if (!clientId) {
    errors.push('Client ID is required for export');
    return { isValid: false, errors, invalidTransactions };
  }

  if (transactions.length === 0) {
    errors.push('No transactions selected for export');
    return { isValid: false, errors, invalidTransactions };
  }

  transactions.forEach((transaction, index) => {
    // Check if transaction already has a clientId that doesn't match
    if (transaction.clientId && transaction.clientId !== clientId) {
      errors.push(`Transaction "${transaction.description}" belongs to a different client`);
      invalidTransactions.push(transaction);
    }

    // Check if transaction is already reconciled
    if (transaction.isReconciled) {
      errors.push(`Transaction "${transaction.description}" is already reconciled`);
      invalidTransactions.push(transaction);
    }

    // Check if transaction has required fields
    if (!transaction.accountId && !transaction.accountCode) {
      errors.push(`Transaction "${transaction.description}" has no account assigned`);
      invalidTransactions.push(transaction);
    }

    // Check if transaction has a category
    if (!transaction.finalCategory && !transaction.category && !transaction.accountCode) {
      errors.push(`Transaction "${transaction.description}" has no category assigned`);
      invalidTransactions.push(transaction);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    invalidTransactions
  };
}

/**
 * Format exported transaction for display
 * @param transaction - The exported transaction
 * @returns Formatted string for display
 */
export function formatExportedTransaction(transaction: Transaction): string {
  const accountName = transaction.accountCode || transaction.accountId || 'Unknown Account';
  const category = transaction.finalCategory || transaction.category || 'Uncategorized';
  const exportedDate = transaction.exportedAt 
    ? new Date(transaction.exportedAt).toLocaleDateString()
    : 'Unknown';
  
  return `${transaction.description} | ${category} | ${accountName} | Reconciled (${exportedDate})`;
}

/**
 * Check if a transaction can be exported
 * @param transaction - The transaction to check
 * @param clientId - The current client ID
 * @returns Whether the transaction can be exported
 */
export function canExportTransaction(transaction: Transaction, clientId: string): boolean {
  // Must have a client ID that matches or is not set
  if (transaction.clientId && transaction.clientId !== clientId) {
    return false;
  }

  // Must not already be reconciled
  if (transaction.isReconciled) {
    return false;
  }

  // Must have an account assigned
  if (!transaction.accountId && !transaction.accountCode) {
    return false;
  }

  // Must have a category
  if (!transaction.finalCategory && !transaction.category && !transaction.accountCode) {
    return false;
  }

  return true;
} 