export interface MockAccount {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'business';
  bank: string;
  balance: number;
  accountNumber: string;
  transactions: MockTransaction[];
}

export interface MockTransaction {
  id: string;
  date: string;
  description: string;
  payee: string;
  category: string;
  amount: number;
  balance?: number;
  transactionType: 'debit' | 'credit' | 'transfer';
  referenceNumber?: string;
  isCategorized: boolean;
  isTransfer?: boolean;
  isETransfer?: boolean;
}

export const mockAccounts: MockAccount[] = [
  {
    id: 'chase-checking-001',
    name: 'Chase Checking Account',
    type: 'checking',
    bank: 'Chase Bank',
    balance: 15432.67,
    accountNumber: '****-****-****-1234',
    transactions: [
      { id: 'tx-chase-001', date: '2026-01-15', description: 'DEBIT CARD PURCHASE 01/15 AMAZON.COM 57420992 1234', payee: 'Amazon', category: '455 - Supplies and Small Tools', amount: -156.78, transactionType: 'debit', referenceNumber: 'TX26011500001', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-002', date: '2026-01-18', description: 'DEBIT CARD PURCHASE 01/18 STARBUCKS 57420992 1234', payee: 'Starbucks', category: '420 - Entertainment', amount: -8.45, transactionType: 'debit', referenceNumber: 'TX26011800002', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-003', date: '2026-01-22', description: 'DEBIT CARD PURCHASE 01/22 SHELL OIL 57420992 1234', payee: 'Shell', category: '449 - Motor Vehicle Expenses', amount: -52.18, transactionType: 'debit', referenceNumber: 'TX26012200003', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-004', date: '2026-01-08', description: 'DEBIT CARD PURCHASE 01/08 QUANTUM DYNAMICS LAB 4567', payee: 'Quantum Dynamics Lab', category: '453 - Office Expenses', amount: -247.83, transactionType: 'debit', referenceNumber: 'TX26010800004', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-005', date: '2026-01-12', description: 'INTERAC E-TRANSFER TO DAVID WILSON 01/12', payee: 'David Wilson', category: '404 - Bank Fees', amount: -1500, transactionType: 'debit', referenceNumber: 'TX26011200005', isCategorized: true, isETransfer: true },
      { id: 'tx-chase-006', date: '2026-01-25', description: 'DEBIT CARD PURCHASE 01/25 WALMART 57420992 1234', payee: 'Walmart', category: '455 - Supplies and Small Tools', amount: -89.23, transactionType: 'debit', referenceNumber: 'TX26012500006', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-007', date: '2026-01-03', description: 'DEBIT CARD PURCHASE 01/03 NETFLIX 57420992 1234', payee: 'Netflix', category: '485 - Subscriptions', amount: -15.99, transactionType: 'debit', referenceNumber: 'TX26010300007', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-008', date: '2026-01-28', description: 'DEBIT CARD PURCHASE 01/28 UBER 57420992 1234', payee: 'Uber', category: '449 - Motor Vehicle Expenses', amount: -23.45, transactionType: 'debit', referenceNumber: 'TX26012800008', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-009', date: '2026-01-05', description: 'DEBIT CARD PURCHASE 01/05 WHOLE FOODS 57420992 1234', payee: 'Whole Foods Market', category: '420 - Entertainment', amount: -67.89, transactionType: 'debit', referenceNumber: 'TX26010500009', isCategorized: true, isETransfer: false },
      { id: 'tx-chase-010', date: '2026-01-31', description: 'DEBIT CARD PURCHASE 01/31 THE CHEESECAKE FACTORY 1234', payee: 'The Cheesecake Factory', category: '420 - Entertainment', amount: -89.67, transactionType: 'debit', referenceNumber: 'TX26013100010', isCategorized: true, isETransfer: false },
    ]
  },
  {
    id: 'wells-fargo-savings-001',
    name: 'Wells Fargo Savings',
    type: 'savings',
    bank: 'Wells Fargo',
    balance: 45678.90,
    accountNumber: '****-****-****-5678',
    transactions: [
      { id: 'tx-wells-001', date: '2026-01-20', description: 'TO DW WELDING 01/20', payee: 'Unknown', category: '404 - Bank Fees', amount: 500, transactionType: 'credit', referenceNumber: 'TX26012000011', isCategorized: true, isETransfer: true },
      { id: 'tx-wells-002', date: '2026-01-14', description: 'INVESTMENT TRANSFER TO VANGUARD 01/14', payee: 'Vanguard', category: '260 - Other Revenue', amount: -2000, transactionType: 'debit', referenceNumber: 'TX26011400012', isCategorized: true, isETransfer: false },
      { id: 'tx-wells-003', date: '2026-01-09', description: 'AUTOMATIC SAVINGS DEPOSIT 01/09', payee: 'Wells Fargo', category: '404 - Bank Fees', amount: 250, transactionType: 'credit', referenceNumber: 'TX26010900013', isCategorized: true, isETransfer: true },
      { id: 'tx-wells-004', date: '2026-01-27', description: 'INTEREST PAYMENT 01/27', payee: 'Wells Fargo', category: '270 - Interest Income', amount: 18.45, transactionType: 'credit', referenceNumber: 'TX26012700014', isCategorized: true, isETransfer: false },
      { id: 'tx-wells-005', date: '2026-01-11', description: 'ONLINE TRANSFER TO ALLY BANK 01/11', payee: 'Ally Bank', category: '404 - Bank Fees', amount: -1500, transactionType: 'debit', referenceNumber: 'TX26011100015', isCategorized: true, isETransfer: true },
    ]
  },
  {
    id: 'bofa-business-001',
    name: 'Bank of America Business',
    type: 'business',
    bank: 'Bank of America',
    balance: 20880.99,
    accountNumber: '****-****-****-9012',
    transactions: [
      { id: 'tx-bofa-001', date: '2026-01-16', description: 'CLIENT PAYMENT - INVOICE #1247 01/16', payee: 'ABC Marketing LLC', category: '200 - Sales Revenue', amount: 4500, transactionType: 'credit', referenceNumber: 'TX26011600016', isCategorized: true, isETransfer: false },
      { id: 'tx-bofa-002', date: '2026-01-19', description: '1199 PENDER PAYMENT 01/19', payee: '123876 Ltd.', category: 'Uncategorized', amount: -2200, transactionType: 'debit', referenceNumber: 'TX26011900017', isCategorized: false, isETransfer: false },
      { id: 'tx-bofa-003', date: '2026-01-07', description: 'SOFTWARE SUBSCRIPTION - ADOBE 01/07', payee: 'Adobe Creative Suite', category: '485 - Subscriptions', amount: -79.99, transactionType: 'debit', referenceNumber: 'TX26010700018', isCategorized: true, isETransfer: false },
      { id: 'tx-bofa-004', date: '2026-01-24', description: 'E-TRANSFER FROM XYZ CORP 01/24', payee: 'XYZ Corp', category: '220 - Service Revenue', amount: 2800, transactionType: 'credit', referenceNumber: 'TX26012400019', isCategorized: true, isETransfer: true },
      { id: 'tx-bofa-005', date: '2026-01-13', description: 'FREELANCER PAYMENT - JANE SMITH 01/13', payee: 'Jane Smith Design', category: '453 - Office Expenses', amount: -850, transactionType: 'debit', referenceNumber: 'TX26011300020', isCategorized: true, isETransfer: false },
    ]
  },
  {
    id: 'amex-credit-001',
    name: 'American Express Platinum',
    type: 'credit',
    bank: 'American Express',
    balance: -1250.45,
    accountNumber: '****-****-****-1234',
    transactions: [
      { id: 'tx-amex-001', date: '2026-01-17', description: 'PURCHASE AUTHORIZED ON 0117 AMAZON.COMAMAZON.COM NJ 9876-5432-1234-5678', payee: 'Amazon', category: '455 - Supplies and Small Tools', amount: 25.00, transactionType: 'credit', referenceNumber: 'TX26011700021', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-002', date: '2026-01-21', description: 'PURCHASE AUTHORIZED ON 0121 76 GAS STATION 8901-2345-6789-0123', payee: '76 Gas Station', category: '449 - Motor Vehicle Expenses', amount: 62.15, transactionType: 'credit', referenceNumber: 'TX26012100022', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-003', date: '2026-01-06', description: 'PURCHASE AUTHORIZED ON 0106 BUSINESS VENDOR 4567-8901-2345-6789', payee: 'McKinsey & Company', category: '453 - Office Expenses', amount: 95.80, transactionType: 'credit', referenceNumber: 'TX26010600023', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-004', date: '2026-01-29', description: 'PURCHASE AUTHORIZED ON 0129 RESEARCH LAB 0123-4567-8901-2345', payee: 'Research Lab', category: '453 - Office Expenses', amount: 45.30, transactionType: 'credit', referenceNumber: 'TX26012900024', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-005', date: '2026-01-10', description: 'PURCHASE AUTHORIZED ON 0110 FREELANCER PAYMENT 6789-0123-4567-8901', payee: 'Jane Smith Design', category: '453 - Office Expenses', amount: 143.22, transactionType: 'credit', referenceNumber: 'TX26011000025', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-006', date: '2026-01-26', description: 'PURCHASE AUTHORIZED ON 0126 COWORKING SPACE 2345-6789-0123-4567', payee: 'WeWork', category: '468 - Commercial Rent', amount: 198.76, transactionType: 'credit', referenceNumber: 'TX26012600026', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-007', date: '2026-01-04', description: 'PURCHASE AUTHORIZED ON 0104 OFFICE SUPPLIES 3456-7890-1234-5678', payee: 'Staples', category: '455 - Supplies and Small Tools', amount: 60.00, transactionType: 'credit', referenceNumber: 'TX26010400027', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-008', date: '2026-01-23', description: 'PURCHASE AUTHORIZED ON 0123 NETFLIX.COM 4567-8901-2345-6789', payee: 'Netflix', category: '485 - Subscriptions', amount: 15.99, transactionType: 'credit', referenceNumber: 'TX26012300028', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-009', date: '2026-01-02', description: 'PURCHASE AUTHORIZED ON 0102 UBER *TRIP 5678-9012-3456-7890', payee: 'Uber', category: '449 - Motor Vehicle Expenses', amount: 23.45, transactionType: 'credit', referenceNumber: 'TX26010200029', isCategorized: true, isETransfer: false },
      { id: 'tx-amex-010', date: '2026-01-30', description: 'PURCHASE AUTHORIZED ON 0130 STARBUCKS 6789-0123-4567-8901', payee: 'Starbucks', category: '420 - Entertainment', amount: 8.45, transactionType: 'credit', referenceNumber: 'TX26013000030', isCategorized: true, isETransfer: false }
    ]
  }
];

export const getMockAccounts = () => mockAccounts;

export const getMockAccountById = (id: string) => {
  return mockAccounts.find(account => account.id === id);
};

export const getAllTransactions = () => {
  return mockAccounts.flatMap(account => 
    account.transactions.map(transaction => ({
      ...transaction,
      accountId: account.id,
      accountName: account.name,
      accountType: account.type,
      bank: account.bank
    }))
  );
}; 