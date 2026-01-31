import { ReportTransaction, ReportSummary, CategoryBreakdown, MonthlyData } from './types';
import { Transaction } from './types';
import { TransferMatch, TransferMatchingResult } from './transferMatchingEngine';
import { TransferCategorization, TransferCategorizationEngine } from './transferCategorizationEngine';
import { ChartOfAccounts } from './chartOfAccounts';
import { formatCurrency } from './formatUtils';

// ============================================================================
// INTERFACES
// ============================================================================

export interface TransferAwareReportSummary extends ReportSummary {
  transfers: {
    totalTransferAmount: number;
    internalTransfers: number;
    externalTransfers: number;
    matchedPairs: number;
    unmatchedTransfers: number;
    transfersByType: Record<string, number>;
  };
  excludedFromPnL: {
    totalAmount: number;
    transactionCount: number;
    reason: string;
  };
}

export interface TransferAwareReportOptions {
  includeTransfersInPnL: boolean;
  treatTransfersAsExpenses: boolean;
  includeTransferFees: boolean;
  groupTransfersByAccount: boolean;
  province?: string;
}

// ============================================================================
// TRANSFER-AWARE REPORT GENERATOR
// ============================================================================

export class TransferAwareReportGenerator {
  private chartOfAccounts: ChartOfAccounts;
  private categorizationEngine: TransferCategorizationEngine;
  private options: TransferAwareReportOptions;

  constructor(options: Partial<TransferAwareReportOptions> = {}) {
    this.options = {
      includeTransfersInPnL: false, // Default: exclude transfers from P&L
      treatTransfersAsExpenses: false,
      includeTransferFees: true,
      groupTransfersByAccount: true,
      province: 'ON',
      ...options
    };
    
    this.chartOfAccounts = new ChartOfAccounts(this.options.province);
    this.categorizationEngine = new TransferCategorizationEngine(this.options.province);
  }

  // ============================================================================
  // MAIN REPORT GENERATION
  // ============================================================================

  /**
   * Generate P&L report with proper transfer handling
   */
  generatePnLReport(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): TransferAwareReportSummary {
    // Separate transfers from regular transactions
    const { transferTransactions, regularTransactions } = this.separateTransfers(transactions, transferResults);
    
    // Generate base P&L from non-transfer transactions
    const basePnL = this.generateBasePnL(regularTransactions);
    
    // Add transfer fees if enabled
    if (this.options.includeTransferFees) {
      const transferFees = this.extractTransferFees(transferTransactions);
      basePnL.expenses.push(...transferFees);
    }
    
    // Optionally include transfers in P&L
    if (this.options.includeTransfersInPnL) {
      const transferItems = this.categorizeTransfersForPnL(transferTransactions);
      if (this.options.treatTransfersAsExpenses) {
        basePnL.expenses.push(...transferItems);
      } else {
        basePnL.income.push(...transferItems.filter(item => item.amount > 0));
        basePnL.expenses.push(...transferItems.filter(item => item.amount < 0));
      }
    }
    
    // Calculate totals
    const totalIncome = basePnL.income.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = basePnL.expenses.reduce((sum, item) => sum + Math.abs(item.amount), 0);
    const netIncome = totalIncome - totalExpenses;
    
    // Generate transfer statistics
    const transferStats = this.generateTransferStats(transferTransactions, transferResults);
    
    // Calculate excluded amounts
    const excludedFromPnL = {
      totalAmount: transferTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0),
      transactionCount: transferTransactions.length,
      reason: 'Intercompany and inter-account transfers excluded to prevent P&L inflation'
    };
    
    return {
      totalIncome,
      totalExpenses,
      netIncome,
      income: basePnL.income,
      expenses: basePnL.expenses,
      transfers: transferStats,
      excludedFromPnL
    };
  }

  /**
   * Generate Balance Sheet report with proper transfer handling
   */
  generateBalanceSheetReport(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): {
    assets: CategoryBreakdown[];
    liabilities: CategoryBreakdown[];
    equity: CategoryBreakdown[];
    totalAssets: number;
    totalLiabilities: number;
    totalEquity: number;
    balanceCheck: number;
    transferImpact: {
      assetsImpact: number;
      liabilitiesImpact: number;
      equityImpact: number;
    };
  } {
    // For Balance Sheet, we need to include ALL transactions including transfers
    // since they represent actual movements of assets and liabilities
    
    const assets: CategoryBreakdown[] = [];
    const liabilities: CategoryBreakdown[] = [];
    const equity: CategoryBreakdown[] = [];
    
    // Group transactions by account type
    const accountGroups = this.groupTransactionsByAccountType(transactions);
    
    // Process each account type
    Object.entries(accountGroups).forEach(([accountCode, accountTransactions]) => {
      const account = this.chartOfAccounts.getAccount(accountCode);
      if (!account) return;
      
      const amount = accountTransactions.reduce((sum, tx) => sum + tx.amount, 0);
      
      const breakdown: CategoryBreakdown = {
        category: account.name,
        amount,
        percentage: 0, // Will be calculated later
        transactions: accountTransactions.length,
        accountCode
      };
      
      switch (account.type) {
        case 'Asset':
          assets.push(breakdown);
          break;
        case 'Liability':
          liabilities.push(breakdown);
          break;
        case 'Equity':
          equity.push(breakdown);
          break;
      }
    });
    
    // Calculate totals
    const totalAssets = assets.reduce((sum, item) => sum + item.amount, 0);
    const totalLiabilities = liabilities.reduce((sum, item) => sum + Math.abs(item.amount), 0);
    const totalEquity = equity.reduce((sum, item) => sum + item.amount, 0);
    
    // Calculate percentages
    assets.forEach(item => {
      item.percentage = totalAssets > 0 ? (item.amount / totalAssets) * 100 : 0;
    });
    liabilities.forEach(item => {
      item.percentage = totalLiabilities > 0 ? (Math.abs(item.amount) / totalLiabilities) * 100 : 0;
    });
    equity.forEach(item => {
      item.percentage = totalEquity > 0 ? (item.amount / totalEquity) * 100 : 0;
    });
    
    // Calculate transfer impact
    const transferImpact = this.calculateTransferImpactOnBalanceSheet(transactions, transferResults);
    
    return {
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity,
      balanceCheck: totalAssets - totalLiabilities - totalEquity,
      transferImpact
    };
  }

  /**
   * Generate monthly data with transfer awareness
   */
  generateMonthlyData(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): MonthlyData[] {
    // Group transactions by month
    const monthlyGroups = this.groupTransactionsByMonth(transactions);
    const { transferTransactions, regularTransactions } = this.separateTransfers(transactions, transferResults);
    
    const months = Object.keys(monthlyGroups).sort();
    const result: MonthlyData[] = [];
    
    for (const month of months) {
      // Generate data for each month
      const monthTransactions = monthlyGroups[month];
      const monthParts = month.split('-');
      const year = parseInt(monthParts[0], 10);
      const monthNum = parseInt(monthParts[1], 10);
      
      // Create date objects for month boundaries
      const monthStart = new Date(year, monthNum - 1, 1).toISOString().split('T')[0];
      const monthEnd = new Date(year, monthNum, 0).toISOString().split('T')[0];
      
      // Calculate income and expenses for the month
      const monthIncome = monthTransactions
        .filter(tx => tx.amount > 0)
        .filter(tx => !this.isTransferByPattern(tx))
        .reduce((sum, tx) => sum + tx.amount, 0);
      
      const monthExpenses = monthTransactions
        .filter(tx => tx.amount < 0)
        .filter(tx => !this.isTransferByPattern(tx))
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
      
      // Calculate transfer fees if enabled
      let transferFees = 0;
      if (this.options.includeTransferFees) {
        // Use date string comparison since tx.date is already a string
        transferFees = transferTransactions
          .filter(tx => {
            // Ensure we're comparing strings with strings
            const txDate = tx.date; // This is already a string like YYYY-MM-DD
            return txDate >= monthStart && txDate <= monthEnd;
          })
          .filter(tx => this.isTransferFee(tx))
          .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
      }
      
      // Group by categories for detailed month view
      const categoryGroups = this.groupTransactionsByCategory(
        monthTransactions.filter(tx => !this.isTransferByPattern(tx))
      );
      
      const categories: Record<string, number> = {};
      Object.entries(categoryGroups).forEach(([category, txs]) => {
        categories[category] = txs.reduce((sum, tx) => sum + tx.amount, 0);
      });
      
      result.push({
        month,
        income: monthIncome,
        expenses: monthExpenses + transferFees,
        netIncome: monthIncome - monthExpenses - transferFees,
        categories
      });
    }
    
    return result;
  }

  /**
   * Generate monthly breakdown of transfer data
   */
  generateMonthlyBreakdown(
    transactions: ReportTransaction[],
    period: string
  ): {
    labels: string[];
    transferValues: number[];
    transferCounts: number[];
  } {
    // Get transfers only
    const transferTxs = transactions.filter(tx => this.isTransferByPattern(tx));
    
    // Parse period
    const [year, month] = period.split('-').map(p => parseInt(p, 10));
    const startDate = new Date(year, month - 1, 1); // Month is 0-indexed in JS Date
    const endDate = new Date(year, month, 0); // Last day of month
    
    // Convert to YYYY-MM-DD string format for comparison
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];
    
    // Filter by date range
    const periodTransfers = transferTxs.filter(tx => {
      // Ensure we compare strings to strings
      return tx.date >= startDateStr && tx.date <= endDateStr;
    });
    
    // Generate daily breakdown
    const daysInMonth = endDate.getDate();
    const labels: string[] = [];
    const transferValues: number[] = Array(daysInMonth).fill(0);
    const transferCounts: number[] = Array(daysInMonth).fill(0);
    
    // Fill labels
    for (let i = 1; i <= daysInMonth; i++) {
      labels.push(i.toString());
    }
    
    // Aggregate transfers by day
    periodTransfers.forEach(tx => {
      const day = parseInt(tx.date.split('-')[2], 10);
      if (day >= 1 && day <= daysInMonth) {
        transferValues[day - 1] += Math.abs(tx.amount);
        transferCounts[day - 1]++;
      }
    });
    
    return { labels, transferValues, transferCounts };
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private separateTransfers(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): {
    transferTransactions: ReportTransaction[];
    regularTransactions: ReportTransaction[];
  } {
    const transferTransactionIds = new Set<string>();
    
    // Add matched transfer transaction IDs
    if (transferResults) {
      transferResults.matches.forEach(match => {
        transferTransactionIds.add(match.sourceTransaction.id);
        transferTransactionIds.add(match.destinationTransaction.id);
      });
      
      transferResults.potentialMatches.forEach(match => {
        transferTransactionIds.add(match.sourceTransaction.id);
        transferTransactionIds.add(match.destinationTransaction.id);
      });
      
      transferResults.unmatchedTransfers.forEach(tx => {
        transferTransactionIds.add(tx.id);
      });
    }
    
    // Also identify transfers by account code and patterns
    const transferTransactions: ReportTransaction[] = [];
    const regularTransactions: ReportTransaction[] = [];
    
    transactions.forEach(tx => {
      const isTransfer = transferTransactionIds.has(tx.id) || 
                        this.isTransferByPattern(tx) ||
                        tx.accountCode === '877';
      
      if (isTransfer) {
        transferTransactions.push(tx);
      } else {
        regularTransactions.push(tx);
      }
    });
    
    return { transferTransactions, regularTransactions };
  }

  private isTransferByPattern(transaction: ReportTransaction): boolean {
    const description = transaction.description.toLowerCase();
    const transferPatterns = [
      /e[\-\s]*transfer|e[\-\s]*tfr|etfr/i,
      /wire.*transfer|wire.*payment/i,
      /internal.*transfer|account.*transfer/i,
      /transfer.*to|transfer.*from/i,
      /mb.*transfer|online.*transfer/i,
      /interac.*transfer/i
    ];
    
    return transferPatterns.some(pattern => pattern.test(description));
  }

  private isTransferFee(transaction: ReportTransaction): boolean {
    const description = transaction.description.toLowerCase();
    const feePatterns = [
      /e[\-\s]*transfer.*fee/i,
      /wire.*transfer.*fee/i,
      /interac.*fee/i,
      /transfer.*charge/i,
      /online.*transfer.*fee/i
    ];
    
    return feePatterns.some(pattern => pattern.test(description));
  }

  private generateBasePnL(transactions: ReportTransaction[]): {
    income: CategoryBreakdown[];
    expenses: CategoryBreakdown[];
  } {
    const income: CategoryBreakdown[] = [];
    const expenses: CategoryBreakdown[] = [];
    
    // Group transactions by category
    const categoryGroups = this.groupTransactionsByCategory(transactions);
    
    Object.entries(categoryGroups).forEach(([category, categoryTransactions]) => {
      const totalAmount = categoryTransactions.reduce((sum, tx) => sum + tx.amount, 0);
      
      const breakdown: CategoryBreakdown = {
        category,
        amount: Math.abs(totalAmount),
        percentage: 0, // Will be calculated later
        transactions: categoryTransactions.length,
        accountCode: categoryTransactions[0]?.accountCode
      };
      
      if (totalAmount > 0) {
        income.push(breakdown);
      } else {
        expenses.push(breakdown);
      }
    });
    
    return { income, expenses };
  }

  private extractTransferFees(transferTransactions: ReportTransaction[]): CategoryBreakdown[] {
    const fees = transferTransactions.filter(tx => this.isTransferFee(tx));
    
    if (fees.length === 0) return [];
    
    const totalFees = fees.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    
    return [{
      category: 'Transfer Fees',
      amount: totalFees,
      percentage: 0,
      transactions: fees.length,
      accountCode: '404'
    }];
  }

  private categorizeTransfersForPnL(transferTransactions: ReportTransaction[]): CategoryBreakdown[] {
    const transferGroups = this.groupTransactionsByCategory(transferTransactions);
    
    return Object.entries(transferGroups).map(([category, categoryTransactions]) => {
      const totalAmount = categoryTransactions.reduce((sum, tx) => sum + tx.amount, 0);
      
      return {
        category: `Transfer: ${category}`,
        amount: totalAmount,
        percentage: 0,
        transactions: categoryTransactions.length,
        accountCode: categoryTransactions[0]?.accountCode
      };
    });
  }

  private generateTransferStats(
    transferTransactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): TransferAwareReportSummary['transfers'] {
    const totalTransferAmount = transferTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    
    const internalTransfers = transferTransactions.filter(tx => 
      this.isInternalTransfer(tx)
    ).length;
    
    const externalTransfers = transferTransactions.length - internalTransfers;
    
    const transfersByType: Record<string, number> = {};
    transferTransactions.forEach(tx => {
      const type = this.getTransferType(tx);
      transfersByType[type] = (transfersByType[type] || 0) + 1;
    });
    
    return {
      totalTransferAmount,
      internalTransfers,
      externalTransfers,
      matchedPairs: transferResults?.matches.length || 0,
      unmatchedTransfers: transferResults?.unmatchedTransfers.length || 0,
      transfersByType
    };
  }

  private isInternalTransfer(transaction: ReportTransaction): boolean {
    const description = transaction.description.toLowerCase();
    const internalPatterns = [
      /internal.*transfer/i,
      /account.*transfer/i,
      /transfer.*to.*savings/i,
      /transfer.*from.*checking/i,
      /mb.*transfer/i,
      /online.*transfer/i
    ];
    
    return internalPatterns.some(pattern => pattern.test(description));
  }

  private getTransferType(transaction: ReportTransaction): string {
    const description = transaction.description.toLowerCase();
    
    if (this.isTransferFee(transaction)) return 'Fee';
    if (/e[\-\s]*transfer/i.test(description)) return 'E-Transfer';
    if (/wire.*transfer/i.test(description)) return 'Wire Transfer';
    if (/credit.*card/i.test(description)) return 'Credit Card Payment';
    if (this.isInternalTransfer(transaction)) return 'Internal Transfer';
    
    return 'Other Transfer';
  }

  private groupTransactionsByAccountType(transactions: ReportTransaction[]): Record<string, ReportTransaction[]> {
    const groups: Record<string, ReportTransaction[]> = {};
    
    transactions.forEach(tx => {
      const accountCode = tx.accountCode || '101';
      if (!groups[accountCode]) {
        groups[accountCode] = [];
      }
      groups[accountCode].push(tx);
    });
    
    return groups;
  }

  private groupTransactionsByCategory(transactions: ReportTransaction[]): Record<string, ReportTransaction[]> {
    const groups: Record<string, ReportTransaction[]> = {};
    
    transactions.forEach(tx => {
      const category = tx.category || 'Uncategorized';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(tx);
    });
    
    return groups;
  }

  private groupTransactionsByMonth(transactions: ReportTransaction[]): Record<string, ReportTransaction[]> {
    const groups: Record<string, ReportTransaction[]> = {};
    
    transactions.forEach(tx => {
      // Extract year and month from the date string (YYYY-MM-DD)
      const dateParts = tx.date.split('-');
      const month = `${dateParts[0]}-${dateParts[1]}`; // YYYY-MM format
      
      if (!groups[month]) {
        groups[month] = [];
      }
      groups[month].push(tx);
    });
    
    return groups;
  }

  private calculateTransferImpactOnBalanceSheet(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): { assetsImpact: number; liabilitiesImpact: number; equityImpact: number } {
    // Identify transfers
    const transferTxs = transactions.filter(tx => this.isTransferByPattern(tx));
    
    // Separate by account type
    let assetsImpact = 0;
    let liabilitiesImpact = 0;
    let equityImpact = 0;
    
    transferTxs.forEach(tx => {
      const accountCode = tx.accountCode || '';
      const account = this.chartOfAccounts.getAccount(accountCode);
      
      if (!account) return;
      
      switch (account.type) {
        case 'Asset':
          assetsImpact += tx.amount;
          break;
        case 'Liability':
          liabilitiesImpact += tx.amount;
          break;
        case 'Equity':
          equityImpact += tx.amount;
          break;
      }
    });
    
    return { assetsImpact, liabilitiesImpact, equityImpact };
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Get transfer summary for dashboard
   */
  getTransferSummary(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): {
    totalTransfers: number;
    transferAmount: number;
    matchedPairs: number;
    unmatchedTransfers: number;
    transferAccuracy: number;
  } {
    const { transferTransactions } = this.separateTransfers(transactions, transferResults);
    
    const totalTransfers = transferTransactions.length;
    const transferAmount = transferTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    const matchedPairs = transferResults?.matches.length || 0;
    const unmatchedTransfers = transferResults?.unmatchedTransfers.length || 0;
    const transferAccuracy = totalTransfers > 0 ? (matchedPairs * 2) / totalTransfers : 0;
    
    return {
      totalTransfers,
      transferAmount,
      matchedPairs,
      unmatchedTransfers,
      transferAccuracy
    };
  }

  /**
   * Generate transfer audit report
   */
  generateTransferAuditReport(
    transactions: ReportTransaction[],
    transferResults?: TransferMatchingResult
  ): {
    auditResults: {
      category: string;
      status: 'passed' | 'warning' | 'failed';
      message: string;
      impact: number;
    }[];
    overallScore: number;
  } {
    const auditResults: any[] = [];
    const { transferTransactions } = this.separateTransfers(transactions, transferResults);
    
    // Check transfer matching accuracy
    const matchingAccuracy = transferResults ? 
      (transferResults.matches.length * 2) / (transferTransactions.length || 1) : 0;
    
    auditResults.push({
      category: 'Transfer Matching',
      status: matchingAccuracy > 0.8 ? 'passed' : matchingAccuracy > 0.5 ? 'warning' : 'failed',
      message: `${(matchingAccuracy * 100).toFixed(1)}% of transfers matched`,
      impact: (1 - matchingAccuracy) * 100
    });
    
    // Check for duplicate transfers
    const duplicateTransfers = this.findDuplicateTransfers(transferTransactions);
    auditResults.push({
      category: 'Duplicate Transfers',
      status: duplicateTransfers.length === 0 ? 'passed' : 'warning',
      message: `${duplicateTransfers.length} potential duplicate transfers found`,
      impact: duplicateTransfers.length * 10
    });
    
    // Check Balance Sheet impact
    const balanceImpact = this.calculateTransferImpactOnBalanceSheet(transactions, transferResults);
    const totalImpact = Math.abs(balanceImpact.assetsImpact) + 
                       Math.abs(balanceImpact.liabilitiesImpact) + 
                       Math.abs(balanceImpact.equityImpact);
    
    auditResults.push({
      category: 'Balance Sheet Impact',
      status: totalImpact < 1000 ? 'passed' : totalImpact < 5000 ? 'warning' : 'failed',
      message: `${formatCurrency(totalImpact)} total balance sheet impact from transfers`,
      impact: totalImpact / 100
    });
    
    // Calculate overall score
    const overallScore = auditResults.reduce((sum, result) => {
      const score = result.status === 'passed' ? 100 : 
                   result.status === 'warning' ? 60 : 20;
      return sum + score;
    }, 0) / auditResults.length;
    
    return { auditResults, overallScore };
  }

  private findDuplicateTransfers(transactions: ReportTransaction[]): ReportTransaction[] {
    const duplicates: ReportTransaction[] = [];
    const seen = new Map<string, ReportTransaction>();
    
    transactions.forEach(tx => {
      // Create a unique key using transaction properties as strings
      const key = `${tx.amount}_${tx.date}_${tx.description.substring(0, 20)}`;
      if (seen.has(key)) {
        duplicates.push(tx);
      } else {
        seen.set(key, tx);
      }
    });
    
    return duplicates;
  }

  /**
   * Update options for the report generator
   */
  updateOptions(options: Partial<TransferAwareReportOptions>): void {
    this.options = { ...this.options, ...options };
  }

  /**
   * Get current options
   */
  getOptions(): TransferAwareReportOptions {
    return { ...this.options };
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a transfer-aware report generator
 */
export function createTransferAwareReportGenerator(
  options: Partial<TransferAwareReportOptions> = {}
): TransferAwareReportGenerator {
  return new TransferAwareReportGenerator(options);
}

/**
 * Quick utility to generate a P&L report with transfer exclusion
 */
export function generateCleanPnLReport(
  transactions: ReportTransaction[],
  transferResults?: TransferMatchingResult
): TransferAwareReportSummary {
  const generator = new TransferAwareReportGenerator({
    includeTransfersInPnL: false,
    includeTransferFees: true
  });
  
  return generator.generatePnLReport(transactions, transferResults);
}

/**
 * Utility to check if transactions contain transfers
 */
export function hasTransfers(transactions: ReportTransaction[]): boolean {
  return transactions.some(tx => 
    tx.accountCode === '877' ||
    /transfer|tfr|etfr/i.test(tx.description) ||
    /wire.*transfer/i.test(tx.description)
  );
}

export default TransferAwareReportGenerator; 