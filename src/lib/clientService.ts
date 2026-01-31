import { Client, LedgerFile, ClientStats } from './types';

const CLIENTS_STORAGE_KEY = 'meridian_clients';

export class ClientService {
  private static instance: ClientService;
  private clients: Client[] = [];

  private constructor() {
    this.loadClients();
  }

  public static getInstance(): ClientService {
    if (!ClientService.instance) {
      ClientService.instance = new ClientService();
    }
    return ClientService.instance;
  }

  private loadClients(): void {
    try {
      const stored = localStorage.getItem(CLIENTS_STORAGE_KEY);
      this.clients = stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading clients:', error);
      this.clients = [];
    }
  }

  private saveClients(): void {
    try {
      localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(this.clients));
    } catch (error) {
      console.error('Error saving clients:', error);
    }
  }

  public getAllClients(): Client[] {
    return [...this.clients];
  }

  public getClientById(id: string): Client | null {
    return this.clients.find(client => client.id === id) || null;
  }

  public createClient(name: string, email: string): Client {
    const newClient: Client = {
      id: `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      email,
      ledgers: [],
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    this.clients.push(newClient);
    this.saveClients();
    return newClient;
  }

  public updateClient(id: string, updates: Partial<Client>): Client | null {
    const index = this.clients.findIndex(client => client.id === id);
    if (index === -1) return null;

    this.clients[index] = {
      ...this.clients[index],
      ...updates,
      lastUpdated: new Date().toISOString()
    };

    this.saveClients();
    return this.clients[index];
  }

  public deleteClient(id: string): boolean {
    const index = this.clients.findIndex(client => client.id === id);
    if (index === -1) return false;

    this.clients.splice(index, 1);
    this.saveClients();
    return true;
  }

  public addLedgerToClient(clientId: string, ledger: LedgerFile): boolean {
    const client = this.getClientById(clientId);
    if (!client) return false;

    client.ledgers.push(ledger);
    client.lastUpdated = new Date().toISOString();
    this.saveClients();
    return true;
  }

  public updateLedger(clientId: string, ledgerId: string, updates: Partial<LedgerFile>): boolean {
    const client = this.getClientById(clientId);
    if (!client) return false;

    const ledgerIndex = client.ledgers.findIndex(ledger => ledger.id === ledgerId);
    if (ledgerIndex === -1) return false;

    client.ledgers[ledgerIndex] = {
      ...client.ledgers[ledgerIndex],
      ...updates
    };
    client.lastUpdated = new Date().toISOString();
    this.saveClients();
    return true;
  }

  public deleteLedger(clientId: string, ledgerId: string): boolean {
    const client = this.getClientById(clientId);
    if (!client) return false;

    const ledgerIndex = client.ledgers.findIndex(ledger => ledger.id === ledgerId);
    if (ledgerIndex === -1) return false;

    client.ledgers.splice(ledgerIndex, 1);
    client.lastUpdated = new Date().toISOString();
    this.saveClients();
    return true;
  }

  public getClientStats(clientId: string): ClientStats | null {
    const client = this.getClientById(clientId);
    if (!client) return null;

    const totalFiles = client.ledgers.length;
    const totalTransactions = client.ledgers.reduce((sum, ledger) => sum + ledger.transactions.length, 0);
    const totalSpend = client.ledgers.reduce((sum, ledger) => {
      return sum + ledger.transactions.reduce((ledgerSum, tx) => {
        return ledgerSum + (tx.amount < 0 ? Math.abs(tx.amount) : 0);
      }, 0);
    }, 0);

    const aiCodedTransactions = client.ledgers.reduce((sum, ledger) => {
      return sum + ledger.transactions.filter(tx => tx.accountCode && tx.accountCode !== '').length;
    }, 0);

    const aiCodedPercentage = totalTransactions > 0 ? (aiCodedTransactions / totalTransactions) * 100 : 0;
    const averageTransactionsPerFile = totalFiles > 0 ? totalTransactions / totalFiles : 0;

    // Find last export (for now, we'll use the most recent ledger upload date)
    const lastExport = client.ledgers.length > 0 
      ? Math.max(...client.ledgers.map(l => new Date(l.uploadedAt).getTime()))
      : undefined;

    return {
      totalFiles,
      totalTransactions,
      totalSpend,
      aiCodedPercentage,
      lastExport: lastExport ? new Date(lastExport).toISOString() : undefined,
      averageTransactionsPerFile
    };
  }

  // Mock data for testing
  public seedMockData(): void {
    if (this.clients.length > 0) return; // Don't seed if data already exists

    const mockClient1: Client = {
      id: 'client-1',
      name: 'Acme Corporation',
      email: 'finance@acme.com',
      ledgers: [
        {
          id: 'ledger-1',
          uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          account: {
            name: 'Business Checking',
            type: 'checking',
            last4: '1234'
          },
          transactions: [
            {
              id: 'tx-1',
              date: '2024-01-15',
              description: 'Office Supplies',
              originalDescription: 'Office Supplies',
              amount: -150.00,
              category: 'Office Expenses',
              accountCode: '5000',
              confidence: 95,
              isReconciled: true
            },
            {
              id: 'tx-2',
              date: '2024-01-16',
              description: 'Client Payment',
              originalDescription: 'Client Payment',
              amount: 2500.00,
              category: 'Revenue',
              accountCode: '4000',
              confidence: 98,
              isReconciled: true
            },
            {
              id: 'tx-3',
              date: '2024-01-17',
              description: 'Marketing Services',
              originalDescription: 'Marketing Services',
              amount: -500.00,
              category: 'Marketing',
              accountCode: '6000',
              confidence: 92,
              isReconciled: false
            }
          ],
          fileName: 'acme-january.csv',
          fileSize: 1024,
          detectedBank: 'RBC',
          validation: { isValid: true, errors: [], warnings: [] },
          bankFormat: 'RBC',
          stats: { total: 3, categorized: 3, highConfidence: 3, needsReview: 0 },
          isProcessed: true
        },
        {
          id: 'ledger-2',
          uploadedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          account: {
            name: 'Savings Account',
            type: 'savings',
            last4: '5678'
          },
          transactions: [
            {
              id: 'tx-4',
              date: '2024-01-10',
              description: 'Interest Earned',
              originalDescription: 'Interest Earned',
              amount: 25.50,
              category: 'Interest Income',
              accountCode: '4500',
              confidence: 99,
              isReconciled: true
            }
          ],
          fileName: 'acme-savings-january.csv',
          fileSize: 512,
          detectedBank: 'RBC',
          validation: { isValid: true, errors: [], warnings: [] },
          bankFormat: 'RBC',
          stats: { total: 1, categorized: 1, highConfidence: 1, needsReview: 0 },
          isProcessed: true
        }
      ],
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    };

    const mockClient2: Client = {
      id: 'client-2',
      name: 'Tech Startup Inc',
      email: 'admin@techstartup.com',
      ledgers: [
        {
          id: 'ledger-3',
          uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          account: {
            name: 'Operating Account',
            type: 'checking',
            last4: '9012'
          },
          transactions: [
            {
              id: 'tx-5',
              date: '2024-01-20',
              description: 'Software Subscription',
              originalDescription: 'Software Subscription',
              amount: -299.00,
              category: 'Software Expenses',
              accountCode: '5200',
              confidence: 88,
              isReconciled: false
            },
            {
              id: 'tx-6',
              date: '2024-01-21',
              description: 'Consulting Fee',
              originalDescription: 'Consulting Fee',
              amount: 5000.00,
              category: 'Revenue',
              accountCode: '4000',
              confidence: 96,
              isReconciled: false
            }
          ],
          fileName: 'techstartup-january.csv',
          fileSize: 768,
          detectedBank: 'TD',
          validation: { isValid: true, errors: [], warnings: [] },
          bankFormat: 'TD',
          stats: { total: 2, categorized: 2, highConfidence: 2, needsReview: 0 },
          isProcessed: true
        }
      ],
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    };

    const mockClient3: Client = {
      id: 'client-3',
      name: 'Retail Store Plus',
      email: 'accounting@retailstore.com',
      ledgers: [],
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
    };

    const mockClient4: Client = {
      id: 'client-4',
      name: 'Consulting Partners LLC',
      email: 'finance@consultingpartners.com',
      ledgers: [
        {
          id: 'ledger-4',
          uploadedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          account: {
            name: 'Business Account',
            type: 'checking',
            last4: '3456'
          },
          transactions: [
            {
              id: 'tx-7',
              date: '2023-12-15',
              description: 'Old Transaction',
              originalDescription: 'Old Transaction',
              amount: -100.00,
              category: 'Miscellaneous',
              accountCode: '9999',
              confidence: 75,
              isReconciled: false
            }
          ],
          fileName: 'consulting-december.csv',
          fileSize: 256,
          detectedBank: 'BMO',
          validation: { isValid: true, errors: [], warnings: [] },
          bankFormat: 'BMO',
          stats: { total: 1, categorized: 1, highConfidence: 0, needsReview: 1 },
          isProcessed: true
        }
      ],
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    this.clients = [mockClient1, mockClient2, mockClient3, mockClient4];
    this.saveClients();
  }
} 