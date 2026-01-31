const fs = require('fs');
const path = require('path');

// Mock account data structure
const mockAccounts = [
  {
    id: 'chase-checking-account',
    name: 'Chase Checking Account',
    type: 'checking',
    bank: 'Chase',
    balance: 6196.52,
    transactions: []
  },
  {
    id: 'wells-fargo-savings',
    name: 'Wells Fargo Savings',
    type: 'savings',
    bank: 'Wells Fargo',
    balance: 13058.90,
    transactions: []
  },
  {
    id: 'bofa-business',
    name: 'Bank of America Business',
    type: 'business',
    bank: 'Bank of America',
    balance: 20880.99,
    transactions: []
  },
  {
    id: 'amex-credit-card',
    name: 'American Express Credit Card',
    type: 'credit',
    bank: 'American Express',
    balance: -1250.00, // Credit cards typically show negative balance
    transactions: []
  }
];

// Mock payees with photos and AI suggestions
const mockPayees = [
  {
    name: 'TechCorp Inc',
    photo: '/assets/techcorp-logo.png',
    category: 'Income',
    aiSuggestion: 'Similar transaction detected: Direct deposit from employer'
  },
  {
    name: 'Sunset Apartments',
    photo: '/assets/sunset-apartments.png',
    category: 'Housing',
    aiSuggestion: 'Similar transaction detected: Monthly rent payment'
  },
  {
    name: 'Whole Foods Market',
    photo: '/assets/whole-foods.png',
    category: 'Food & Dining',
    aiSuggestion: 'Similar transaction detected: Grocery shopping'
  },
  {
    name: 'Amazon',
    photo: '/assets/amazon-logo.png',
    category: 'Shopping',
    aiSuggestion: 'Similar transaction detected: Online shopping'
  },
  {
    name: 'Starbucks',
    photo: '/assets/starbucks-logo.png',
    category: 'Food & Dining',
    aiSuggestion: 'Similar transaction detected: Coffee purchase'
  },
  {
    name: 'Shell',
    photo: '/assets/shell-logo.png',
    category: 'Transportation',
    aiSuggestion: 'Similar transaction detected: Gas station purchase'
  },
  {
    name: 'ABC Marketing LLC',
    photo: '/assets/abc-marketing.png',
    category: 'Income',
    aiSuggestion: 'Similar transaction detected: Client payment'
  },
  {
    name: 'Downtown Office Complex',
    photo: '/assets/office-complex.png',
    category: 'Business Expenses',
          aiSuggestion: 'Similar transaction detected: 1199 Pender payment'
  },
  {
    name: 'Adobe Creative Suite',
    photo: '/assets/adobe-logo.png',
    category: 'Business Expenses',
    aiSuggestion: 'Similar transaction detected: Software subscription'
  },
  {
    name: 'Vanguard',
    photo: '/assets/vanguard-logo.png',
    category: 'Investment',
    aiSuggestion: 'Similar transaction detected: Investment transfer'
  }
];

// Function to parse CSV and convert to transactions
function parseCSVToTransactions(csvContent, accountId) {
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const transactions = [];
  
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    const values = lines[i].split(',').map(v => v.trim());
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    
    // Convert to transaction format
    const transaction = {
      id: `tx-${accountId}-${i}`,
      date: new Date(row.Date),
      description: row.Description,
      payee: row.Payee,
      category: row.Category,
      amount: parseFloat(row.Amount),
      balance: parseFloat(row.Balance || '0'),
      transactionType: row['Transaction Type'],
      accountId: accountId,
      isCategorized: row.Category && row.Category !== 'Transfer',
      isETransfer: row.Description.toLowerCase().includes('e-transfer') || 
                   row.Description.toLowerCase().includes('online transfer'),
      referenceNumber: row['Reference Number'] || null
    };
    
    transactions.push(transaction);
  }
  
  return transactions;
}

// Function to process all CSV files
function processAllCSVs() {
  console.log('🔄 Processing CSV files...');
  
  const csvFiles = [
    { path: 'scripts/chase_checking.csv', accountId: 'chase-checking-account' },
    { path: 'scripts/wells_fargo_savings.csv', accountId: 'wells-fargo-savings' },
    { path: 'scripts/bofa_business.csv', accountId: 'bofa-business' },
    { path: 'scripts/amex_credit_card.csv', accountId: 'amex-credit-card' }
  ];
  
  csvFiles.forEach(({ path: filePath, accountId }) => {
    try {
      const csvContent = fs.readFileSync(filePath, 'utf8');
      const transactions = parseCSVToTransactions(csvContent, accountId);
      
      // Find the corresponding account
      const account = mockAccounts.find(acc => acc.id === accountId);
      if (account) {
        account.transactions = transactions;
        console.log(`✅ Processed ${transactions.length} transactions for ${account.name}`);
      }
    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error.message);
    }
  });
  
  return mockAccounts;
}

// Function to generate mock data for the client detail page
function generateMockClientData() {
  const accounts = processAllCSVs();
  
  return {
    client: {
      id: 'client-1',
      name: 'Bryan Brosler',
      email: 'bryan@example.com',
      phone: '+1 (555) 123-4567',
      address: '123 Main St, Toronto, ON M5V 2H1',
      company: 'Brosler Consulting Inc.',
      taxId: '123456789',
      status: 'active',
      createdAt: '2024-01-15',
      updatedAt: '2024-08-03'
    },
    accounts: accounts,
    team: [
      {
        id: 'team-1',
        name: 'Sarah Johnson',
        role: 'Senior Accountant',
        email: 'sarah@broslerconsulting.com',
        avatar: '/assets/sarah-johnson.jpg',
        status: 'active'
      },
      {
        id: 'team-2',
        name: 'Mike Chen',
        role: 'Bookkeeper',
        email: 'mike@broslerconsulting.com',
        avatar: '/assets/mike-chen.jpg',
        status: 'active'
      }
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Review Q3 financial statements',
        description: 'Complete review of Q3 financial statements and prepare for board meeting',
        status: 'in-progress',
        priority: 'high',
        dueDate: '2024-08-15',
        assignedTo: 'Sarah Johnson'
      },
      {
        id: 'task-2',
        title: 'Reconcile credit card transactions',
        description: 'Review and categorize all credit card transactions for August',
        status: 'pending',
        priority: 'medium',
        dueDate: '2024-08-10',
        assignedTo: 'Mike Chen'
      }
    ],
    notes: [
      {
        id: 'note-1',
        title: 'Tax Planning Meeting',
        content: 'Discussed tax planning strategies for Q4. Need to review investment portfolio and consider tax-loss harvesting opportunities.',
        author: 'Sarah Johnson',
        createdAt: '2024-08-01',
        tags: ['tax', 'planning', 'investment']
      },
      {
        id: 'note-2',
        title: 'Expense Policy Update',
        content: 'Updated expense policy to include new categories for software subscriptions and remote work expenses.',
        author: 'Mike Chen',
        createdAt: '2024-07-28',
        tags: ['policy', 'expenses', 'remote-work']
      }
    ]
  };
}

// Export the functions
module.exports = {
  processAllCSVs,
  generateMockClientData,
  mockAccounts,
  mockPayees
};

// If running directly, process the CSVs
if (require.main === module) {
  const mockData = generateMockClientData();
  console.log('📊 Generated mock data:');
  console.log(`- Client: ${mockData.client.name}`);
  console.log(`- Accounts: ${mockData.accounts.length}`);
  console.log(`- Team members: ${mockData.team.length}`);
  console.log(`- Tasks: ${mockData.tasks.length}`);
  console.log(`- Notes: ${mockData.notes.length}`);
  
  // Save to a JSON file for easy access
  fs.writeFileSync('scripts/mock-client-data.json', JSON.stringify(mockData, null, 2));
  console.log('💾 Saved mock data to scripts/mock-client-data.json');
} 