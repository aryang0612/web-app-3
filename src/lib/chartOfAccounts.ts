import { Account } from './types';
import { PROVINCES, Province } from '../data/provinces';

export interface AccountWithTax extends Account {
  taxRate: number;
  taxType: 'HST' | 'GST+PST' | 'GST+QST' | 'Exempt';
  province: string;
  description?: string;
}

export interface AccountSearchResult {
  account: AccountWithTax;
  score: number;
  reason: string;
}

export interface ChartAccount {
  code: string;
  name: string;
  type: string;
  taxCode: string;
  description: string;
}

export class ChartOfAccounts {
  private accounts: Map<string, Account> = new Map();
  private currentProvince: string = 'ON';
  private popularAccounts: Map<string, number> = new Map();
  private static instances: Map<string, ChartOfAccounts> = new Map();
  private static loggedProvinces: Set<string> = new Set();
  private isLoading: boolean = false;
  private isInitialized: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  constructor(province: string = 'ON') {
    this.currentProvince = province;
    // Don't call initializeAccounts in constructor - make it explicit
  }

  // Singleton pattern to prevent multiple instances
  static getInstance(province: string = 'ON'): ChartOfAccounts {
    // Use a single global instance and change its province as needed
    if (!ChartOfAccounts.instances.has('global')) {
      ChartOfAccounts.instances.set('global', new ChartOfAccounts(province));
    }
    
    const instance = ChartOfAccounts.instances.get('global')!;
    
    // Update province if different
    if (instance.currentProvince !== province) {
      instance.currentProvince = province;
      instance.isInitialized = false;
      instance.initializationPromise = null; // Clear cached promise
      // Don't await here - let the caller handle async initialization
    }
    
    return instance;
  }

  // Add method to check if accounts are loaded
  isReady(): boolean {
    return this.isInitialized && !this.isLoading;
  }

  // Add method to wait for initialization
  async waitForInitialization(): Promise<void> {
    if (this.isInitialized) return;
    if (this.initializationPromise) {
      await this.initializationPromise;
      return;
    }
    await this.initializeAccounts();
  }

  private async initializeAccounts(): Promise<void> {
    if (this.isLoading) {
      await this.initializationPromise;
      return;
    }
    
    // If already initialized for this province, don't reinitialize
    if (this.isInitialized && this.accounts.size > 0) {
      return;
    }
    
    this.isLoading = true;
    this.isInitialized = false;
    
    this.initializationPromise = (async () => {
      this.accounts.clear();
      
      try {
        // Dynamically import the province-specific accounts with better error handling
        const moduleMap: Record<string, () => Promise<any>> = {
          AB: () => import('../data/chartOfAccounts/alberta').catch(() => import('../data/chartOfAccounts/ontario')),
          BC: () => import('../data/chartOfAccounts/britishColumbia').catch(() => import('../data/chartOfAccounts/ontario')),
          MB: () => import('../data/chartOfAccounts/manitoba').catch(() => import('../data/chartOfAccounts/ontario')),
          NB: () => import('../data/chartOfAccounts/newBrunswick').catch(() => import('../data/chartOfAccounts/ontario')),
          NL: () => import('../data/chartOfAccounts/newfoundlandLabrador').catch(() => import('../data/chartOfAccounts/ontario')),
          NS: () => import('../data/chartOfAccounts/novaScotia').catch(() => import('../data/chartOfAccounts/ontario')),
          NU: () => import('../data/chartOfAccounts/nunavut').catch(() => import('../data/chartOfAccounts/ontario')),
          NT: () => import('../data/chartOfAccounts/northwestTerritories').catch(() => import('../data/chartOfAccounts/ontario')),
          ON: () => import('../data/chartOfAccounts/ontario'),
          PE: () => import('../data/chartOfAccounts/princeEdwardIsland').catch(() => import('../data/chartOfAccounts/ontario')),
          QC: () => import('../data/chartOfAccounts/quebec').catch(() => import('../data/chartOfAccounts/ontario')),
          SK: () => import('../data/chartOfAccounts/saskatchewan').catch(() => import('../data/chartOfAccounts/ontario')),
          YT: () => import('../data/chartOfAccounts/yukon').catch(() => import('../data/chartOfAccounts/ontario')),
        };

        const importModule = moduleMap[this.currentProvince] || moduleMap['ON'];
        
        let accountsModule;
        try {
          accountsModule = await importModule();
        } catch (importError) {
          console.warn(`Failed to import accounts for province ${this.currentProvince}, falling back to Ontario:`, importError);
          accountsModule = await moduleMap['ON']();
        }
        
        const accountsKey = `${this.currentProvince}_ACCOUNTS`;
        
        const accounts = accountsModule[accountsKey] || accountsModule['ON_ACCOUNTS'];
        
        if (!accounts) {
          console.warn(`No accounts found for province ${this.currentProvince}, using Ontario accounts`);
          const ontarioModule = await moduleMap['ON']();
          const ontarioAccounts = ontarioModule['ON_ACCOUNTS'];
          
          if (!ontarioAccounts) {
            throw new Error('Failed to load fallback Ontario accounts');
          }
          
          for (const acc of ontarioAccounts) {
            this.accounts.set(acc.code, {
              code: acc.code,
              name: acc.name,
              type: acc.type as any,
              taxCode: acc.taxCode,
              isPopular: false,
              description: acc.description
            });
          }
        } else {
          for (const acc of accounts) {
            this.accounts.set(acc.code, {
              code: acc.code,
              name: acc.name,
              type: acc.type as any,
              taxCode: acc.taxCode,
              isPopular: false,
              description: acc.description
            });
          }
        }

        // Only log successful initialization in development for province changes
        if (process.env.NODE_ENV === 'development' && this.accounts.size > 0) {
          // Only log once per province change, not on every initialization
          if (!ChartOfAccounts.loggedProvinces.has(this.currentProvince)) {
            console.log(`✅ ChartOfAccounts: Successfully initialized for province ${this.currentProvince} (${this.accounts.size} accounts)`);
            ChartOfAccounts.loggedProvinces.add(this.currentProvince);
          }
        }
      } catch (error) {
        console.error('Error loading chart of accounts:', error);
        // Fallback to basic accounts if loading fails
        this.loadFallbackAccounts();
      } finally {
        this.isLoading = false;
        this.isInitialized = true;
      }
    })();

    await this.initializationPromise;
  }

  private loadFallbackAccounts(): void {
    const fallbackAccounts = [
      { code: '200', name: 'Sales Revenue', type: 'Revenue', taxCode: 'HST on Sales (13%)', description: 'Income from the sale of products.' },
      { code: '220', name: 'Service Revenue', type: 'Revenue', taxCode: 'HST on Sales (13%)', description: 'Income from performing services.' },
      { code: '310', name: 'Cost of Goods Sold', type: 'Direct Costs', taxCode: 'HST on Purchases (13%)', description: 'Cost of goods sold by the business' },
      { code: '400', name: 'Advertising', type: 'Expense', taxCode: 'HST on Purchases (13%)', description: 'Expenses incurred for advertising while trying to increase sales' },
      { code: '442', name: 'Electricity', type: 'Expense', taxCode: 'HST on Purchases (13%)', description: 'Expenses incurred for electricity use' },
      { code: '453', name: 'Office Expenses', type: 'Expense', taxCode: 'HST on Purchases (13%)', description: 'General expenses related to the running of the business office.' },
      { code: '455', name: 'Supplies and Small Tools', type: 'Expense', taxCode: 'HST on Purchases (13%)', description: 'Supplies and small tools purchases for running the business' },
      { code: '468', name: 'Commercial Rent', type: 'Expense', taxCode: 'HST on Purchases (13%)', description: 'The payment to lease commercial space' },
      { code: '477', name: 'Wages and Salaries', type: 'Expense', taxCode: 'Tax Exempt (0%)', description: 'Payment to employees in exchange for their resources' },
      { code: '489', name: 'Telephone & Internet', type: 'Expense', taxCode: 'HST on Purchases (13%)', description: 'Expenditure incurred from any business-related phone calls, phone lines, or internet connections' },
      { code: '610', name: 'Accounts Receivable', type: 'Accounts Receivable', taxCode: 'Tax Exempt (0%)', description: 'Outstanding invoices the company has issued out to the client but has not yet received in cash at balance date.' },
      { code: '800', name: 'Accounts Payable', type: 'Accounts Payable', taxCode: 'Tax Exempt (0%)', description: 'Outstanding invoices the company has received from suppliers but has not yet paid at balance date' },
      { code: '820', name: 'Sales Tax', type: 'Sales Tax', taxCode: 'Tax Exempt (0%)', description: 'The balance in this account represents Sales Tax owing to or from your tax authority.' },
      { code: '960', name: 'Retained Earnings', type: 'Retained Earnings', taxCode: 'Tax Exempt (0%)', description: 'Do not Use' },
      { code: '970', name: 'Owner A Share Capital', type: 'Equity', taxCode: 'Tax Exempt (0%)', description: 'The value of shares purchased by the shareholders' },
    ];

    for (const acc of fallbackAccounts) {
      this.accounts.set(acc.code, {
        code: acc.code,
        name: acc.name,
        type: acc.type as any,
        taxCode: acc.taxCode,
        isPopular: false,
        description: acc.description
      });
    }
  }

  async setProvince(province: string): Promise<void> {
    console.log('🔍 ChartOfAccounts: setProvince called with:', {
      newProvince: province,
      currentProvince: this.currentProvince,
      isInitialized: this.isInitialized,
      accountsCount: this.accounts.size
    });
    
    // Only force reload if the province actually changed
    if (this.currentProvince !== province) {
      console.log('🔄 ChartOfAccounts: Province changed, reinitializing...');
      this.currentProvince = province;
      this.isInitialized = false;
      this.initializationPromise = null; // Clear any cached promise
      
      try {
        await this.initializeAccounts();
        console.log('✅ ChartOfAccounts: Successfully reinitialized for province:', province);
      } catch (error) {
        console.error('❌ ChartOfAccounts: Error reinitializing for province:', province, error);
        throw error;
      }
    } else {
      console.log('ℹ️ ChartOfAccounts: Same province, checking initialization...');
      // Only initialize if not already initialized
      if (!this.isInitialized) {
        console.log('🔄 ChartOfAccounts: Not initialized, initializing...');
        try {
          await this.initializeAccounts();
          console.log('✅ ChartOfAccounts: Successfully initialized for province:', province);
        } catch (error) {
          console.error('❌ ChartOfAccounts: Error initializing for province:', province, error);
          throw error;
        }
      } else {
        console.log('✅ ChartOfAccounts: Already initialized for province:', province);
      }
    }
  }

  getProvince(): string {
    return this.currentProvince;
  }

  getAllAccounts(): AccountWithTax[] {
    if (!this.isReady()) {
      return [];
    }
    return Array.from(this.accounts.values()).map(account => this.addTaxInfo(account));
  }

  getAccount(code: string): AccountWithTax | undefined {
    const account = this.accounts.get(code);
    return account ? this.addTaxInfo(account) : undefined;
  }

  searchAccounts(query: string): AccountSearchResult[] {
    const results: AccountSearchResult[] = [];
    const searchTerms = query.toLowerCase().split(' ');

    for (const account of this.accounts.values()) {
      let score = 0;
      let reasons: string[] = [];

      // Check name match
      const nameMatch = searchTerms.every(term => account.name.toLowerCase().includes(term));
      if (nameMatch) {
        score += 100;
        reasons.push('Name match');
      }

      // Check description match
      if (account.description) {
        const descMatch = searchTerms.every(term => account.description!.toLowerCase().includes(term));
        if (descMatch) {
          score += 50;
          reasons.push('Description match');
        }
      }

      // Check type match
      const typeMatch = searchTerms.some(term => account.type.toLowerCase().includes(term));
      if (typeMatch) {
        score += 30;
        reasons.push('Type match');
      }

      // Check partial matches
      const partialNameMatch = searchTerms.some(term => account.name.toLowerCase().includes(term));
      if (partialNameMatch && !nameMatch) {
        score += 20;
        reasons.push('Partial name match');
      }

      if (score > 0) {
        results.push({
          account: this.addTaxInfo(account),
          score,
          reason: reasons.join(', ')
        });
      }
    }

    return results.sort((a, b) => b.score - a.score);
  }

  private addTaxInfo(account: Account): AccountWithTax {
    const province = this.getCurrentProvinceTaxInfo();
    let taxRate = 0;
    let taxType: AccountWithTax['taxType'] = 'Exempt';

    // Parse tax information from the Tax Code field
    const taxCode = account.taxCode.toLowerCase();
    
    if (taxCode.includes('hst')) {
      const hstMatch = taxCode.match(/(\d+(?:\.\d+)?)%/);
      if (hstMatch) {
        taxRate = parseFloat(hstMatch[1]);
        taxType = 'HST';
      }
    } else if (taxCode.includes('gst/pst') || taxCode.includes('gst/rst') || taxCode.includes('gst/qst')) {
      const gstPstMatch = taxCode.match(/(\d+(?:\.\d+)?)%/);
      if (gstPstMatch) {
        taxRate = parseFloat(gstPstMatch[1]);
        taxType = this.currentProvince === 'QC' ? 'GST+QST' : 'GST+PST';
      }
    } else if (taxCode.includes('gst')) {
      const gstMatch = taxCode.match(/(\d+(?:\.\d+)?)%/);
      if (gstMatch) {
        taxRate = parseFloat(gstMatch[1]);
        taxType = 'GST+PST';
      }
    } else if (taxCode.includes('exempt') || taxCode.includes('0%')) {
      taxRate = 0;
      taxType = 'Exempt';
    }

    return {
      ...account,
      taxRate,
      taxType,
      province: province.code,
      description: account.description
    };
  }

  private getCurrentProvinceTaxInfo(): Province {
    return PROVINCES.find(p => p.code === this.currentProvince) || PROVINCES[0];
  }

  getStats(): {
    totalAccounts: number;
    accountsByType: Record<string, number>;
    popularAccounts: number;
    currentProvince: string;
  } {
    const accountsByType: Record<string, number> = {};
    
    for (const account of this.accounts.values()) {
      accountsByType[account.type] = (accountsByType[account.type] || 0) + 1;
    }

    return {
      totalAccounts: this.accounts.size,
      accountsByType,
      popularAccounts: Array.from(this.accounts.values()).filter(a => a.isPopular).length,
      currentProvince: this.currentProvince
    };
  }

  // Additional utility methods
  getAccountsByType(type: string): AccountWithTax[] {
    return this.getAllAccounts().filter(account => account.type === type);
  }

  getPopularAccounts(): AccountWithTax[] {
    return this.getAllAccounts().filter(account => account.isPopular);
  }

  markAccountAsPopular(code: string): void {
    const account = this.accounts.get(code);
    if (account) {
      account.isPopular = true;
      this.popularAccounts.set(code, (this.popularAccounts.get(code) || 0) + 1);
    }
  }

  getTaxableAccounts(): AccountWithTax[] {
    return this.getAllAccounts().filter(account => account.taxRate > 0);
  }

  getExemptAccounts(): AccountWithTax[] {
    return this.getAllAccounts().filter(account => account.taxRate === 0);
  }

  findAccountByCategory(category: string): AccountWithTax | null {
    // Enhanced category mappings based on CSV data
    const categoryMappings: Record<string, string[]> = {
      'Meals & Entertainment': ['420', '421'], // Entertainment, Entertainment - Alcohol
      'Motor Vehicle Expenses': ['449', '450'], // Motor Vehicle, Motor Vehicle - PST Exempt
      'Office Supplies': ['455', '453'], // Supplies and Small Tools, Office Expenses
      'Bank Fees': ['404'], // Bank Fees
      'Telecommunications': ['489'], // Telephone & Internet
      'Utilities': ['442', '445', '447'], // Electricity, Natural Gas, Water
      'Professional Services': ['441'], // Legal expenses
      'Insurance': ['433'], // Insurance
      'Software': ['455'], // Supplies and Small Tools (software falls under this)
      'General Expenses': ['453'], // Office Expenses
      'Interest Income': ['270'], // Interest Income
      'Advertising': ['400'], // Advertising
      'Travel': ['493', '494'], // Travel - National, Travel - International
      'Rent': ['469', '468'], // Rent, Commercial Rent
      'Training': ['487'], // Training and Continuing Education
      'Subscriptions': ['485'], // Subscriptions
      'Cleaning': ['408'], // Cleaning
      'Repairs': ['473'], // Repairs and Maintenance
      'Freight': ['425'] // Freight & Courier
    };

    const accountCodes = categoryMappings[category] || [];
    for (const code of accountCodes) {
      const account = this.getAccount(code);
      if (account) {
        return account;
      }
    }
    return null;
  }
}

// Export default instance for easy access
export const getChartOfAccounts = (province: string = 'ON') => ChartOfAccounts.getInstance(province);
