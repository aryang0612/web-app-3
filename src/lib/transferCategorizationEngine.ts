import { Transaction } from './types';
import { TransferMatch, InternalAccount } from './transferMatchingEngine';
import { ChartOfAccounts } from './chartOfAccounts';

// ============================================================================
// INTERFACES AND TYPES
// ============================================================================

export interface TransferCategorization {
  sourceAccountCode: string;
  destinationAccountCode: string;
  sourceCategory: string;
  destinationCategory: string;
  transferType: 'internal' | 'external' | 'fee';
  balanceSheetImpact: 'neutral' | 'increase' | 'decrease';
  description: string;
}

export interface TransferCategorizationRule {
  id: string;
  name: string;
  sourceAccountPattern: string;
  destinationAccountPattern: string;
  transferType: string;
  sourceMapping: AccountMapping;
  destinationMapping: AccountMapping;
  priority: number;
  isActive: boolean;
}

export interface AccountMapping {
  accountCode: string;
  accountName: string;
  categoryTemplate: string; // e.g., "Transfer to {destination}", "Payment from {source}"
}

// ============================================================================
// TRANSFER CATEGORIZATION ENGINE
// ============================================================================

export class TransferCategorizationEngine {
  private chartOfAccounts: ChartOfAccounts;
  private categorizationRules: TransferCategorizationRule[] = [];
  private province: string;

  constructor(province: string = 'ON') {
    this.province = province;
    this.chartOfAccounts = new ChartOfAccounts(province);
    this.loadDefaultRules();
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  private loadDefaultRules(): void {
    this.categorizationRules = [
      // Bank Account Transfers
      {
        id: 'bank_checking_to_savings',
        name: 'Checking to Savings Transfer',
        sourceAccountPattern: 'checking',
        destinationAccountPattern: 'savings',
        transferType: 'internal',
        sourceMapping: {
          accountCode: '101', // Bank Account - Checking
          accountName: 'Bank Account - Checking',
          categoryTemplate: 'Transfer to Savings'
        },
        destinationMapping: {
          accountCode: '102', // Bank Account - Savings
          accountName: 'Bank Account - Savings',
          categoryTemplate: 'Transfer from Checking'
        },
        priority: 100,
        isActive: true
      },
      
      // Credit Card Payments
      {
        id: 'bank_to_credit_card',
        name: 'Bank to Credit Card Payment',
        sourceAccountPattern: 'checking|savings',
        destinationAccountPattern: 'credit_card',
        transferType: 'internal',
        sourceMapping: {
          accountCode: '101', // Bank Account
          accountName: 'Bank Account',
          categoryTemplate: 'Credit Card Payment'
        },
        destinationMapping: {
          accountCode: '800', // Accounts Payable (Credit Card)
          accountName: 'Credit Card Payable',
          categoryTemplate: 'Payment Received'
        },
        priority: 95,
        isActive: true
      },
      
      // Investment Transfers
      {
        id: 'bank_to_investment',
        name: 'Bank to Investment Transfer',
        sourceAccountPattern: 'checking|savings',
        destinationAccountPattern: 'investment',
        transferType: 'internal',
        sourceMapping: {
          accountCode: '101', // Bank Account
          accountName: 'Bank Account',
          categoryTemplate: 'Investment Transfer'
        },
        destinationMapping: {
          accountCode: '130', // Investments
          accountName: 'Investments',
          categoryTemplate: 'Investment Deposit'
        },
        priority: 90,
        isActive: true
      },
      
      // E-Transfer Payments
      {
        id: 'e_transfer_payment',
        name: 'E-Transfer Payment',
        sourceAccountPattern: '.*',
        destinationAccountPattern: 'external',
        transferType: 'external',
        sourceMapping: {
          accountCode: '101', // Bank Account
          accountName: 'Bank Account',
          categoryTemplate: 'E-Transfer Sent'
        },
        destinationMapping: {
          accountCode: '', // Uncategorized fallback
          accountName: 'Other Expenses',
          categoryTemplate: 'E-Transfer Received'
        },
        priority: 80,
        isActive: true
      },
      
      // Wire Transfers
      {
        id: 'wire_transfer',
        name: 'Wire Transfer',
        sourceAccountPattern: '.*',
        destinationAccountPattern: 'external',
        transferType: 'external',
        sourceMapping: {
          accountCode: '101', // Bank Account
          accountName: 'Bank Account',
          categoryTemplate: 'Wire Transfer Sent'
        },
        destinationMapping: {
          accountCode: '', // Uncategorized fallback
          accountName: 'Other Expenses',
          categoryTemplate: 'Wire Transfer Received'
        },
        priority: 75,
        isActive: true
      }
    ];
  }

  // ============================================================================
  // MAIN CATEGORIZATION LOGIC
  // ============================================================================

  /**
   * Categorize a transfer match with proper from/to account handling
   */
  categorizeTransfer(
    match: TransferMatch,
    sourceAccount?: InternalAccount,
    destinationAccount?: InternalAccount
  ): TransferCategorization {
    // Find the best matching rule
    const rule = this.findBestRule(match, sourceAccount, destinationAccount);
    
    if (rule) {
      return this.applyRule(match, rule, sourceAccount, destinationAccount);
    }

    // Fallback to generic transfer categorization
    return this.getGenericCategorization(match, sourceAccount, destinationAccount);
  }

  /**
   * Categorize a single transaction as a transfer
   */
  categorizeTransferTransaction(
    transaction: Transaction,
    counterpartyAccount?: InternalAccount,
    isOutgoing: boolean = false
  ): {
    accountCode: string;
    category: string;
    description: string;
  } {
    const transferType = this.detectTransferType(transaction);
    
    if (isOutgoing) {
      return this.categorizeOutgoingTransfer(transaction, counterpartyAccount, transferType);
    } else {
      return this.categorizeIncomingTransfer(transaction, counterpartyAccount, transferType);
    }
  }

  // ============================================================================
  // RULE MATCHING
  // ============================================================================

  private findBestRule(
    match: TransferMatch,
    sourceAccount?: InternalAccount,
    destinationAccount?: InternalAccount
  ): TransferCategorizationRule | null {
    const sourceType = sourceAccount?.accountType || 'unknown';
    const destinationType = destinationAccount?.accountType || 'external';

    // Sort rules by priority (highest first)
    const sortedRules = [...this.categorizationRules]
      .filter(rule => rule.isActive)
      .sort((a, b) => b.priority - a.priority);

    for (const rule of sortedRules) {
      if (this.ruleMatches(rule, sourceType, destinationType, match)) {
        return rule;
      }
    }

    return null;
  }

  private ruleMatches(
    rule: TransferCategorizationRule,
    sourceType: string,
    destinationType: string,
    match: TransferMatch
  ): boolean {
    // Check source account pattern
    const sourcePattern = new RegExp(rule.sourceAccountPattern, 'i');
    if (!sourcePattern.test(sourceType)) {
      return false;
    }

    // Check destination account pattern
    const destinationPattern = new RegExp(rule.destinationAccountPattern, 'i');
    if (!destinationPattern.test(destinationType)) {
      return false;
    }

    // Check transfer type
    if (rule.transferType !== 'any' && rule.transferType !== match.transferType) {
      return false;
    }

    return true;
  }

  private applyRule(
    match: TransferMatch,
    rule: TransferCategorizationRule,
    sourceAccount?: InternalAccount,
    destinationAccount?: InternalAccount
  ): TransferCategorization {
    const sourceCategory = this.formatCategoryTemplate(
      rule.sourceMapping.categoryTemplate,
      sourceAccount?.accountName || 'Unknown',
      destinationAccount?.accountName || 'External'
    );

    const destinationCategory = this.formatCategoryTemplate(
      rule.destinationMapping.categoryTemplate,
      sourceAccount?.accountName || 'Unknown',
      destinationAccount?.accountName || 'External'
    );

    return {
      sourceAccountCode: rule.sourceMapping.accountCode,
      destinationAccountCode: rule.destinationMapping.accountCode,
      sourceCategory,
      destinationCategory,
      transferType: this.determineTransferType(sourceAccount, destinationAccount),
      balanceSheetImpact: this.calculateBalanceSheetImpact(
        rule.sourceMapping.accountCode,
        rule.destinationMapping.accountCode,
        match.transferAmount
      ),
      description: `${sourceCategory} → ${destinationCategory}`
    };
  }

  private formatCategoryTemplate(
    template: string,
    sourceName: string,
    destinationName: string
  ): string {
    return template
      .replace('{source}', sourceName)
      .replace('{destination}', destinationName)
      .replace('{sourceAccount}', sourceName)
      .replace('{destinationAccount}', destinationName);
  }

  // ============================================================================
  // TRANSFER TYPE DETECTION
  // ============================================================================

  private detectTransferType(transaction: Transaction): 'internal' | 'external' | 'fee' {
    const description = transaction.description.toLowerCase();

    // Check for fees
    if (this.isTransferFee(description)) {
      return 'fee';
    }

    // Check for internal patterns
    if (this.isInternalTransfer(description)) {
      return 'internal';
    }

    // Default to external
    return 'external';
  }

  private isTransferFee(description: string): boolean {
    const feePatterns = [
      /e[\-\s]*transfer.*fee/i,
      /wire.*transfer.*fee/i,
      /interac.*fee/i,
      /transfer.*charge/i,
      /online.*transfer.*fee/i
    ];

    return feePatterns.some(pattern => pattern.test(description));
  }

  private isInternalTransfer(description: string): boolean {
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

  private determineTransferType(
    sourceAccount?: InternalAccount,
    destinationAccount?: InternalAccount
  ): 'internal' | 'external' | 'fee' {
    if (!sourceAccount && !destinationAccount) {
      return 'external';
    }

    if (sourceAccount && destinationAccount) {
      return 'internal';
    }

    return 'external';
  }

  // ============================================================================
  // CATEGORIZATION HELPERS
  // ============================================================================

  private categorizeOutgoingTransfer(
    transaction: Transaction,
    counterpartyAccount?: InternalAccount,
    transferType: 'internal' | 'external' | 'fee' = 'external'
  ): { accountCode: string; category: string; description: string } {
    if (transferType === 'fee') {
      return {
        accountCode: '404', // Bank Fees
        category: 'Transfer Fee',
        description: 'Bank transfer fee'
      };
    }

    if (transferType === 'internal' && counterpartyAccount) {
      const destinationAccount = this.getChartAccountForInternalAccount(counterpartyAccount);
      return {
        accountCode: '101', // Bank Account (source)
        category: `Transfer to ${counterpartyAccount.accountName}`,
        description: `Internal transfer to ${counterpartyAccount.accountName}`
      };
    }

    // External transfer
    const description = transaction.description.toLowerCase();
    
    if (this.isETransfer(description)) {
      return {
        accountCode: '101', // Bank Account
        category: 'E-Transfer Sent',
        description: 'E-transfer payment sent'
      };
    }

    if (this.isWireTransfer(description)) {
      return {
        accountCode: '101', // Bank Account
        category: 'Wire Transfer Sent',
        description: 'Wire transfer payment sent'
      };
    }

    // Default external transfer
    return {
      accountCode: '101', // Bank Account
      category: 'Transfer Sent',
      description: 'External transfer sent'
    };
  }

  private categorizeIncomingTransfer(
    transaction: Transaction,
    counterpartyAccount?: InternalAccount,
    transferType: 'internal' | 'external' | 'fee' = 'external'
  ): { accountCode: string; category: string; description: string } {
    if (transferType === 'internal' && counterpartyAccount) {
      const sourceAccount = this.getChartAccountForInternalAccount(counterpartyAccount);
      return {
        accountCode: '101', // Bank Account (destination)
        category: `Transfer from ${counterpartyAccount.accountName}`,
        description: `Internal transfer from ${counterpartyAccount.accountName}`
      };
    }

    // External transfer
    const description = transaction.description.toLowerCase();
    
    if (this.isETransfer(description)) {
      return {
        accountCode: '101', // Bank Account
        category: 'E-Transfer Received',
        description: 'E-transfer payment received'
      };
    }

    if (this.isWireTransfer(description)) {
      return {
        accountCode: '101', // Bank Account
        category: 'Wire Transfer Received',
        description: 'Wire transfer payment received'
      };
    }

    // Default incoming transfer
    return {
      accountCode: '101', // Bank Account
      category: 'Transfer Received',
      description: 'External transfer received'
    };
  }

  private getChartAccountForInternalAccount(account: InternalAccount): string {
    if (account.chartAccountCode) {
      return account.chartAccountCode;
    }

    // Default mapping based on account type
    switch (account.accountType) {
      case 'checking':
        return '101'; // Bank Account - Checking
      case 'savings':
        return '102'; // Bank Account - Savings
      case 'credit_card':
        return '800'; // Accounts Payable
      case 'investment':
        return '130'; // Investments
      default:
        return '101'; // Default to Bank Account
    }
  }

  private isETransfer(description: string): boolean {
    return /e[\-\s]*transfer|e[\-\s]*tfr|etfr|interac.*e[\-\s]*transfer/i.test(description);
  }

  private isWireTransfer(description: string): boolean {
    return /wire.*transfer|wire.*payment|domestic.*wire|international.*wire/i.test(description);
  }

  // ============================================================================
  // BALANCE SHEET IMPACT
  // ============================================================================

  private calculateBalanceSheetImpact(
    sourceAccountCode: string,
    destinationAccountCode: string,
    amount: number
  ): 'neutral' | 'increase' | 'decrease' {
    const sourceAccount = this.chartOfAccounts.getAccount(sourceAccountCode);
    const destinationAccount = this.chartOfAccounts.getAccount(destinationAccountCode);

    if (!sourceAccount || !destinationAccount) {
      return 'neutral';
    }

    // If both accounts are assets, it's typically neutral (asset to asset)
    if (sourceAccount.type === 'Asset' && destinationAccount.type === 'Asset') {
      return 'neutral';
    }

    // If moving from asset to liability (e.g., paying credit card), it's a decrease
    if (sourceAccount.type === 'Asset' && destinationAccount.type === 'Liability') {
      return 'decrease';
    }

    // If moving from liability to asset (e.g., borrowing), it's an increase
    if (sourceAccount.type === 'Liability' && destinationAccount.type === 'Asset') {
      return 'increase';
    }

    return 'neutral';
  }

  // ============================================================================
  // GENERIC CATEGORIZATION
  // ============================================================================

  private getGenericCategorization(
    match: TransferMatch,
    sourceAccount?: InternalAccount,
    destinationAccount?: InternalAccount
  ): TransferCategorization {
    const sourceAccountCode = sourceAccount ? 
      this.getChartAccountForInternalAccount(sourceAccount) : '101';
    const destinationAccountCode = destinationAccount ? 
      this.getChartAccountForInternalAccount(destinationAccount) : '101';

    const sourceCategory = sourceAccount ? 
      `Transfer to ${destinationAccount?.accountName || 'External'}` : 
      'Transfer Sent';
    const destinationCategory = destinationAccount ? 
      `Transfer from ${sourceAccount?.accountName || 'External'}` : 
      'Transfer Received';

    return {
      sourceAccountCode,
      destinationAccountCode,
      sourceCategory,
      destinationCategory,
      transferType: this.determineTransferType(sourceAccount, destinationAccount),
      balanceSheetImpact: this.calculateBalanceSheetImpact(
        sourceAccountCode,
        destinationAccountCode,
        match.transferAmount
      ),
      description: `${sourceCategory} → ${destinationCategory}`
    };
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Get suggested account codes for a transaction based on its characteristics
   */
  getSuggestedAccountCodes(transaction: Transaction): string[] {
    const description = transaction.description.toLowerCase();
    const suggestions: string[] = [];

    // Bank account suggestions
    if (this.isTransferFee(description)) {
      suggestions.push('404'); // Bank Fees
    }

    if (this.isInternalTransfer(description)) {
      suggestions.push('101', '102'); // Bank accounts
    }

    if (this.isETransfer(description)) {
      suggestions.push('101'); // Bank Account
    }

    if (this.isWireTransfer(description)) {
      suggestions.push('101'); // Bank Account
    }

    // Credit card related
    if (description.includes('credit card') || description.includes('visa') || description.includes('mastercard')) {
      suggestions.push('800'); // Accounts Payable
    }

    // Investment related
    if (description.includes('investment') || description.includes('tfsa') || description.includes('rrsp')) {
      suggestions.push('130'); // Investments
    }

    // Default suggestions
    if (suggestions.length === 0) {
      suggestions.push('101'); // Bank Account
    }

    return suggestions;
  }

  /**
   * Validate transfer categorization
   */
  validateCategorization(categorization: TransferCategorization): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if account codes exist
    if (!this.chartOfAccounts.getAccount(categorization.sourceAccountCode)) {
      errors.push(`Source account code ${categorization.sourceAccountCode} not found`);
    }

    if (!this.chartOfAccounts.getAccount(categorization.destinationAccountCode)) {
      errors.push(`Destination account code ${categorization.destinationAccountCode} not found`);
    }

    // Check for logical consistency
    if (categorization.sourceAccountCode === categorization.destinationAccountCode) {
      warnings.push('Source and destination accounts are the same');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Export categorization rules to JSON
   */
  exportRules(): TransferCategorizationRule[] {
    return this.categorizationRules.map(rule => ({ ...rule }));
  }

  /**
   * Import categorization rules from JSON
   */
  importRules(rules: TransferCategorizationRule[]): void {
    this.categorizationRules = rules.map(rule => ({ ...rule }));
  }

  /**
   * Add a new categorization rule
   */
  addRule(rule: Omit<TransferCategorizationRule, 'id'>): void {
    const newRule: TransferCategorizationRule = {
      ...rule,
      id: `custom-${Date.now()}`
    };
    this.categorizationRules.push(newRule);
    this.categorizationRules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Remove a categorization rule
   */
  removeRule(ruleId: string): void {
    this.categorizationRules = this.categorizationRules.filter(rule => rule.id !== ruleId);
  }

  /**
   * Get statistics about categorization rules
   */
  getRuleStatistics(): {
    totalRules: number;
    activeRules: number;
    rulesByType: Record<string, number>;
  } {
    const totalRules = this.categorizationRules.length;
    const activeRules = this.categorizationRules.filter(rule => rule.isActive).length;
    const rulesByType = this.categorizationRules.reduce((acc, rule) => {
      acc[rule.transferType] = (acc[rule.transferType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalRules,
      activeRules,
      rulesByType
    };
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a new transfer categorization engine instance
 */
export function createTransferCategorizationEngine(province: string = 'ON'): TransferCategorizationEngine {
  return new TransferCategorizationEngine(province);
}

/**
 * Quick utility to get basic transfer categorization
 */
export function getBasicTransferCategorization(
  transaction: Transaction,
  isOutgoing: boolean = false
): { accountCode: string; category: string } {
  const engine = new TransferCategorizationEngine();
  const result = engine.categorizeTransferTransaction(transaction, undefined, isOutgoing);
  
  return {
    accountCode: result.accountCode,
    category: result.category
  };
}

/**
 * Utility to check if a transaction should be categorized as a transfer
 */
export function shouldCategorizeAsTransfer(transaction: Transaction): boolean {
  const description = transaction.description.toLowerCase();
  
  const transferPatterns = [
    /e[\-\s]*transfer|e[\-\s]*tfr|etfr/i,
    /wire.*transfer|wire.*payment/i,
    /internal.*transfer|account.*transfer/i,
    /transfer.*to|transfer.*from/i,
    /mb.*transfer|online.*transfer/i
  ];

  return transferPatterns.some(pattern => pattern.test(description)) ||
         transaction.accountCode === '877';
}

export default TransferCategorizationEngine; 