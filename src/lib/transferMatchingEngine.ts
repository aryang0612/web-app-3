import { Transaction } from './types';
import { getSupabaseClient } from './supabase';

// ============================================================================
// INTERFACES AND TYPES
// ============================================================================

export interface InternalAccount {
  id: string;
  userId: string;
  accountName: string;
  accountType: 'checking' | 'savings' | 'credit_card' | 'investment' | 'other';
  bankName?: string;
  accountNumberLast4?: string;
  accountNumber?: string;
  chartAccountCode?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed fields for better display
  displayName?: string;
  name?: string; // Alias for accountName for consistency
}

export interface TransferMatch {
  id: string;
  sourceTransaction: Transaction;
  destinationTransaction: Transaction;
  matchConfidence: number;
  matchMethod: 'automatic' | 'manual' | 'rule_based';
  transferType: 'account_transfer' | 'e_transfer' | 'wire_transfer' | 'credit_card_payment' | 'investment_transfer';
  transferAmount: number;
  transferDate: string;
  fees: TransferFee[];
  metadata: TransferMatchMetadata;
}

export interface TransferFee {
  transactionId: string;
  feeAmount: number;
  feeType: 'e_transfer_fee' | 'wire_fee' | 'overdraft_fee' | 'other';
  feeAccount: string;
}

export interface TransferMatchMetadata {
  amountDifference: number;
  dateDifference: number; // days
  descriptionSimilarity: number;
  sourceAccountId?: string;
  destinationAccountId?: string;
  matchingCriteria: string[];
  flags: string[];
}

export interface TransferMatchingRule {
  id: string;
  userId: string;
  ruleName: string;
  amountTolerance: number;
  dateTolerance: number;
  descriptionSimilarity: number;
  sourceAccountPattern?: string;
  destinationAccountPattern?: string;
  autoApproveThreshold: number;
  requireManualReview: boolean;
  priority: number;
  isActive: boolean;
}

export interface TransferMatchingResult {
  matches: TransferMatch[];
  potentialMatches: TransferMatch[];
  unmatchedTransfers: Transaction[];
  stats: {
    totalTransfers: number;
    matchedPairs: number;
    highConfidenceMatches: number;
    requireManualReview: number;
    automatedMatches: number;
    processingTime: number;
  };
}

// ============================================================================
// SIMPLIFIED TRANSFER MATCHING ENGINE
// ============================================================================
// This is a temporary simplified version that preserves the interface
// but doesn't do any actual transfer matching as per requirements

export class TransferMatchingEngine {
  private supabase: any;
  private userId: string;
  private internalAccounts: InternalAccount[] = [];

  constructor(userId: string) {
    this.supabase = getSupabaseClient();
    this.userId = userId;
    console.log('🔄 Using simplified transfer matching engine (multi-file transfer matching disabled)');
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  /**
   * Initialize the engine with user data
   */
  async initialize(): Promise<void> {
    if (!this.supabase) {
      console.error('Supabase client not initialized');
      return;
    }
    await this.loadInternalAccounts();
    // No need to load matching rules in simplified version
  }

  /**
   * Get internal accounts
   */
  getInternalAccounts(): InternalAccount[] {
    return this.internalAccounts || [];
  }

  private async loadInternalAccounts(): Promise<void> {
    if (!this.supabase) {
      console.error('Supabase client not initialized');
      this.internalAccounts = [];
      return;
    }
    
    try {
      console.log('🔍 Loading client accounts for user:', this.userId);
      
      // Get user's organization
      const { data: profile, error: profileError } = await this.supabase
        .from('profiles')
        .select('org_id')
        .eq('user_id', this.userId)
        .single();

      if (profileError) {
        console.error('Error loading user profile:', profileError);
        return;
      }

      if (!profile?.org_id) {
        console.error('User not assigned to organization');
        return;
      }

      // Get all clients for the user's organization
      const { data: clients, error: clientsError } = await this.supabase
        .from('clients')
        .select('id, name')
        .eq('organization_id', profile.org_id)
        .eq('status', 'active');

      if (clientsError) {
        console.error('Error loading clients:', clientsError);
        this.internalAccounts = [];
        return;
      }

      // Get all accounts for all clients
      const allAccounts: InternalAccount[] = [];
      
      for (const client of clients || []) {
        const { data: clientAccounts, error: accountsError } = await this.supabase
          .from('client_accounts')
          .select('*')
          .eq('client_id', client.id)
          .eq('is_active', true)
          .order('name');

        if (accountsError) {
          console.error(`Error loading accounts for client ${client.id}:`, accountsError);
          continue;
        }

        // Transform database accounts to match InternalAccount interface
        const transformedAccounts: InternalAccount[] = (clientAccounts || []).map((dbAccount: any) => ({
          id: dbAccount.id,
          userId: this.userId,
          accountName: dbAccount.name,
          accountType: dbAccount.type,
          bankName: dbAccount.bank_name,
          accountNumberLast4: dbAccount.account_number ? dbAccount.account_number.slice(-4) : undefined,
          accountNumber: dbAccount.account_number,
          chartAccountCode: '101', // Default chart account code
          isActive: dbAccount.is_active,
          createdAt: dbAccount.created_at,
          updatedAt: dbAccount.updated_at,
          displayName: this.generateDisplayName(dbAccount),
          name: dbAccount.name
        }));

        allAccounts.push(...transformedAccounts);
      }

      this.internalAccounts = allAccounts;
      console.log(`✅ Loaded ${this.internalAccounts.length} client accounts`);
      
    } catch (error) {
      console.log('❌ Exception in loadInternalAccounts:', error instanceof Error ? error.message : 'Unknown error');
      this.internalAccounts = [];
    }
  }

  /**
   * Generate a display name for an internal account
   */
  private generateDisplayName(account: any): string {
    let displayName = account.name || account.account_name;
    
    if (account.bank_name) {
      displayName += ` - ${account.bank_name}`;
    }
    
    if (account.account_number_last4) {
      displayName += ` (****${account.account_number_last4})`;
    } else if (account.account_number) {
      // Show last 4 digits if full account number is available
      const last4 = account.account_number.slice(-4);
      displayName += ` (****${last4})`;
    }
    
    return displayName;
  }

  /**
   * Transform account data from database format to internal format
   */
  private transformAccountsData(data: any[]): InternalAccount[] {
    return data.map((account: any) => ({
      id: account.id,
      userId: account.user_id,
      accountName: account.account_name,
      accountType: account.account_type,
      bankName: account.bank_name,
      accountNumberLast4: account.account_number_last4,
      accountNumber: account.account_number,
      chartAccountCode: account.chart_account_code,
      isActive: account.is_active,
      createdAt: account.created_at,
      updatedAt: account.updated_at,
      displayName: this.generateDisplayName(account),
      name: account.account_name // Alias for consistency
    }));
  }

  // ============================================================================
  // SIMPLIFIED MATCHING LOGIC
  // ============================================================================

  /**
   * Main entry point for transfer matching - simplified version
   * This version doesn't do any matching but preserves the interface
   */
  async matchTransfers(
    transactions: Transaction[],
    sessionId?: string
  ): Promise<TransferMatchingResult> {
    console.log(`🔍 Transfer matching disabled - processing ${transactions.length} transactions`);
    
    // Process E-Transfers and Cheques - do this FIRST before any other categorization
    const processedTransactions = transactions.map(tx => {
      const description = tx.description.toLowerCase();
      
      // Check for E-Transfer variants - ALWAYS set to manual review regardless of existing categorization
      // IMPROVED: More specific pattern that excludes fees
      if (/e[\-\s]*transfer|e[\-\s]*tfr|etrnsfr|etr|etfr|debit\s*memo.*interac|service\s*charge.*interac.*e[\-\s]*transfer/i.test(description)) {
        // IMPROVED: Better fee detection - check for fee keywords first
        if (/fee|charge|admin|service/i.test(description) || 
            description.includes('e-transfer fee') || 
            description.includes('etransfer fee') || 
            description.includes('e-tfr fee') ||
            description.includes('etfr fee') ||
            description.includes('e transfer fee')) {
          console.log(`🔹 E-Transfer FEE detected: "${tx.description}" - not setting to manual review`);
          return tx; // Don't categorize fees as E-Transfers for manual review
        }
        
        console.log(`🔹 E-Transfer detected: "${tx.description}" - setting to manual review`);
        return {
          ...tx,
          accountCode: 'E-Transfer – Manual Review Required',
          category: 'E-Transfer – Manual Review Required',
          confidence: 100,
          isTransfer: true,
          transferType: 'e_transfer'
        };
      }
      
      // Check for Cheque variants - ALWAYS set to manual review regardless of existing categorization
      if (/cheque|chq|check/i.test(description)) {
        console.log(`🔹 Cheque detected: "${tx.description}" - setting to manual review`);
        return {
          ...tx,
          accountCode: 'Cheque – Manual Review Required',
          category: 'Cheque – Manual Review Required',
          confidence: 100,
          isTransfer: true,
          transferType: 'cheque'
        };
      }
      
      return tx;
    });
    
    return {
      matches: [],
      potentialMatches: [],
      unmatchedTransfers: processedTransactions,
      stats: {
        totalTransfers: 0,
        matchedPairs: 0,
        highConfidenceMatches: 0,
        requireManualReview: 0,
        automatedMatches: 0,
        processingTime: 0
      }
    };
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Create a new internal account
   */
  async createInternalAccount(account: Omit<InternalAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<InternalAccount | null> {
    if (!this.supabase) {
      console.error('Supabase client not initialized');
      return null;
    }
    try {
      // Get user's organization
      const { data: profile, error: profileError } = await this.supabase
        .from('profiles')
        .select('org_id')
        .eq('user_id', this.userId)
        .single();

      if (profileError || !profile?.org_id) {
        console.error('User not assigned to organization');
        return null;
      }

      // Get the first active client for the user's organization
      const { data: client, error: clientError } = await this.supabase
        .from('clients')
        .select('id, name')
        .eq('org_id', profile.org_id)
        .eq('status', 'active')
        .limit(1)
        .single();

      if (clientError || !client) {
        console.error('No active client found for organization');
        return null;
      }

      // Create the account in the client_accounts table
      const { data, error } = await this.supabase
        .from('client_accounts')
        .insert({
          client_id: client.id,
          name: account.accountName,
          type: account.accountType,
          bank_name: account.bankName,
          account_number: account.accountNumber,
          description: `${account.accountType} account${account.bankName ? ` at ${account.bankName}` : ''}`,
          is_active: account.isActive
        })
        .select()
        .single();

      if (error) {
        console.log('❌ Error creating client account:', error?.message || 'Unknown error');
        return null;
      }

      const newAccount: InternalAccount = {
        id: data.id,
        userId: this.userId,
        accountName: data.name,
        accountType: data.type,
        bankName: data.bank_name,
        accountNumberLast4: data.account_number ? data.account_number.slice(-4) : undefined,
        accountNumber: data.account_number,
        chartAccountCode: account.chartAccountCode || '101',
        isActive: data.is_active,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        displayName: this.generateDisplayName(data),
        name: data.name
      };

      this.internalAccounts.push(newAccount);
      return newAccount;
    } catch (error) {
      console.log('❌ Exception in createInternalAccount:', error);
      return null;
    }
  }

  /**
   * Save transfer matches to database - simplified version (no-op)
   */
  async saveTransferMatches(matches: TransferMatch[], sessionId: string): Promise<boolean> {
    console.log('⚠️ Transfer matching disabled - saveTransferMatches is a no-op');
    return true;
  }

  /**
   * Get transfer matches for a session - simplified version (empty array)
   */
  async getTransferMatches(sessionId: string): Promise<TransferMatch[]> {
    console.log('⚠️ Transfer matching disabled - getTransferMatches returns empty array');
    return [];
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a new instance of the transfer matching engine
 */
export function createTransferMatchingEngine(userId: string): TransferMatchingEngine {
  return new TransferMatchingEngine(userId);
}

/**
 * Quick utility to identify if a transaction is likely a transfer
 * Modified to detect E-Transfers and Cheques
 */
export function isLikelyTransfer(transaction: Transaction): boolean {
  const description = transaction.description.toLowerCase();
  
  // Check for E-Transfer variants - ALWAYS identify as transfers
  // IMPROVED: More specific pattern that excludes fees
  if (/e[\-\s]*transfer|e[\-\s]*tfr|etrnsfr|etr|etfr|debit\s*memo.*interac|service\s*charge.*interac.*e[\-\s]*transfer/i.test(description)) {
    // IMPROVED: Better fee detection - check for fee keywords first
    if (/fee|charge|admin|service/i.test(description) || 
        description.includes('e-transfer fee') || 
        description.includes('etransfer fee') || 
        description.includes('e-tfr fee') ||
        description.includes('etfr fee') ||
        description.includes('e transfer fee')) {
      return false; // Don't identify fees as transfers
    }
    return true;
  }
  
  // Check for Cheque variants - ALWAYS identify as transfers
  if (/cheque|chq|check/i.test(description)) {
    return true;
  }
  
  // Original transfer patterns
  const transferPatterns = [
    /transfer\s*to|transfer\s*from/i,
    /internal\s*transfer|account\s*transfer/i,
    /wire\s*transfer|wire\s*payment/i,
    /credit\s*card\s*payment/i
  ];

  return transferPatterns.some(pattern => pattern.test(description));
}

/**
 * Calculate the similarity between two transfer descriptions - simplified version
 */
export function calculateTransferSimilarity(desc1: string, desc2: string): number {
  // Simplified version that always returns 0 (no similarity)
  return 0;
} 