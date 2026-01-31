// Account interface for Project Xero client system
export interface Account {
  id: string;
  clientId: string;
  name: string;
  type: "bank" | "credit" | "loan";
  lastFour?: string; // last 4 digits of card or account (optional)
  createdAt: Date;
}

// Mock accounts data per client
export const mockAccounts: Record<string, Account[]> = {
  'c1': [
    { 
      id: 'a1', 
      clientId: 'c1', 
      name: 'BMO Chequing', 
      type: 'bank', 
      lastFour: '0031', 
      createdAt: new Date() 
    },
    { 
      id: 'a2', 
      clientId: 'c1', 
      name: 'Amex Gold', 
      type: 'credit', 
      lastFour: '8412', 
      createdAt: new Date() 
    },
    { 
      id: 'a3', 
      clientId: 'c1', 
      name: 'TD Savings', 
      type: 'bank', 
      lastFour: '5678', 
      createdAt: new Date() 
    }
  ],
  'c2': [
    { 
      id: 'a4', 
      clientId: 'c2', 
      name: 'Scotia Visa', 
      type: 'credit', 
      lastFour: '6218', 
      createdAt: new Date() 
    },
    { 
      id: 'a5', 
      clientId: 'c2', 
      name: 'RBC Business Account', 
      type: 'bank', 
      lastFour: '9012', 
      createdAt: new Date() 
    }
  ],
  'c3': [
    { 
      id: 'a6', 
      clientId: 'c3', 
      name: 'CIBC Mastercard', 
      type: 'credit', 
      lastFour: '3456', 
      createdAt: new Date() 
    },
    { 
      id: 'a7', 
      clientId: 'c3', 
      name: 'Business Line of Credit', 
      type: 'loan', 
      lastFour: '7890', 
      createdAt: new Date() 
    }
  ]
};

// Helper function to get accounts for a specific client
export function getAccountsForClient(clientId: string): Account[] {
  return mockAccounts[clientId] || [];
}

// Helper function to get account by ID
export function getAccountById(accountId: string, clientId: string): Account | undefined {
  const clientAccounts = getAccountsForClient(clientId);
  return clientAccounts.find(account => account.id === accountId);
} 