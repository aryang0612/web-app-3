import { Transaction } from './types';
import { normalizeAmount, normalizeString } from './formatUtils';

export interface TransferDuplicateGroup {
  originalTransaction: Transaction;
  duplicates: Transaction[];
  transferType: 'send' | 'receive' | 'internal' | 'unknown';
  confidence: number;
}

export interface TransferDuplicateResult {
  duplicateGroups: TransferDuplicateGroup[];
  hasTransferDuplicates: boolean;
  totalDuplicateCount: number;
}

export interface TransferOverwriteAction {
  action: 'overwrite' | 'keep_both' | 'cancel';
  transactionToKeep?: Transaction;
  transactionToRemove?: Transaction;
}

/**
 * Checks if a transaction is a transfer based on account code and description patterns
 */
export function isTransferTransaction(transaction: Transaction): boolean {
  // Check account code first
  if (transaction.accountCode === '877') {
    return true;
  }
  
  // Check description patterns for transfers
  const description = transaction.description?.toLowerCase() || '';
  
  const transferPatterns = [
    /e[\-\s]*transfer/i,
    /e[\-\s]*tfr/i,
    /etfr/i,
    /send\s*e[\-\s]*tfr/i,
    /rcv\s*e[\-\s]*tfr/i,
    /receive\s*e[\-\s]*tfr/i,
    /interac\s*e[\-\s]*transfer/i,
    /email\s*money\s*transfer/i,
    /internal\s*transfer/i,
    /account\s*transfer/i,
    /transfer\s*to/i,
    /transfer\s*from/i,
    /mb[\-\s]*transfer/i
  ];
  
  return transferPatterns.some(pattern => pattern.test(description));
}

/**
 * Determines the type of transfer based on description
 */
export function getTransferType(transaction: Transaction): 'send' | 'receive' | 'internal' | 'unknown' {
  const description = transaction.description?.toLowerCase() || '';
  
  // Send patterns
  if (/send\s*e[\-\s]*tfr|send\s*money|debit\s*memo.*e[\-\s]*transfer/i.test(description)) {
    return 'send';
  }
  
  // Receive patterns
  if (/rcv\s*e[\-\s]*tfr|receive\s*e[\-\s]*tfr|receive\s*money|credit\s*memo.*e[\-\s]*transfer/i.test(description)) {
    return 'receive';
  }
  
  // Internal transfer patterns
  if (/internal\s*transfer|account\s*transfer|transfer\s*to\s*savings|transfer\s*from\s*chequing|mb[\-\s]*transfer/i.test(description)) {
    return 'internal';
  }
  
  return 'unknown';
}

/**
 * Checks if two transfers are potentially duplicates
 */
export function areTransfersDuplicate(transaction1: Transaction, transaction2: Transaction): { isDuplicate: boolean; confidence: number } {
  // Must both be transfers
  if (!isTransferTransaction(transaction1) || !isTransferTransaction(transaction2)) {
    return { isDuplicate: false, confidence: 0 };
  }
  
  // Check if they're the same transaction
  if (transaction1.id === transaction2.id) {
    return { isDuplicate: false, confidence: 0 };
  }
  
  let confidence = 0;
  
  // Exact date match (high weight)
  if (transaction1.date === transaction2.date) {
    confidence += 40;
  } else {
    // Check if dates are within 2 days (common for bank processing delays)
    const date1 = new Date(transaction1.date);
    const date2 = new Date(transaction2.date);
    const daysDiff = Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysDiff <= 2) {
      confidence += 20;
    } else {
      return { isDuplicate: false, confidence: 0 };
    }
  }
  
  // Exact amount match (high weight)
  if (normalizeAmount(transaction1.amount) === normalizeAmount(transaction2.amount)) {
    confidence += 35;
  } else {
    return { isDuplicate: false, confidence: 0 };
  }
  
  // Description similarity (moderate weight)
  const desc1 = normalizeString(transaction1.description);
  const desc2 = normalizeString(transaction2.description);
  
  if (desc1 === desc2) {
    confidence += 25;
  } else {
    // Check for similar transfer patterns
    const transferType1 = getTransferType(transaction1);
    const transferType2 = getTransferType(transaction2);
    
    if (transferType1 === transferType2 && transferType1 !== 'unknown') {
      confidence += 15;
    } else {
      // Different transfer types are less likely to be duplicates
      confidence -= 10;
    }
  }
  
  return { isDuplicate: confidence >= 70, confidence };
}

/**
 * Detects transfer duplicates in a transaction array
 */
export function detectTransferDuplicates(transactions: Transaction[]): TransferDuplicateResult {
  const transferTransactions = transactions.filter(isTransferTransaction);
  const duplicateGroups: TransferDuplicateGroup[] = [];
  const processedIds = new Set<string>();
  
  for (let i = 0; i < transferTransactions.length; i++) {
    const transaction = transferTransactions[i];
    
    if (processedIds.has(transaction.id)) {
      continue;
    }
    
    const duplicates: Transaction[] = [];
    
    // Check against all other transactions
    for (let j = i + 1; j < transferTransactions.length; j++) {
      const otherTransaction = transferTransactions[j];
      
      if (processedIds.has(otherTransaction.id)) {
        continue;
      }
      
      const duplicateCheck = areTransfersDuplicate(transaction, otherTransaction);
      
      if (duplicateCheck.isDuplicate) {
        duplicates.push(otherTransaction);
        processedIds.add(otherTransaction.id);
      }
    }
    
    if (duplicates.length > 0) {
      duplicateGroups.push({
        originalTransaction: transaction,
        duplicates,
        transferType: getTransferType(transaction),
        confidence: duplicates.length > 0 ? 90 : 0
      });
      processedIds.add(transaction.id);
    }
  }
  
  const totalDuplicateCount = duplicateGroups.reduce((sum, group) => sum + group.duplicates.length, 0);
  
  return {
    duplicateGroups,
    hasTransferDuplicates: duplicateGroups.length > 0,
    totalDuplicateCount
  };
}

/**
 * Finds if a new transfer transaction conflicts with existing ones
 */
export function findTransferConflicts(
  newTransaction: Transaction,
  existingTransactions: Transaction[]
): TransferDuplicateGroup | null {
  if (!isTransferTransaction(newTransaction)) {
    return null;
  }
  
  const existingTransfers = existingTransactions.filter(isTransferTransaction);
  const conflicts: Transaction[] = [];
  
  for (const existingTransaction of existingTransfers) {
    const duplicateCheck = areTransfersDuplicate(newTransaction, existingTransaction);
    
    if (duplicateCheck.isDuplicate) {
      conflicts.push(existingTransaction);
    }
  }
  
  if (conflicts.length === 0) {
    return null;
  }
  
  return {
    originalTransaction: newTransaction,
    duplicates: conflicts,
    transferType: getTransferType(newTransaction),
    confidence: 90
  };
}

/**
 * Generates a user-friendly description of the transfer conflict
 */
export function generateTransferConflictMessage(duplicateGroup: TransferDuplicateGroup): string {
  const { originalTransaction, duplicates, transferType } = duplicateGroup;
  
  const transferTypeText = transferType === 'send' ? 'sending' : 
                          transferType === 'receive' ? 'receiving' : 
                          transferType === 'internal' ? 'internal' : '';
  
  const amount = Math.abs(originalTransaction.amount);
  const date = new Date(originalTransaction.date).toLocaleDateString();
  
  if (duplicates.length === 1) {
    return `A similar ${transferTypeText} transfer of $${amount.toFixed(2)} on ${date} already exists. Do you want to overwrite the existing transfer?`;
  } else {
    return `${duplicates.length} similar ${transferTypeText} transfers of $${amount.toFixed(2)} around ${date} already exist. Do you want to overwrite them?`;
  }
} 