export interface MockPayee {
  id: string;
  name: string;
  category: string;
  photoUrl?: string;
  description: string;
  commonAmounts: number[];
  frequency: 'high' | 'medium' | 'low';
  lastSeen: string;
  confidence: number;
  aiSuggestion?: string;
}

export const mockPayees: MockPayee[] = [
  // Food & Dining
  {
    id: 'payee-001',
    name: 'Starbucks',
    category: 'Food & Dining',
    photoUrl: '/payees/starbucks.jpg',
    description: 'Coffee shop chain',
    commonAmounts: [6.75, 8.50, 12.25, 15.99],
    frequency: 'high',
    lastSeen: '2024-07-08',
    confidence: 0.95
  },
  {
    id: 'payee-002',
    name: 'Chipotle',
    category: 'Food & Dining',
    photoUrl: '/payees/chipotle.jpg',
    description: 'Mexican fast-casual restaurant',
    commonAmounts: [12.85, 15.50, 18.75, 22.00],
    frequency: 'medium',
    lastSeen: '2024-07-27',
    confidence: 0.88
  },
  {
    id: 'payee-003',
    name: 'Olive Garden',
    category: 'Food & Dining',
    photoUrl: '/payees/olive-garden.jpg',
    description: 'Italian restaurant chain',
    commonAmounts: [67.34, 45.50, 89.99, 125.00],
    frequency: 'medium',
    lastSeen: '2024-07-15',
    confidence: 0.92
  },
  {
    id: 'payee-004',
    name: 'Whole Foods Market',
    category: 'Food & Dining',
    photoUrl: '/payees/whole-foods.jpg',
    description: 'Organic grocery store',
    commonAmounts: [89.23, 156.78, 143.22, 67.45],
    frequency: 'high',
    lastSeen: '2024-07-05',
    confidence: 0.97
  },
  {
    id: 'payee-005',
    name: 'Safeway',
    category: 'Food & Dining',
    photoUrl: '/payees/safeway.jpg',
    description: 'Grocery store chain',
    commonAmounts: [156.78, 89.45, 234.67, 78.90],
    frequency: 'high',
    lastSeen: '2024-07-19',
    confidence: 0.94
  },
  {
    id: 'payee-006',
    name: 'Trader Joe\'s',
    category: 'Food & Dining',
    photoUrl: '/payees/trader-joes.jpg',
    description: 'Specialty grocery store',
    commonAmounts: [67.45, 89.23, 123.45, 45.67],
    frequency: 'medium',
    lastSeen: '2024-07-03',
    confidence: 0.89
  },
  {
    id: 'payee-007',
    name: 'Blue Bottle Coffee',
    category: 'Food & Dining',
    photoUrl: '/payees/blue-bottle.jpg',
    description: 'Premium coffee chain',
    commonAmounts: [8.75, 12.50, 6.25, 15.99],
    frequency: 'medium',
    lastSeen: '2024-07-14',
    confidence: 0.91
  },
  {
    id: 'payee-008',
    name: 'The Cheesecake Factory',
    category: 'Food & Dining',
    photoUrl: '/payees/cheesecake-factory.jpg',
    description: 'Casual dining restaurant',
    commonAmounts: [89.67, 125.50, 156.78, 234.00],
    frequency: 'low',
    lastSeen: '2024-07-07',
    confidence: 0.87
  },
  {
    id: 'payee-009',
    name: 'Sushi Zen',
    category: 'Food & Dining',
    photoUrl: '/payees/sushi-zen.jpg',
    description: 'Japanese restaurant',
    commonAmounts: [95.80, 125.50, 156.78, 89.99],
    frequency: 'low',
    lastSeen: '2024-07-29',
    confidence: 0.85
  },
  {
    id: 'payee-010',
    name: 'Local Bistro',
    category: 'Food & Dining',
    photoUrl: '/payees/local-bistro.jpg',
    description: 'Local restaurant',
    commonAmounts: [76.23, 89.50, 125.00, 156.78],
    frequency: 'low',
    lastSeen: '2024-07-19',
    confidence: 0.82
  },

  // Shopping
  {
    id: 'payee-011',
    name: 'Amazon',
    category: 'Shopping',
    photoUrl: '/payees/amazon.jpg',
    description: 'Online retail giant',
    commonAmounts: [156.78, 143.67, 234.50, 567.99],
    frequency: 'high',
    lastSeen: '2024-07-25',
    confidence: 0.98
  },
  {
    id: 'payee-012',
    name: 'Etsy',
    category: 'Shopping',
    photoUrl: '/payees/etsy.jpg',
    description: 'Handmade and vintage marketplace',
    commonAmounts: [45.30, 67.89, 89.99, 125.50],
    frequency: 'medium',
    lastSeen: '2024-07-28',
    confidence: 0.90
  },
  {
    id: 'payee-013',
    name: 'Nordstrom',
    category: 'Shopping',
    photoUrl: '/payees/nordstrom.jpg',
    description: 'Department store',
    commonAmounts: [234.50, 156.78, 345.67, 567.89],
    frequency: 'medium',
    lastSeen: '2024-07-10',
    confidence: 0.93
  },
  {
    id: 'payee-014',
    name: 'Best Buy',
    category: 'Electronics',
    photoUrl: '/payees/best-buy.jpg',
    description: 'Electronics retailer',
    commonAmounts: [567.99, 234.50, 789.99, 1234.56],
    frequency: 'medium',
    lastSeen: '2024-07-15',
    confidence: 0.95
  },
  {
    id: 'payee-015',
    name: 'Home Depot',
    category: 'Home',
    photoUrl: '/payees/home-depot.jpg',
    description: 'Home improvement store',
    commonAmounts: [198.76, 234.50, 345.67, 567.89],
    frequency: 'medium',
    lastSeen: '2024-07-25',
    confidence: 0.91
  },

  // Transportation
  {
    id: 'payee-016',
    name: 'Shell',
    category: 'Transportation',
    photoUrl: '/payees/shell.jpg',
    description: 'Gas station chain',
    commonAmounts: [62.15, 52.18, 48.92, 58.32],
    frequency: 'high',
    lastSeen: '2024-07-30',
    confidence: 0.96
  },
  {
    id: 'payee-017',
    name: 'Chevron',
    category: 'Transportation',
    photoUrl: '/payees/chevron.jpg',
    description: 'Gas station chain',
    commonAmounts: [48.92, 52.18, 62.15, 58.32],
    frequency: 'medium',
    lastSeen: '2024-07-24',
    confidence: 0.89
  },
  {
    id: 'payee-018',
    name: '76',
    category: 'Transportation',
    photoUrl: '/payees/76.jpg',
    description: 'Gas station chain',
    commonAmounts: [58.32, 52.18, 62.15, 48.92],
    frequency: 'medium',
    lastSeen: '2024-07-05',
    confidence: 0.87
  },

  // Entertainment
  {
    id: 'payee-019',
    name: 'Netflix',
    category: 'Entertainment',
    photoUrl: '/payees/netflix.jpg',
    description: 'Streaming service',
    commonAmounts: [15.99, 19.99, 12.99, 9.99],
    frequency: 'high',
    lastSeen: '2024-07-08',
    confidence: 0.99
  },
  {
    id: 'payee-020',
    name: 'Spotify',
    category: 'Entertainment',
    photoUrl: '/payees/spotify.jpg',
    description: 'Music streaming service',
    commonAmounts: [9.99, 14.99, 19.99, 4.99],
    frequency: 'high',
    lastSeen: '2024-07-24',
    confidence: 0.98
  },
  {
    id: 'payee-021',
    name: 'AMC Theaters',
    category: 'Entertainment',
    photoUrl: '/payees/amc.jpg',
    description: 'Movie theater chain',
    commonAmounts: [32.50, 45.67, 67.89, 89.99],
    frequency: 'low',
    lastSeen: '2024-07-20',
    confidence: 0.85
  },

  // Travel
  {
    id: 'payee-022',
    name: 'Delta Airlines',
    category: 'Travel',
    photoUrl: '/payees/delta.jpg',
    description: 'Airline company',
    commonAmounts: [387.50, 567.89, 789.99, 1234.56],
    frequency: 'low',
    lastSeen: '2024-07-22',
    confidence: 0.92
  },
  {
    id: 'payee-023',
    name: 'Marriott',
    category: 'Travel',
    photoUrl: '/payees/marriott.jpg',
    description: 'Hotel chain',
    commonAmounts: [289.00, 345.67, 567.89, 789.99],
    frequency: 'low',
    lastSeen: '2024-07-17',
    confidence: 0.88
  },
  {
    id: 'payee-024',
    name: 'Enterprise',
    category: 'Travel',
    photoUrl: '/payees/enterprise.jpg',
    description: 'Car rental company',
    commonAmounts: [125.47, 234.56, 345.67, 456.78],
    frequency: 'low',
    lastSeen: '2024-07-18',
    confidence: 0.86
  },

  // Utilities
  {
    id: 'payee-025',
    name: 'Pacific Gas & Electric',
    category: 'Utilities',
    photoUrl: '/payees/pge.jpg',
    description: 'Electric utility company',
    commonAmounts: [127.45, 156.78, 234.56, 345.67],
    frequency: 'high',
    lastSeen: '2024-07-03',
    confidence: 0.97
  },
  {
    id: 'payee-026',
    name: 'Comcast',
    category: 'Utilities',
    photoUrl: '/payees/comcast.jpg',
    description: 'Internet and cable provider',
    commonAmounts: [79.99, 149.99, 89.99, 199.99],
    frequency: 'high',
    lastSeen: '2024-07-12',
    confidence: 0.96
  },
  {
    id: 'payee-027',
    name: 'Verizon',
    category: 'Utilities',
    photoUrl: '/payees/verizon.jpg',
    description: 'Phone and internet provider',
    commonAmounts: [85.42, 125.50, 156.78, 234.56],
    frequency: 'high',
    lastSeen: '2024-07-18',
    confidence: 0.95
  },

  // Healthcare
  {
    id: 'payee-028',
    name: 'CVS Pharmacy',
    category: 'Healthcare',
    photoUrl: '/payees/cvs.jpg',
    description: 'Pharmacy chain',
    commonAmounts: [24.87, 45.67, 67.89, 89.99],
    frequency: 'medium',
    lastSeen: '2024-07-14',
    confidence: 0.90
  },
  {
    id: 'payee-029',
    name: 'Walgreens',
    category: 'Healthcare',
    photoUrl: '/payees/walgreens.jpg',
    description: 'Pharmacy chain',
    commonAmounts: [32.18, 45.67, 67.89, 89.99],
    frequency: 'medium',
    lastSeen: '2024-07-12',
    confidence: 0.88
  },

  // Insurance
  {
    id: 'payee-030',
    name: 'State Farm',
    category: 'Insurance',
    photoUrl: '/payees/state-farm.jpg',
    description: 'Insurance company',
    commonAmounts: [165.00, 234.56, 345.67, 456.78],
    frequency: 'medium',
    lastSeen: '2024-07-22',
    confidence: 0.93
  },

  // Fitness
  {
    id: 'payee-031',
    name: 'Planet Fitness',
    category: 'Health & Fitness',
    photoUrl: '/payees/planet-fitness.jpg',
    description: 'Gym chain',
    commonAmounts: [29.99, 39.99, 49.99, 59.99],
    frequency: 'high',
    lastSeen: '2024-07-28',
    confidence: 0.94
  },

  // Housing
  {
    id: 'payee-032',
    name: 'Sunset Apartments',
    category: 'Housing',
    photoUrl: '/payees/sunset-apartments.jpg',
    description: 'Apartment complex',
    commonAmounts: [1850.00, 1950.00, 2050.00, 2150.00],
    frequency: 'high',
    lastSeen: '2024-07-03',
    confidence: 0.99
  },

  // Income
  {
    id: 'payee-033',
    name: 'WaterWorks Inc',
    category: 'Income',
    photoUrl: '/payees/waterworks.jpg',
    description: 'Technology company',
    commonAmounts: [3250.00, 3500.00, 3750.00, 4000.00],
    frequency: 'high',
    lastSeen: '2024-07-16',
    confidence: 0.98
  },

  // Banks
  {
    id: 'payee-034',
    name: 'Chase Bank',
    category: 'Income',
    photoUrl: '/payees/chase.jpg',
    description: 'Bank',
    commonAmounts: [2.14, 5.67, 8.90, 12.34],
    frequency: 'medium',
    lastSeen: '2024-07-31',
    confidence: 0.95
  },
  {
    id: 'payee-035',
    name: 'Chase ATM',
    category: 'Cash',
    photoUrl: '/payees/chase-atm.jpg',
    description: 'ATM withdrawal',
    commonAmounts: [80.00, 100.00, 120.00, 150.00],
    frequency: 'medium',
    lastSeen: '2024-07-30',
    confidence: 0.92
  },
  {
    id: 'payee-036',
    name: 'Wells Fargo',
    category: 'Income',
    photoUrl: '/payees/wells-fargo.jpg',
    description: 'Bank',
    commonAmounts: [19.58, 18.45, 25.67, 30.89],
    frequency: 'medium',
    lastSeen: '2024-07-31',
    confidence: 0.94
  },
  {
    id: 'payee-037',
    name: 'Bank of America',
    category: 'Income',
    photoUrl: '/payees/bank-of-america.jpg',
    description: 'Bank',
    commonAmounts: [12.67, 15.89, 20.45, 25.67],
    frequency: 'medium',
    lastSeen: '2024-07-31',
    confidence: 0.93
  },

  // Business
  {
    id: 'payee-038',
    name: 'ABC Marketing LLC',
    category: 'Income',
    photoUrl: '/payees/abc-marketing.jpg',
    description: 'Marketing agency',
    commonAmounts: [4500.00, 5000.00, 5500.00, 6000.00],
    frequency: 'medium',
    lastSeen: '2024-07-02',
    confidence: 0.90
  },
  {
    id: 'payee-039',
    name: 'XYZ Corp',
    category: 'Income',
    photoUrl: '/payees/xyz-corp.jpg',
    description: 'Technology corporation',
    commonAmounts: [2800.00, 3200.00, 3600.00, 4000.00],
    frequency: 'medium',
    lastSeen: '2024-07-09',
    confidence: 0.89
  },
  {
    id: 'payee-040',
    name: 'Tech Innovations Inc',
    category: 'Income',
    photoUrl: '/payees/tech-innovations.jpg',
    description: 'Technology company',
    commonAmounts: [3200.00, 3600.00, 4000.00, 4400.00],
    frequency: 'medium',
    lastSeen: '2024-07-15',
    confidence: 0.91
  },
  {
    id: 'payee-041',
    name: 'StartUp Solutions',
    category: 'Income',
    photoUrl: '/payees/startup-solutions.jpg',
    description: 'Startup consulting',
    commonAmounts: [1900.00, 2200.00, 2500.00, 2800.00],
    frequency: 'low',
    lastSeen: '2024-07-22',
    confidence: 0.87
  },
  {
    id: 'payee-042',
    name: 'Global Tech Partners',
    category: 'Income',
    photoUrl: '/payees/global-tech.jpg',
    description: 'Global technology firm',
    commonAmounts: [5200.00, 5800.00, 6400.00, 7000.00],
    frequency: 'low',
    lastSeen: '2024-07-30',
    confidence: 0.85
  },

  // Business Expenses
  {
    id: 'payee-043',
    name: '123876 Ltd.',
    category: 'Business Expenses',
    photoUrl: '/payees/downtown-office.jpg',
    description: 'Office space rental',
    commonAmounts: [2200.00, 2400.00, 2600.00, 2800.00],
    frequency: 'high',
    lastSeen: '2024-07-03',
    confidence: 0.96
  },
  {
    id: 'payee-044',
    name: 'Adobe Creative Suite',
    category: 'Business Expenses',
    photoUrl: '/payees/adobe.jpg',
    description: 'Software subscription',
    commonAmounts: [79.99, 89.99, 99.99, 109.99],
    frequency: 'high',
    lastSeen: '2024-07-05',
    confidence: 0.95
  },
  {
    id: 'payee-045',
    name: 'DigitalOcean',
    category: 'Business Expenses',
    photoUrl: '/payees/digitalocean.jpg',
    description: 'Cloud hosting provider',
    commonAmounts: [35.00, 45.00, 55.00, 65.00],
    frequency: 'high',
    lastSeen: '2024-07-05',
    confidence: 0.94
  },
  {
    id: 'payee-046',
    name: 'Staples',
    category: 'Business Expenses',
    photoUrl: '/payees/staples.jpg',
    description: 'Office supplies store',
    commonAmounts: [156.78, 234.56, 345.67, 456.78],
    frequency: 'medium',
    lastSeen: '2024-07-08',
    confidence: 0.90
  },
  {
    id: 'payee-047',
    name: 'Jane Smith Design',
    category: 'Business Expenses',
    photoUrl: '/payees/jane-smith.jpg',
    description: 'Freelance designer',
    commonAmounts: [850.00, 950.00, 1050.00, 1150.00],
    frequency: 'medium',
    lastSeen: '2024-07-10',
    confidence: 0.88
  },
  {
    id: 'payee-048',
    name: 'Comcast Business',
    category: 'Business Expenses',
    photoUrl: '/payees/comcast-business.jpg',
    description: 'Business internet service',
    commonAmounts: [149.99, 169.99, 189.99, 209.99],
    frequency: 'high',
    lastSeen: '2024-07-12',
    confidence: 0.93
  },
  {
    id: 'payee-049',
    name: 'Google Ads',
    category: 'Business Expenses',
    photoUrl: '/payees/google-ads.jpg',
    description: 'Online advertising platform',
    commonAmounts: [450.00, 550.00, 650.00, 750.00],
    frequency: 'medium',
    lastSeen: '2024-07-16',
    confidence: 0.89
  },
  {
    id: 'payee-050',
    name: 'Best Buy Business',
    category: 'Business Expenses',
    photoUrl: '/payees/best-buy-business.jpg',
    description: 'Business electronics retailer',
    commonAmounts: [1249.99, 1499.99, 1749.99, 1999.99],
    frequency: 'low',
    lastSeen: '2024-07-18',
    confidence: 0.86
  },
  {
    id: 'payee-051',
    name: 'Progressive Commercial',
    category: 'Business Expenses',
    photoUrl: '/payees/progressive-commercial.jpg',
    description: 'Business insurance',
    commonAmounts: [287.50, 325.00, 362.50, 400.00],
    frequency: 'medium',
    lastSeen: '2024-07-19',
    confidence: 0.87
  },
  {
    id: 'payee-052',
    name: 'QuickBooks',
    category: 'Business Expenses',
    photoUrl: '/payees/quickbooks.jpg',
    description: 'Accounting software',
    commonAmounts: [45.00, 55.00, 65.00, 75.00],
    frequency: 'high',
    lastSeen: '2024-07-24',
    confidence: 0.94
  },
  {
    id: 'payee-053',
    name: 'The Capital Grille',
    category: 'Business Expenses',
    photoUrl: '/payees/capital-grille.jpg',
    description: 'Upscale restaurant',
    commonAmounts: [127.85, 156.78, 234.56, 345.67],
    frequency: 'low',
    lastSeen: '2024-07-25',
    confidence: 0.84
  },

  // Fees
  {
    id: 'payee-054',
    name: 'American Express',
    category: 'Fees',
    photoUrl: '/payees/amex.jpg',
    description: 'Credit card company',
    commonAmounts: [25.00, 35.00, 45.00, 55.00],
    frequency: 'low',
    lastSeen: '2024-07-31',
    confidence: 0.90
  },

  // Transfers
  {
    id: 'payee-055',
    name: 'Internal Transfer',
    category: 'Transfer',
    photoUrl: '/payees/internal-transfer.jpg',
    description: 'Internal account transfer',
    commonAmounts: [500.00, 800.00, 1000.00, 1500.00],
    frequency: 'medium',
    lastSeen: '2024-07-22',
    confidence: 0.85
  },
  {
    id: 'payee-056',
    name: 'Ally Bank',
    category: 'Transfer',
    photoUrl: '/payees/ally-bank.jpg',
    description: 'Online bank transfer',
    commonAmounts: [1500.00, 2000.00, 2500.00, 3000.00],
    frequency: 'low',
    lastSeen: '2024-07-18',
    confidence: 0.83
  },
  {
    id: 'payee-057',
    name: 'Vanguard',
    category: 'Investment',
    photoUrl: '/payees/vanguard.jpg',
    description: 'Investment company',
    commonAmounts: [2000.00, 2500.00, 3000.00, 3500.00],
    frequency: 'low',
    lastSeen: '2024-07-05',
    confidence: 0.86
  },
  {
    id: 'payee-058',
    name: 'Fidelity',
    category: 'Investment',
    photoUrl: '/payees/fidelity.jpg',
    description: 'Investment company',
    commonAmounts: [1000.00, 1500.00, 2000.00, 2500.00],
    frequency: 'low',
    lastSeen: '2024-07-25',
    confidence: 0.84
  }
];

export const findSimilarPayees = (searchTerm: string, amount?: number): MockPayee[] => {
  const normalizedSearch = searchTerm.toLowerCase();
  
  return mockPayees
    .filter(payee => {
      const nameMatch = payee.name.toLowerCase().includes(normalizedSearch);
      const descriptionMatch = payee.description.toLowerCase().includes(normalizedSearch);
      
      if (amount) {
        const amountMatch = payee.commonAmounts.some(commonAmount => 
          Math.abs(commonAmount - Math.abs(amount)) < 10
        );
        return (nameMatch || descriptionMatch) && amountMatch;
      }
      
      return nameMatch || descriptionMatch;
    })
    .sort((a, b) => {
      // Sort by confidence first, then by frequency
      if (a.confidence !== b.confidence) {
        return b.confidence - a.confidence;
      }
      
      const frequencyOrder = { high: 3, medium: 2, low: 1 };
      return frequencyOrder[b.frequency] - frequencyOrder[a.frequency];
    })
    .slice(0, 5); // Return top 5 matches
};

export const getPayeeById = (id: string): MockPayee | undefined => {
  return mockPayees.find(payee => payee.id === id);
};

export const getPayeeByName = (name: string): MockPayee | undefined => {
  return mockPayees.find(payee => payee.name.toLowerCase() === name.toLowerCase());
}; 