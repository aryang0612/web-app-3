export interface MockClient {
  id: string;
  name: string;
  industry: string;
  description: string;
  logo?: string;
  primaryContact: {
    name: string;
    email: string;
    phone: string;
  };
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  lastActivity: string;
  transactionCount: number;
  totalRevenue: number;
}

export const mockClients: MockClient[] = [
  {
    id: 'client-001',
    name: 'TechCorp Solutions Inc.',
    industry: 'Technology',
    description: 'Software development company specializing in enterprise solutions',
    primaryContact: {
      name: 'Sarah Chen',
      email: 'sarah.chen@techcorp.com',
      phone: '(416) 555-0123'
    },
    status: 'active',
    createdAt: '2024-01-15',
    lastActivity: '2024-07-31',
    transactionCount: 156,
    totalRevenue: 284750.00
  },
  {
    id: 'client-002',
    name: 'Maple Leaf Consulting',
    industry: 'Professional Services',
    description: 'Management consulting firm serving mid-market businesses',
    primaryContact: {
      name: 'Michael Rodriguez',
      email: 'm.rodriguez@mapleleafconsulting.ca',
      phone: '(647) 555-0456'
    },
    status: 'active',
    createdAt: '2024-02-20',
    lastActivity: '2024-07-30',
    transactionCount: 89,
    totalRevenue: 142300.00
  },
  {
    id: 'client-003',
    name: 'Northern Lights Manufacturing',
    industry: 'Manufacturing',
    description: 'Custom metal fabrication and industrial equipment',
    primaryContact: {
      name: 'Jennifer Walsh',
      email: 'jennifer@northernlights.ca',
      phone: '(905) 555-0789'
    },
    status: 'active',
    createdAt: '2024-03-10',
    lastActivity: '2024-07-29',
    transactionCount: 234,
    totalRevenue: 567890.00
  },
  {
    id: 'client-004',
    name: 'Coastal Retail Group',
    industry: 'Retail',
    description: 'Multi-location retail chain specializing in outdoor equipment',
    primaryContact: {
      name: 'David Thompson',
      email: 'david.thompson@coastalretail.com',
      phone: '(604) 555-0321'
    },
    status: 'active',
    createdAt: '2024-01-08',
    lastActivity: '2024-07-28',
    transactionCount: 445,
    totalRevenue: 892450.00
  },
  {
    id: 'client-005',
    name: 'Bryan Brosler Enterprises',
    industry: 'Real Estate',
    description: 'Property development and investment firm',
    primaryContact: {
      name: 'Bryan Brosler',
      email: 'bryan@broslerenterprises.com',
      phone: '(403) 555-0654'
    },
    status: 'active',
    createdAt: '2024-04-12',
    lastActivity: '2024-07-31',
    transactionCount: 78,
    totalRevenue: 156780.00
  },
  {
    id: 'client-006',
    name: 'Alendaire Financial Services',
    industry: 'Financial Services',
    description: 'Investment advisory and wealth management services',
    primaryContact: {
      name: 'Amanda Foster',
      email: 'amanda.foster@alendaire.com',
      phone: '(514) 555-0987'
    },
    status: 'active',
    createdAt: '2024-02-28',
    lastActivity: '2024-07-27',
    transactionCount: 123,
    totalRevenue: 234560.00
  },
  {
    id: 'client-007',
    name: 'Beal & Harlow Law',
    industry: 'Legal Services',
    description: 'Corporate law firm specializing in business transactions',
    primaryContact: {
      name: 'Robert Beal',
      email: 'r.beal@bealharlow.com',
      phone: '(613) 555-0432'
    },
    status: 'active',
    createdAt: '2024-03-15',
    lastActivity: '2024-07-26',
    transactionCount: 67,
    totalRevenue: 189450.00
  },
  {
    id: 'client-008',
    name: 'Haircuts by Fred',
    industry: 'Personal Services',
    description: 'Premium hair salon and styling services',
    primaryContact: {
      name: 'Frederick Williams',
      email: 'fred@haircutsbyfred.ca',
      phone: '(780) 555-0765'
    },
    status: 'active',
    createdAt: '2024-05-03',
    lastActivity: '2024-07-25',
    transactionCount: 234,
    totalRevenue: 45678.00
  },
  {
    id: 'client-009',
    name: 'Sangeetic Studios',
    industry: 'Entertainment',
    description: 'Music production and recording studio',
    primaryContact: {
      name: 'Priya Patel',
      email: 'priya@sangeeticstudios.com',
      phone: '(416) 555-0543'
    },
    status: 'active',
    createdAt: '2024-04-22',
    lastActivity: '2024-07-24',
    transactionCount: 89,
    totalRevenue: 98765.00
  },
  {
    id: 'client-010',
    name: 'Sparx Motors',
    industry: 'Automotive',
    description: 'Luxury car dealership and service center',
    primaryContact: {
      name: 'Carlos Mendez',
      email: 'carlos@sparxmotors.com',
      phone: '(905) 555-0876'
    },
    status: 'active',
    createdAt: '2024-01-30',
    lastActivity: '2024-07-23',
    transactionCount: 567,
    totalRevenue: 1234567.00
  },
  {
    id: 'client-011',
    name: 'Tina MacIntosh Design',
    industry: 'Creative Services',
    description: 'Graphic design and branding agency',
    primaryContact: {
      name: 'Tina MacIntosh',
      email: 'tina@tinamacintoshdesign.com',
      phone: '(604) 555-0123'
    },
    status: 'active',
    createdAt: '2024-06-10',
    lastActivity: '2024-07-31',
    transactionCount: 45,
    totalRevenue: 67890.00
  },
  {
    id: 'client-012',
    name: 'Westports Estates',
    industry: 'Real Estate',
    description: 'Property management and residential development',
    primaryContact: {
      name: 'Elizabeth Westport',
      email: 'elizabeth@westportsestates.ca',
      phone: '(250) 555-0345'
    },
    status: 'active',
    createdAt: '2024-03-08',
    lastActivity: '2024-07-22',
    transactionCount: 178,
    totalRevenue: 345678.00
  }
];

export const getMockClients = () => mockClients;

export const getMockClientById = (id: string) => {
  return mockClients.find(client => client.id === id);
};

export const getDefaultClient = () => {
  return mockClients[0]; // TechCorp Solutions Inc.
}; 