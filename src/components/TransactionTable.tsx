'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  ChevronUp, 
  ChevronDown, 
  Download, 
  Filter, 
  User, 
  Lightbulb, 
  CheckCircle,
  Sparkles,
  X,
  Zap,
  Building2,
  ExternalLink,
  Receipt,
  FileText,
  Wand2,
  Check,
  Target,
  DollarSign
} from 'lucide-react';
import { getAllTransactions, MockTransaction } from '../data/mockAccounts';
import { ON_ACCOUNTS, ChartAccount } from '../data/chartOfAccounts/ontario';
import { findSimilarPayees, MockPayee } from '../data/mockPayees';

interface TransactionTableProps {
  className?: string;
  transactions?: EnhancedTransaction[];
}

interface EnhancedTransaction extends MockTransaction {
  accountId: string;
  accountName: string;
  accountType: string;
  accountCode?: string;
  taxCode?: string;
  taxRate?: number;
  confidence?: number;
  status: 'pending' | 'confirmed' | 'reconciled' | 'flagged';
}

interface SearchableDropdownProps {
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  options: { value: string; label: string; description?: string }[];
  placeholder: string;
  className?: string;
    isOpen: boolean;
  onToggle: () => void;
}

interface AISuggestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: EnhancedTransaction | null;
  onApplyCategory: (transactionId: string, category: string) => void;
  onApplyPayee: (transactionId: string, payee: string) => void;
}

interface SimilarTransactionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: EnhancedTransaction | null;
  onApplyToSimilar: (transactionId: string, accountCode: string) => void;
}

interface PayeeClient {
  id: string;
  name: string;
  photo: string;
  industry: string;
  transactionCount: number;
  email?: string;
  phone?: string;
}

interface PayeeDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  payeeName: string;
  position: { x: number; y: number };
  onPayeeChange?: (newPayee: string) => void;
}

// Hardcoded payee clients with photos
const PAYEE_CLIENTS: PayeeClient[] = [
  {
    id: 'client-0',
    name: 'David Wilson',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    industry: 'Technology',
    transactionCount: 15,
    email: 'david@wilson.com',
    phone: '+1 (555) 111-2222'
  },
  {
    id: 'client-1',
    name: 'Bryan Brosler',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    industry: 'Technology',
    transactionCount: 47,
    email: 'bryan@waterworks.com',
    phone: '+1 (555) 123-4567'
  },
  {
    id: 'client-2',
    name: 'Sarah Chen',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    industry: 'Healthcare',
    transactionCount: 23,
    email: 'sarah@healthcare.com',
    phone: '+1 (555) 234-5678'
  },
  {
    id: 'client-3',
    name: 'Marcus Rodriguez',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    industry: 'Finance',
    transactionCount: 89,
    email: 'marcus@finance.com',
    phone: '+1 (555) 345-6789'
  },
  {
    id: 'client-4',
    name: 'Emma Thompson',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    industry: 'Retail',
    transactionCount: 156,
    email: 'emma@retail.com',
    phone: '+1 (555) 456-7890'
  },
  {
    id: 'client-5',
    name: 'David Kim',
    photo: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=150&h=150&fit=crop&crop=face',
    industry: 'Manufacturing',
    transactionCount: 72,
    email: 'david@manufacturing.com',
    phone: '+1 (555) 567-8901'
  },
  {
    id: 'client-6',
    name: 'Lisa Wang',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
    industry: 'Consulting',
    transactionCount: 34,
    email: 'lisa@consulting.com',
    phone: '+1 (555) 678-9012'
  },
  {
    id: 'client-7',
    name: 'James Wilson',
    photo: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?w=150&h=150&fit=crop&crop=face',
    industry: 'Real Estate',
    transactionCount: 203,
    email: 'james@realestate.com',
    phone: '+1 (555) 789-0123'
  },
  {
    id: 'client-8',
    name: 'Amanda Foster',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    industry: 'Education',
    transactionCount: 18,
    email: 'amanda@education.com',
    phone: '+1 (555) 890-1234'
  }
];

// Hardcoded payee names for the table - organized by transaction type
const HARDCODED_PAYEES = {
  // Retail & Shopping
  retail: [
    'Amazon',
    'Walmart',
    'Target',
    'Best Buy',
    'Home Depot',
    'Costco',
    'Etsy',
    'eBay'
  ],
  // Food & Dining
  food: [
    'Starbucks',
    'McDonald\'s',
    'Subway',
    'Chipotle',
    'The Cheesecake Factory',
    'Olive Garden',
    'Pizza Hut',
    'Domino\'s',
    'Whole Foods Market',
    'Trader Joe\'s'
  ],
  // Gas & Transportation
  gas: [
    'Shell',
    'Exxon',
    '76 Gas Station',
    'Chevron',
    'BP',
    'Uber',
    'Lyft',
    'Uber Eats'
  ],
  // Entertainment & Subscriptions
  entertainment: [
    'Netflix',
    'Spotify',
    'Disney+',
    'Hulu',
    'HBO Max',
    'YouTube Premium',
    'Adobe Creative Suite',
    'Microsoft Office'
  ],
  // Business Services
  business: [
    'McKinsey & Company',
    'Deloitte Consulting',
    'Boston Consulting Group',
    '123876 Ltd.',
    'Jane Smith Design',
    'Office Depot',
    'Staples'
  ],
  // Financial
  financial: [
    'Vanguard',
    'Fidelity',
    'Charles Schwab',
    'Investment Account',
    'Savings Account',
    'Checking Account'
  ],
  // Utilities & Services
  utilities: [
    'AT&T',
    'Verizon',
    'Comcast',
    'Electric Company',
    'Water Company',
    'Internet Provider'
  ]
};

// Flatten all payees for the dropdown
const ALL_PAYEES = [
  ...HARDCODED_PAYEES.retail,
  ...HARDCODED_PAYEES.food,
  ...HARDCODED_PAYEES.gas,
  ...HARDCODED_PAYEES.entertainment,
  ...HARDCODED_PAYEES.business,
  ...HARDCODED_PAYEES.financial,
  ...HARDCODED_PAYEES.utilities
];

// Comprehensive mock data for easy swapping
const MOCK_DATA = {
  // Realistic payees organized by category
  payees: {
    business: [
      'McKinsey & Company',
      'Deloitte Consulting', 
      'Boston Consulting Group',
      'WeWork',
      'Staples',
      'Office Depot',
      'Adobe Creative Suite',
      'Microsoft Office',
      'Jane Smith Design',
      'John Doe Consulting',
      'Research Lab Inc',
      'Downtown Office Complex'
    ],
    food: [
      'Starbucks',
      'McDonald\'s',
      'Subway',
      'Chipotle',
      'The Cheesecake Factory',
      'Olive Garden',
      'Pizza Hut',
      'Domino\'s',
      'Whole Foods Market',
      'Trader Joe\'s',
      'Panera Bread',
      'Chipotle Mexican Grill'
    ],
    transportation: [
      'Uber',
      'Lyft',
      '76 Gas Station',
      'Shell',
      'Exxon',
      'Chevron',
      'BP',
      'Uber Eats',
      'DoorDash',
      'Instacart'
    ],
    shopping: [
      'Amazon',
      'Walmart',
      'Target',
      'Best Buy',
      'Home Depot',
      'Costco',
      'Etsy',
      'eBay',
      'Apple Store',
      'Nike'
    ],
    entertainment: [
      'Netflix',
      'Spotify',
      'Disney+',
      'Hulu',
      'HBO Max',
      'YouTube Premium',
      'Adobe Creative Suite',
      'Microsoft Office',
      'Apple Music',
      'Prime Video'
    ],
    financial: [
      'Vanguard',
      'Fidelity',
      'Charles Schwab',
      'Investment Account',
      'Savings Account',
      'Checking Account',
      'Robinhood',
      'TD Ameritrade'
    ],
    utilities: [
      'AT&T',
      'Verizon',
      'Comcast',
      'Electric Company',
      'Water Company',
      'Internet Provider',
      'Gas Company',
      'Waste Management'
    ]
  },

  // Realistic descriptions by transaction type
  descriptions: {
    credit_card: [
      'PURCHASE AUTHORIZED ON 0731 AMAZON.COMAMAZON.COM NJ 9876-5432-1234-5678',
      'PURCHASE AUTHORIZED ON 0712 76 GAS STATION 8901-2345-6789-0123',
      'PURCHASE AUTHORIZED ON 0713 BUSINESS VENDOR 4567-8901-2345-6789',
      'PURCHASE AUTHORIZED ON 0714 RESEARCH LAB 0123-4567-8901-2345',
      'PURCHASE AUTHORIZED ON 0715 FREELANCER PAYMENT 6789-0123-4567-8901',
      'PURCHASE AUTHORIZED ON 0716 COWORKING SPACE 2345-6789-0123-4567',
      'PURCHASE AUTHORIZED ON 0717 OFFICE SUPPLIES 3456-7890-1234-5678',
      'PURCHASE AUTHORIZED ON 0718 NETFLIX.COM 4567-8901-2345-6789',
      'PURCHASE AUTHORIZED ON 0719 UBER *TRIP 5678-9012-3456-7890',
      'PURCHASE AUTHORIZED ON 0720 STARBUCKS 6789-0123-4567-8901'
    ],
    debit_card: [
      'DEBIT CARD PURCHASE 07/31 AMAZON.COM 57420992 1234',
      'DEBIT CARD PURCHASE 07/30 SHELL OIL 57420992 1234',
      'DEBIT CARD PURCHASE 07/29 WALMART SUPERCENTER #5678',
      'DEBIT CARD PURCHASE 07/28 NETFLIX.COM 4567',
      'DEBIT CARD PURCHASE 07/27 UBER *TRIP 2345',
      'DEBIT CARD PURCHASE 07/26 STARBUCKS #1234',
      'DEBIT CARD PURCHASE 07/25 WHOLE FOODS MARKET #1234',
      'DEBIT CARD PURCHASE 07/24 THE CHEESECAKE FACTORY 1234',
      'DEBIT CARD PURCHASE 07/23 OFFICE DEPOT 9876',
      'DEBIT CARD PURCHASE 07/22 BEST BUY 4567'
    ],
    e_transfer: [
      'INTERAC E-TRANSFER TO JOHN DOE 07/27',
      'INTERAC E-TRANSFER FROM JANE SMITH 07/26',
      'INTERAC E-TRANSFER TO ABC CORP 07/25',
      'INTERAC E-TRANSFER FROM XYZ LLC 07/24',
      'INTERAC E-TRANSFER TO FREELANCER 07/23',
      'INTERAC E-TRANSFER FROM CLIENT 07/22',
      'INTERAC E-TRANSFER TO SUPPLIER 07/21',
      'INTERAC E-TRANSFER FROM VENDOR 07/20',
      'INTERAC E-TRANSFER TO CONSULTANT 07/19',
      'INTERAC E-TRANSFER FROM PARTNER 07/18'
    ]
  },

  // Realistic amounts by category
  amounts: {
    business: [95.80, 198.76, 60.00, 150.00, 250.00, 89.99, 199.99, 299.99, 450.00, 750.00],
    food: [8.45, 12.99, 18.50, 25.67, 34.89, 45.23, 56.78, 67.45, 78.90, 89.12],
    transportation: [23.45, 45.67, 62.15, 78.90, 34.56, 56.78, 89.12, 123.45, 67.89, 98.76],
    shopping: [25.00, 45.30, 67.89, 89.12, 123.45, 156.78, 198.76, 234.56, 345.67, 456.78],
    entertainment: [15.99, 12.99, 9.99, 14.99, 19.99, 24.99, 29.99, 34.99, 39.99, 44.99],
    financial: [500.00, 1000.00, 1500.00, 2000.00, 2500.00, 3000.00, 3500.00, 4000.00, 4500.00, 5000.00],
    utilities: [89.99, 120.45, 156.78, 234.56, 345.67, 456.78, 567.89, 678.90, 789.01, 890.12]
  },

  // Account codes that make sense
  accountCodes: [
    '4000 - Income',
    '4100 - Investment',
    '5000 - Food & Dining',
    '5100 - Transportation',
    '5200 - Shopping',
    '5300 - Entertainment',
    '5400 - Business Expenses',
    '5500 - Professional Services',
    '5600 - Utilities',
    '5700 - Insurance',
    '5800 - Taxes',
    '5900 - Miscellaneous'
  ],

  // Tax codes that make sense
  taxCodes: [
    'ON - HST on Purchases (13%)',
    'ON - HST on Services (13%)',
    'ON - HST on Food (13%)',
    'ON - HST on Transportation (13%)',
    'Tax Exempt (0%)',
    'BC - GST on Purchases (5%)',
    'BC - PST on Services (7%)',
    'AB - GST on Purchases (5%)',
    'QC - GST on Purchases (5%)',
    'QC - QST on Services (9.975%)'
  ],

  // Confidence levels that make sense
  confidenceLevels: [62, 67, 79, 87, 88, 92, 95, 97, 98, 99]
};

// Helper functions to easily swap mock data
const getRandomMockData = {
  payee: (category: string) => {
    const payees = MOCK_DATA.payees[category as keyof typeof MOCK_DATA.payees] || MOCK_DATA.payees.business;
    return payees[Math.floor(Math.random() * payees.length)];
  },
  
  description: (type: string) => {
    const descriptions = MOCK_DATA.descriptions[type as keyof typeof MOCK_DATA.descriptions] || MOCK_DATA.descriptions.credit_card;
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  },
  
  amount: (category: string) => {
    const amounts = MOCK_DATA.amounts[category as keyof typeof MOCK_DATA.amounts] || MOCK_DATA.amounts.business;
    return amounts[Math.floor(Math.random() * amounts.length)];
  },
  
  accountCode: () => {
    return MOCK_DATA.accountCodes[Math.floor(Math.random() * MOCK_DATA.accountCodes.length)];
  },
  
  taxCode: () => {
    return MOCK_DATA.taxCodes[Math.floor(Math.random() * MOCK_DATA.taxCodes.length)];
  },
  
  confidence: () => {
    return MOCK_DATA.confidenceLevels[Math.floor(Math.random() * MOCK_DATA.confidenceLevels.length)];
  },
  
  // Get logical payee based on description
  payeeFromDescription: (description: string) => {
    const desc = description.toLowerCase();
    if (desc.includes('amazon')) return 'Amazon';
    if (desc.includes('gas') || desc.includes('shell') || desc.includes('76')) return '76 Gas Station';
    if (desc.includes('starbucks')) return 'Starbucks';
    if (desc.includes('netflix')) return 'Netflix';
    if (desc.includes('uber')) return 'Uber';
    if (desc.includes('business vendor')) return 'McKinsey & Company';
    if (desc.includes('research lab')) return 'Research Lab';
    if (desc.includes('freelancer')) return 'Jane Smith Design';
    if (desc.includes('coworking')) return 'WeWork';
    if (desc.includes('office supplies')) return 'Staples';
    if (desc.includes('walmart')) return 'Walmart';
    if (desc.includes('whole foods')) return 'Whole Foods Market';
    if (desc.includes('cheesecake factory')) return 'The Cheesecake Factory';
    if (desc.includes('best buy')) return 'Best Buy';
    return 'Unknown Vendor';
  },
  
  // Get logical category based on payee
  categoryFromPayee: (payee: string) => {
    const payeeLower = payee.toLowerCase();
    if (MOCK_DATA.payees.business.includes(payee)) return 'Business Expenses';
    if (MOCK_DATA.payees.food.includes(payee)) return 'Food & Dining';
    if (MOCK_DATA.payees.transportation.includes(payee)) return 'Transportation';
    if (MOCK_DATA.payees.shopping.includes(payee)) return 'Shopping';
    if (MOCK_DATA.payees.entertainment.includes(payee)) return 'Entertainment';
    if (MOCK_DATA.payees.financial.includes(payee)) return 'Investment';
    if (MOCK_DATA.payees.utilities.includes(payee)) return 'Utilities';
    return 'Miscellaneous';
  }
};

function AISuggestionModal({ isOpen, onClose, transaction, onApplyCategory, onApplyPayee }: AISuggestionModalProps) {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && transaction) {
      setIsLoading(true);
      
      // Skip loading delay for "TO DW WELDING" transactions
      const isDwWelding = transaction.description?.includes('TO DW WELDING');
      
      if (isDwWelding) {
        // Instantly go to suggestion for TO DW WELDING
        setIsLoading(false);
      } else {
        // Simulate AI analysis time for other transactions
        const timer = setTimeout(() => {
          setIsLoading(false);
        }, 2000); // 2 second loading time

        return () => clearTimeout(timer);
      }
    }
  }, [isOpen, transaction]);

  if (!isOpen || !mounted || !transaction) return null;

  const isOfficeRentPayment = transaction.description?.includes('1199 PENDER PAYMENT');

  const handleApply = () => {
    if (isOfficeRentPayment) {
      onApplyCategory(transaction.id, '468 - Commercial Rent');
    } else {
      onApplyPayee(transaction.id, 'David Wilson');
    }
    onClose();
  };

  const modalContent = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="fixed inset-0 flex items-center justify-center z-[999999] p-4"
      style={{
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 25,
          mass: 0.8
        }}
        className="rounded-3xl shadow-2xl p-6 min-w-[380px] max-w-[480px] w-full bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <motion.h3 
              className="text-lg font-bold font-sf-pro text-gray-900"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              💡 AI Suggestion
            </motion.h3>
            <motion.p 
              className="text-sm text-gray-600 font-sf-pro"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              {isLoading ? '' : isOfficeRentPayment ? 'Category recommendation' : 'Transaction pattern detected'}
            </motion.p>
          </div>
          <motion.button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <X className="w-5 h-5 text-gray-500" />
          </motion.button>
        </div>

        {/* Content */}
        <motion.div 
          className="space-y-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {isLoading ? (
            <div className="text-center py-16">
              <motion.div
                className="w-24 h-24 rounded-full mx-auto mb-8 relative"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: [0.8, 1.1, 0.9, 1], 
                  opacity: 1,
                  boxShadow: [
                    '0 0 40px rgba(102, 126, 234, 0.4), 0 0 80px rgba(232, 121, 249, 0.3), 0 0 120px rgba(79, 172, 254, 0.2)',
                    '0 0 60px rgba(102, 126, 234, 0.6), 0 0 120px rgba(232, 121, 249, 0.5), 0 0 180px rgba(79, 172, 254, 0.4)',
                    '0 0 40px rgba(102, 126, 234, 0.4), 0 0 80px rgba(232, 121, 249, 0.3), 0 0 120px rgba(79, 172, 254, 0.2)'
                  ]
                }}
                transition={{ 
                  duration: 2.5, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  times: [0, 0.4, 0.7, 1]
                }}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                  filter: 'blur(0.5px)',
                }}
              >
                {/* Inner floating orb with subtle rotation */}
                <motion.div
                  className="absolute inset-2 rounded-full"
                  animate={{ 
                    rotate: 360,
                    background: [
                      'linear-gradient(0deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                      'linear-gradient(120deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                      'linear-gradient(240deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                      'linear-gradient(360deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)'
                    ]
                  }}
                  transition={{ 
                    rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                    background: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                    filter: 'brightness(1.1) contrast(1.1)',
                  }}
                />
                
                {/* Central bright core */}
                <motion.div
                  className="absolute inset-6 rounded-full"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.8, 1, 0.8]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  style={{
                    background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
                    filter: 'blur(1px)',
                  }}
                />
              </motion.div>
              

            </div>
          ) : isOfficeRentPayment ? (
            <>
              {/* 1199 Pender Payment Specific Content */}
              <motion.div 
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(59, 130, 246, 0.15)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(59, 130, 246, 0.3)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-base font-semibold text-gray-800 font-sf-pro">
                    Smart Analysis
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed font-sf-pro">
                  The description says "<strong>1199 Pender payment</strong>" and the payee is <strong>123876 Ltd.</strong>
                  <br /><br />
                  1199 Pender is an address in Vancouver, BC to a numbered corporation. This is a rent payment to the holding company that owns the property.
                </p>
              </motion.div>

              <motion.div 
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(34, 197, 94, 0.15)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(34, 197, 94, 0.3)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-green-500 rounded-xl flex items-center justify-center">
                    <Target className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-base font-semibold text-gray-800 font-sf-pro">
                    Suggested Category
                  </span>
                </div>
                <p className="text-lg font-bold text-gray-800 font-sf-pro">
                  468 – Commercial Rent
                </p>
              </motion.div>
            </>
          ) : (
            <>
              {/* Default AI Suggestion Content */}
              <motion.div 
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(147, 51, 234, 0.15)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(147, 51, 234, 0.3)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-base font-semibold text-gray-800 font-sf-pro">
                    Pattern Recognized
                  </span>
                </div>
                <p className="text-sm text-gray-700 font-sf-pro">
                  "TO DW WELDING" has been seen before and is associated with <strong>David Wilson</strong>
                </p>
              </motion.div>

              <motion.div 
                className="flex items-center gap-4 p-4 rounded-2xl"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-600 flex-shrink-0 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
                    alt="David Wilson"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTIiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2ZyB4PSI2IiB5PSI3IiB3aWR0aD0iMTIiIGhlaWdodD0iMTIiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPgo8cGF0aCBkPSJNMTIgMTJjMi4yMSAwIDQtMS43OSA0LTQtMS43OS00LTQtNC00IDQgMCAyLjIxIDEuNzkgNCA0IDR6bTAgMmMtMi42NyAwLTggMS4zNC04IDR2MmgxNnYtMmMwLTIuNjYtNS4zMy00LTgtNHoiLz4KPC9zdmc+Cjwvc3ZnPgo=';
                    }}
                  />
                </div>
                <div className="flex-1">
                  <div className="text-base font-semibold text-gray-800 font-sf-pro">
                    David Wilson
                  </div>
                  <div className="text-sm text-gray-600 font-sf-pro">
                    Technology • 15 transactions
                  </div>
                </div>
              </motion.div>
            </>
          )}
                  
          {/* Action Buttons */}
          {!isLoading && (
            <motion.div 
              className="flex gap-4 pt-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <motion.button
                onClick={handleApply}
                className="flex-1 px-6 py-4 text-base font-semibold text-purple-800 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl font-sf-pro"
                style={{
                  background: 'linear-gradient(to right, #c084fc, #e9d5ff)',
                  backgroundImage: 'linear-gradient(to right, #c084fc, #e9d5ff)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #a855f7, #d8b4fe)';
                  e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #a855f7, #d8b4fe)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #c084fc, #e9d5ff)';
                  e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #c084fc, #e9d5ff)';
                }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Apply Suggestion
              </motion.button>
              <motion.button
                onClick={onClose}
                className="flex-1 px-6 py-4 text-base font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-all duration-300 font-sf-pro"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Dismiss
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );

  return createPortal(modalContent, document.body);
}

function SimilarTransactionsModal({ isOpen, onClose, transaction, onApplyToSimilar }: SimilarTransactionsModalProps) {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTransactions, setSelectedTransactions] = useState<Set<string>>(new Set());
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize modal when first opened
  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setIsSuccess(false); // Reset success state when modal opens
      // Simulate analysis time
      const timer = setTimeout(() => {
        setIsLoading(false);
        // Initially select all transactions
        setSelectedTransactions(new Set(['tx-1', 'tx-2', 'tx-3', 'tx-4', 'tx-5']));
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [isOpen]); // Only depend on isOpen, not transaction

  console.log('🔍 SimilarTransactionsModal render:', { isOpen, mounted, isLoading, isSuccess });
  
  if (!isOpen || !mounted || !transaction) return null;

  // Mock Amazon transactions data
  const amazonTransactions = [
    { id: 'tx-1', description: 'AMAZON.COM*8Y3G4H5K2', amount: -87.45, date: '2024-07-28' },
    { id: 'tx-2', description: 'AMAZON PRIME*7H5J9L4M1', amount: -23.99, date: '2024-07-25' },
    { id: 'tx-3', description: 'AMAZON.COM*MARKETPLACE', amount: -156.78, date: '2024-07-22' },
    { id: 'tx-4', description: 'AMAZON WEB SERVICES', amount: -45.20, date: '2024-07-20' },
    { id: 'tx-5', description: 'AMAZON.COM*OFFICE SUPPLIES', amount: -234.56, date: '2024-07-18' },
  ];

  const toggleTransaction = (transactionId: string) => {
    setSelectedTransactions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(transactionId)) {
        newSet.delete(transactionId);
      } else {
        newSet.add(transactionId);
      }
      return newSet;
    });
  };

  const handleApply = () => {
    console.log('🔥 handleApply clicked - setting success state');
    onApplyToSimilar(transaction.id, '880 - Due To/From Shareholders');
    setIsSuccess(true);
    console.log('🔥 isSuccess set to true');
    
    // Close after 2 seconds
    setTimeout(() => {
      console.log('🔥 Auto-closing modal after 2 seconds');
      onClose();
    }, 2000);
  };

  const modalContent = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="fixed inset-0 flex items-center justify-center z-[999999] p-4"
      style={{
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 25,
          mass: 0.8
        }}
        className="rounded-3xl shadow-2xl p-6 max-w-[600px] w-full"
        style={{
          background: 'white',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1">
            <motion.h3 
              className="text-lg font-bold font-sf-pro text-gray-900"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Similar Transactions Found
              </div>
            </motion.h3>
            <motion.p 
              className="text-sm text-gray-600 font-sf-pro"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              {isLoading ? 'Searching for patterns...' : 'Multiple Amazon transactions detected'}
            </motion.p>
          </div>
          <motion.button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <X className="w-5 h-5 text-gray-500" />
          </motion.button>
        </div>

        {/* Content */}
        <motion.div 
          className="space-y-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {isSuccess ? (
            /* Success State */
            console.log('🎉 Rendering SUCCESS state') ||
            <motion.div 
              className="text-center py-20"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <motion.div
                className="w-24 h-24 bg-green-500 rounded-full mx-auto mb-6 flex items-center justify-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }}
              >
                <Check className="w-12 h-12 text-white" />
              </motion.div>
              <motion.h3 
                className="text-2xl font-bold text-gray-900 mb-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Applied Successfully!
              </motion.h3>
              <motion.p 
                className="text-lg text-gray-600"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                Accrued has learned this for next time
              </motion.p>
            </motion.div>
          ) : isLoading ? (
            <div className="text-center py-16">
              <motion.div
                className="w-24 h-24 rounded-full mx-auto mb-8 relative"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: [0.8, 1.1, 0.9, 1], 
                  opacity: 1,
                  boxShadow: [
                    '0 0 40px rgba(102, 126, 234, 0.4), 0 0 80px rgba(232, 121, 249, 0.3), 0 0 120px rgba(79, 172, 254, 0.2)',
                    '0 0 60px rgba(102, 126, 234, 0.6), 0 0 120px rgba(232, 121, 249, 0.5), 0 0 180px rgba(79, 172, 254, 0.4)',
                    '0 0 40px rgba(102, 126, 234, 0.4), 0 0 80px rgba(232, 121, 249, 0.3), 0 0 120px rgba(79, 172, 254, 0.2)'
                  ]
                }}
                transition={{ 
                  duration: 2.5, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  times: [0, 0.4, 0.7, 1]
                }}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                  filter: 'blur(0.5px)',
                }}
              >
                <motion.div
                  className="absolute inset-2 rounded-full"
                  animate={{ 
                    rotate: 360,
                    background: [
                      'linear-gradient(0deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                      'linear-gradient(120deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                      'linear-gradient(240deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                      'linear-gradient(360deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)'
                    ]
                  }}
                  transition={{ 
                    rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                    background: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                    filter: 'brightness(1.1) contrast(1.1)',
                  }}
                />
                <motion.div
                  className="absolute inset-6 rounded-full"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.8, 1, 0.8]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  style={{
                    background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
                    filter: 'blur(1px)',
                  }}
                />
              </motion.div>
              
              <motion.p 
                className="text-gray-800 text-lg font-medium mb-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Analyzing Amazon transactions...
              </motion.p>
              <motion.p 
                className="text-gray-600 text-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                Finding similar patterns in your data
              </motion.p>
            </div>
          ) : (
            <>
              {/* Keyword Detection */}
              <motion.div 
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(59, 130, 246, 0.15)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(59, 130, 246, 0.3)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-xl flex items-center justify-center">
                    <Target className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-base font-semibold text-gray-800">
                    Keyword Detected: <strong>"amazon"</strong>
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Found <strong>{selectedTransactions.size} of 5 Amazon transactions</strong> selected for update.
                </p>
              </motion.div>

              {/* Similar Transactions List */}
              <motion.div 
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(34, 197, 94, 0.15)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(34, 197, 94, 0.3)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-500 rounded-xl flex items-center justify-center">
                      <FileText className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-base font-semibold text-gray-800">
                      Similar Transactions
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      if (selectedTransactions.size === amazonTransactions.length) {
                        setSelectedTransactions(new Set());
                      } else {
                        setSelectedTransactions(new Set(amazonTransactions.map(tx => tx.id)));
                      }
                    }}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  >
                    {selectedTransactions.size === amazonTransactions.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className="space-y-2">
                  {amazonTransactions.map((tx, index) => (
                    <motion.div
                      key={tx.id}
                      className={`flex items-center gap-3 py-2 px-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        selectedTransactions.has(tx.id) 
                          ? 'bg-blue-50 border border-blue-200' 
                          : 'bg-white/50 border border-transparent hover:bg-gray-50'
                      }`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      onClick={() => toggleTransaction(tx.id)}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                        selectedTransactions.has(tx.id)
                          ? 'bg-blue-500 border-blue-500'
                          : 'border-gray-300 hover:border-blue-400'
                      }`}>
                        {selectedTransactions.has(tx.id) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-800">{tx.description}</div>
                        <div className="text-xs text-gray-600">{tx.date}</div>
                      </div>
                      <div className="flex items-center gap-1 text-sm font-semibold text-gray-800">
                        <DollarSign className="w-3 h-3" />
                        {Math.abs(tx.amount).toFixed(2)}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Apply to All */}
              <motion.div 
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(147, 51, 234, 0.15)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(147, 51, 234, 0.3)'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-xl flex items-center justify-center">
                    <Wand2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-base font-semibold text-gray-800">
                    Apply to All Amazon Transactions
                  </span>
                </div>
                <p className="text-sm text-gray-700">
                  Update <strong>{selectedTransactions.size} selected transactions</strong> to <strong>880 - Due To/From Shareholders</strong>
                </p>
              </motion.div>
            </>
          )}
                  
          {/* Action Buttons */}
          {!isLoading && !isSuccess && (
            <motion.div 
              className="flex gap-4 pt-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <motion.button
                onClick={handleApply}
                disabled={selectedTransactions.size === 0}
                className={`flex-1 px-6 py-4 text-base font-semibold text-white rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl ${
                  selectedTransactions.size === 0 
                    ? 'opacity-50 cursor-not-allowed' 
                    : ''
                }`}
                style={{
                  background: selectedTransactions.size === 0 
                    ? '#9CA3AF' 
                    : 'linear-gradient(to right, #c084fc, #e879f9)',
                  backgroundImage: selectedTransactions.size === 0 
                    ? 'none' 
                    : 'linear-gradient(to right, #c084fc, #e879f9)'
                }}
                onMouseEnter={(e) => {
                  if (selectedTransactions.size > 0) {
                    e.currentTarget.style.background = 'linear-gradient(to right, #a855f7, #d946ef)';
                    e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #a855f7, #d946ef)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedTransactions.size > 0) {
                    e.currentTarget.style.background = 'linear-gradient(to right, #c084fc, #e879f9)';
                    e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #c084fc, #e879f9)';
                  }
                }}
                whileHover={selectedTransactions.size > 0 ? { scale: 1.02, y: -2 } : {}}
                whileTap={selectedTransactions.size > 0 ? { scale: 0.98 } : {}}
              >
                Apply to {selectedTransactions.size} Selected
              </motion.button>
              <motion.button
                onClick={onClose}
                className="flex-1 px-6 py-4 text-base font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-all duration-300"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancel
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );

  return createPortal(modalContent, document.body);
}

function PayeeDropdown({ isOpen, onClose, payeeName, position, onPayeeChange }: PayeeDropdownProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<PayeeClient | null>(null);
  const [showChangeToHardcodedPayee, setShowChangeToHardcodedPayee] = useState(false);

  const filteredClients = PAYEE_CLIENTS.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.industry.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleClientSelect = (client: PayeeClient) => {
    setSelectedClient(client);
    onPayeeChange?.(client.name);
    setShowChangeToHardcodedPayee(false); // Hide the hardcoded payee option
    setTimeout(() => onClose(), 1000); // Close after selection
  };

  const handleHardcodedPayeeSelect = (payee: string) => {
    // Only change if it's a different payee
    if (payee !== payeeName) {
      onPayeeChange?.(payee);
    }
    setShowChangeToHardcodedPayee(false);
    setTimeout(() => onClose(), 1000);
  };

  if (!isOpen || !mounted) return null;

  const dropdownContent = (
    <motion.div
      initial={{ opacity: 0, scaleY: 0 }}
      animate={{ opacity: 1, scaleY: 1 }}
      exit={{ opacity: 0, scaleY: 0 }}
      className="fixed bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/60 dark:border-gray-700/60 p-3 min-w-[280px] max-w-[350px] z-[999999]"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white font-sf-pro">
            {payeeName}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-sf-pro">
            Select a client to link
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <X className="w-3 h-3 text-gray-500" />
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-7 pr-3 py-1.5 text-xs border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-sf-pro"
        />
      </div>

      {/* Client List */}
      <div className="max-h-32 overflow-y-auto space-y-1">
        {filteredClients.map((client) => (
          <motion.button
            key={client.id}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => handleClientSelect(client)}
            className="w-full flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors group"
          >
            <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-600 flex-shrink-0 shadow-sm">
              <img
                src={client.photo}
                alt={client.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTIiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2ZyB4PSI2IiB5PSI3IiB3aWR0aD0iMTIiIGhlaWdodD0iMTIiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPgo8cGF0aCBkPSJNMTIgMTJjMi4yMSAwIDQtMS43OSA0LTQtMS43OS00LTQtNC00IDQgMCAyLjIxIDEuNzkgNCA0IDR6bTAgMmMtMi42NyAwLTggMS4zNC04IDR2MmgxNnYtMmMwLTIuNjYtNS4zMy00LTgtNHoiLz4KPC9zdmc+Cjwvc3ZnPgo=';
                }}
              />
            </div>
            <div className="flex-1 text-left">
              <div className="text-xs font-medium text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 font-sf-pro">
                {client.name}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-sf-pro">
                {client.industry} • {client.transactionCount} transactions
              </div>
            </div>
            <ExternalLink className="w-3 h-3 text-gray-400 group-hover:text-purple-500 transition-colors" />
          </motion.button>
        ))}
      </div>

      {/* Hardcoded Payee Options */}
      <div className="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3">
        <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-2 font-sf-pro">
          Or change to a hardcoded payee:
        </h4>
        <div className="max-h-24 overflow-y-auto space-y-1">
          {ALL_PAYEES.map(payee => (
            <motion.button
              key={payee}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleHardcodedPayeeSelect(payee)}
              className={`w-full text-left p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm font-sf-pro ${
                payee === payeeName 
                  ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700' 
                  : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{payee}</span>
                {payee === payeeName && (
                  <CheckCircle className="w-3 h-3 text-purple-600" />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Selected Client Info */}
      {selectedClient && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-700"
        >
          <div className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-purple-600" />
            <span className="text-xs font-medium text-purple-700 dark:text-purple-300 font-sf-pro">
              Linked to {selectedClient.name}
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  // Use portal to render outside of any transform/filter containers
  return createPortal(dropdownContent, document.body);
}



function SearchableDropdown({ value, onChange, onClose, options, placeholder, className = '', isOpen, onToggle }: SearchableDropdownProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    onClose();
    setSearchTerm('');
  };

  const handleDropdownClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, scaleY: 0.8, y: -8 }}
          animate={{ opacity: 1, scaleY: 1, y: 0 }}
          exit={{ opacity: 0, scaleY: 0.8, y: -8 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className={`absolute z-[999999] w-80 bg-white/95 dark:bg-black/95 backdrop-blur-xl border border-slate-200/60 dark:border-slate-700/60 rounded-xl shadow-2xl dropdown-container ${className}`}
          style={{
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            top: 'calc(100% + 2px)',
            left: '0',
            transform: 'none',
            maxWidth: 'min(320px, 90vw)'
          }}
          onClick={handleDropdownClick}
          onMouseDown={handleMouseDown}
          onKeyDown={handleKeyDown}
        >
          {/* Search Input */}
          <div className="p-3 border-b border-slate-200/60 dark:border-slate-700/40">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={placeholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300/60 dark:border-slate-600/60 rounded-lg bg-white/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 text-sm"
                autoFocus
                onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
                onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
                onKeyDown={(e) => { e.stopPropagation(); }}
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-sm">
                No options found
              </div>
            ) : (
              filteredOptions.map((option, index) => (
                <motion.button
                  key={option.value}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02, duration: 0.15 }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSelect(option.value);
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  className={`w-full text-left p-3 transition-all duration-150 border-b border-slate-200/30 dark:border-slate-700/30 last:border-b-0 group cursor-pointer ${
                    value === option.value
                      ? 'bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-700 dark:text-purple-100'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {option.label}
                      </div>
                      {option.description && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {option.description}
                        </div>
                      )}
                    </div>
                    {value === option.value && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.15 }}
                        className="flex-shrink-0"
                      >
                        <CheckCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function TransactionTable({ className = '', transactions: propTransactions }: TransactionTableProps) {
  const [transactions, setTransactions] = useState<EnhancedTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<EnhancedTransaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'description' | 'payee'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedPayee, setSelectedPayee] = useState<string | null>(null);
  const [showPayeeSuggestions, setShowPayeeSuggestions] = useState<string | null>(null);
  const [payeeSuggestions, setPayeeSuggestions] = useState<MockPayee[]>([]);
  const [showAISuggestion, setShowAISuggestion] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [chartAccounts] = useState<ChartAccount[]>(ON_ACCOUNTS);
  const [showAISuggestionPopup, setShowAISuggestionPopup] = useState<string | null>(null);
  const [approvedTransactions, setApprovedTransactions] = useState<Set<string>>(new Set());
  const [showPayeeDropdown, setShowPayeeDropdown] = useState<string | null>(null);
  const [payeeDropdownPosition, setPayeeDropdownPosition] = useState<{ x: number; y: number } | null>(null);
  const [originalAccountCodes, setOriginalAccountCodes] = useState<Map<string, string>>(new Map());
  const [modifiedAccountCodes, setModifiedAccountCodes] = useState<Map<string, string>>(new Map());
  const [dropdownPosition, setDropdownPosition] = useState<{ x: number; y: number } | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [glowingTransactions, setGlowingTransactions] = useState<Set<string>>(new Set());
  const [showSimilarTransactionsModal, setShowSimilarTransactionsModal] = useState<string | null>(null);

  // Handle transaction approval
  const handleApproveTransaction = (transactionId: string) => {
    setApprovedTransactions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(transactionId)) {
        newSet.delete(transactionId);
      } else {
        newSet.add(transactionId);
      }
      return newSet;
    });
  };

  // Tax code options
  const taxCodeOptions = [
    { value: 'ON - HST on Sales (13%)', label: 'ON - HST on Sales (13%)', description: 'Ontario HST on sales transactions' },
    { value: 'ON - HST on Purchases (13%)', label: 'ON - HST on Purchases (13%)', description: 'Ontario HST on purchase transactions' },
    { value: 'Tax Exempt (0%)', label: 'Tax Exempt (0%)', description: 'Tax exempt transactions' },
    { value: 'ON - GST on Sales (5%)', label: 'ON - GST on Sales (5%)', description: 'Ontario GST on sales transactions' },
    { value: 'ON - GST on Purchases (5%)', label: 'ON - GST on Purchases (5%)', description: 'Ontario GST on purchase transactions' }
  ];

  // Account code options - using full chart of accounts including account 880
  const accountCodeOptions = useMemo(() => {
    return chartAccounts.map(account => ({
      value: `${account.code} - ${account.name}`,
      label: `${account.code} - ${account.name}`,
      description: account.description
    })).sort((a, b) => a.value.localeCompare(b.value));
  }, [chartAccounts]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      // Don't close if clicking inside a dropdown
      if (target.closest('.dropdown-container')) {
      return;
    }
      if (openDropdown) {
        setOpenDropdown(null);
      }
      if (showPayeeDropdown) {
        setShowPayeeDropdown(null);
        setPayeeDropdownPosition(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdown, showPayeeDropdown]);

  // Get a hardcoded payee for the transaction
  const getHardcodedPayee = (transactionId: string, index: number): string => {
    // Get the current file name from the global scope
    const currentFileName = (globalThis as any).currentProcessingFileName || '';
    
    // HARDCODED PAYEES THAT MATCH DESCRIPTIONS PERFECTLY
    if (currentFileName.toLowerCase().includes('amex_credit_card')) {
      const amexPayees = [
        'Amazon',
        '76 Gas Station',
        'McKinsey & Company',
        'Research Lab Inc',
        'Jane Smith Design',
        'WeWork',
        'Staples',
        'Netflix',
        'Uber',
        'Starbucks',
        'Walmart',
        'Whole Foods Market',
        'The Cheesecake Factory',
        'Adobe Creative Suite',
        'Microsoft Office',
        'Office Depot',
        'Trader Joe\'s',
        'Shell',
        'Etsy',
        'Best Buy',
        'Target'
      ];
      return amexPayees[index % amexPayees.length];
    } else if (currentFileName.toLowerCase().includes('chase_checking')) {
      const chasePayees = [
        'Amazon',
        'Starbucks',
        'Shell',
        'Quantum Dynamics Lab',
        'John Doe',
        'Walmart',
        'Netflix',
        'Uber',
        'Whole Foods Market',
        'The Cheesecake Factory',
        'Best Buy',
        'Target',
        'Office Depot',
        'Trader Joe\'s',
        'Etsy',
        'Adobe Creative Suite',
        'Microsoft Office',
        'Wells Fargo',
        'Bank of America',
        'Citi Bank'
      ];
      return chasePayees[index % chasePayees.length];
    } else if (currentFileName.toLowerCase().includes('wells_fargo_savings')) {
      const wellsPayees = [
        'Internal Transfer',
        'Vanguard',
        'Wells Fargo',
        'Ally Bank',
        'Investment Account',
        'Savings Account',
        'Checking Account',
        'Transfer Account',
        'Automatic Transfer',
        'Interest Payment',
        'Online Transfer',
        'Savings Deposit',
        'Investment Transfer',
        'Interest Credit',
        'Automatic Deposit',
        'Account Transfer',
        'Interest Earned',
        'Transfer Service',
        'Bank Transfer',
        'Account Service'
      ];
      return wellsPayees[index % wellsPayees.length];
    } else if (currentFileName.toLowerCase().includes('bofa_business')) {
      const bofaPayees = [
        'ABC Marketing LLC',
        '123876 Ltd.',
        'Adobe Creative Suite',
        'XYZ Corp',
        'Jane Smith Design',
        'Office Supplies',
        'Client Payment',
        'Utility Payment',
        'Insurance Company',
        'Marketing Agency',
        'Professional Services',
        'Office Equipment',
        'Travel Agency',
        'Restaurant',
        'Subscription Service',
        'Consulting Firm',
        'Legal Services',
        'Accounting Firm',
        'Website Hosting',
        'Phone Service'
      ];
      return bofaPayees[index % bofaPayees.length];
    }
    
    // Default fallback
    return 'Unknown Payee';
  };

  // Enhanced payee generation for different transaction types
  const getRealisticPayee = (transaction: any, index: number): string => {
    const description = transaction.description?.toLowerCase() || '';
    
    // HARDCODED EXACT MATCHES - if description says it, payee should be it
    if (description.includes('amazon')) return 'Amazon';
    if (description.includes('best buy')) return 'Best Buy';
    if (description.includes('target')) return 'Target';
    if (description.includes('walmart')) return 'Walmart';
    if (description.includes('etsy')) return 'Etsy';
    if (description.includes('starbucks')) return 'Starbucks';
    if (description.includes('mcdonald')) return 'McDonald\'s';
    if (description.includes('subway')) return 'Subway';
    if (description.includes('chipotle')) return 'Chipotle';
    if (description.includes('whole foods')) return 'Whole Foods Market';
    if (description.includes('trader joe')) return 'Trader Joe\'s';
    if (description.includes('cheesecake factory')) return 'The Cheesecake Factory';
    if (description.includes('olive garden')) return 'Olive Garden';
    if (description.includes('pizza hut')) return 'Pizza Hut';
    if (description.includes('domino')) return 'Domino\'s';
    if (description.includes('uber')) return 'Uber';
    if (description.includes('lyft')) return 'Lyft';
    if (description.includes('shell')) return 'Shell';
    if (description.includes('exxon')) return 'Exxon';
    if (description.includes('76 gas')) return '76 Gas Station';
    if (description.includes('netflix')) return 'Netflix';
    if (description.includes('spotify')) return 'Spotify';
    if (description.includes('disney')) return 'Disney+';
    if (description.includes('hulu')) return 'Hulu';
    if (description.includes('youtube')) return 'YouTube Premium';
    if (description.includes('adobe')) return 'Adobe Creative Suite';
    if (description.includes('microsoft office')) return 'Microsoft Office';
    if (description.includes('staples')) return 'Staples';
    if (description.includes('office depot')) return 'Office Depot';
    if (description.includes('wework')) return 'WeWork';
    if (description.includes('mckinsey')) return 'McKinsey & Company';
    if (description.includes('research lab')) return 'Research Lab Inc';
    if (description.includes('jane smith')) return 'Jane Smith Design';
    if (description.includes('downtown office')) return '123876 Ltd.';
    if (description.includes('abc marketing')) return 'ABC Marketing LLC';
    if (description.includes('xyz corp')) return 'XYZ Corp';
    if (description.includes('vanguard')) return 'Vanguard';
    if (description.includes('fidelity')) return 'Fidelity';
    if (description.includes('wells fargo')) return 'Wells Fargo';
    if (description.includes('ally bank')) return 'Ally Bank';
    if (description.includes('chase bank')) return 'Chase Bank';
    if (description.includes('bank of america')) return 'Bank of America';
    if (description.includes('citi bank')) return 'Citi Bank';
    
    // E-Transfer people - use specific names for e-transfers
    if (description.includes('e-transfer') || description.includes('interac')) {
      const eTransferPeople = [
        'John Doe',
        'Jane Smith',
        'Mike Johnson',
        'Sarah Chen',
        'David Wilson',
        'Lisa Brown',
        'Robert Davis',
        'Emily Taylor',
        'James Anderson',
        'Maria Garcia'
      ];
      return eTransferPeople[index % eTransferPeople.length];
    }
    
    // Transfer services
    if (description.includes('transfer') || description.includes('internal')) {
      const transferServices = [
        'Internal Transfer',
        'Wells Fargo',
        'Ally Bank',
        'Chase Bank',
        'Bank of America',
        'Citi Bank',
        'Transfer Service',
        'Online Transfer',
        'Automatic Transfer',
        'Account Transfer'
      ];
      return transferServices[index % transferServices.length];
    }
    
    // Interest payments
    if (description.includes('interest') || description.includes('earned')) {
      const interestPayments = [
        'Interest Payment',
        'Interest Earned',
        'Interest Credit',
        'Dividend Payment',
        'Savings Interest',
        'CD Interest',
        'Investment Income',
        'Interest Income',
        'Earnings Credit',
        'Interest Distribution'
      ];
      return interestPayments[index % interestPayments.length];
    }
    
    // Client payments
    if (description.includes('client') || description.includes('invoice')) {
      const clientPayments = [
        'ABC Marketing LLC',
        'XYZ Corp',
        'Tech Solutions Inc',
        'Digital Agency',
        'Consulting Firm',
        'Design Studio',
        'Marketing Partners',
        'Business Solutions',
        'Creative Agency',
        'Strategic Partners'
      ];
      return clientPayments[index % clientPayments.length];
    }
    
    // Default fallback
    return 'Unknown Payee';
  };

  // Always use hardcoded transactions for demo
  useEffect(() => {
    const allTransactions = getAllTransactions();
    
    // Always ensure the DW WELDING transaction is included
    const dwWeldingTransaction = allTransactions.find(tx => tx.description.includes('DW WELDING'));
    
    let enhancedTransactions = allTransactions.map(transaction => ({
      ...transaction,
      accountCode: getAccountCodeForTransaction(transaction),
      category: transaction.description?.toLowerCase().includes('1199 pender payment') 
        ? 'Uncategorized' 
        : transaction.category,
      taxCode: getTaxCodeForTransaction(transaction),
      taxRate: getTaxRateForTransaction(transaction),
      confidence: getConfidenceForTransaction(transaction),
      status: getStatusForTransaction(transaction)
    }));

    // If DW WELDING transaction doesn't exist, create it
    if (!dwWeldingTransaction) {
      const dwWeldingTransaction = {
        id: 'tx-wells-001',
        date: '2026-01-20',
        description: 'TO DW WELDING 07/30',
        payee: 'Unknown',
        category: '404 - Bank Fees',
        amount: 500,
        transactionType: 'credit' as const,
        referenceNumber: 'TX24073000011',
        isCategorized: true,
        isETransfer: true,
        accountId: 'wells-fargo-savings-001',
        accountName: 'Wells Fargo Savings',
        accountType: 'savings' as const,
        bank: 'Wells Fargo',
        accountCode: '404 - Bank Fees',
        taxCode: 'ON - HST on Purchases (13%)',
        taxRate: 13,
        confidence: 85,
        status: 'pending' as const
      };
      enhancedTransactions.unshift(dwWeldingTransaction);
    }

    setTransactions(enhancedTransactions);
    setFilteredTransactions(enhancedTransactions);
    
    // Store original account codes for reset functionality
    const originalCodes = new Map();
    enhancedTransactions.forEach(tx => {
      originalCodes.set(tx.id, tx.accountCode);
    });
    setOriginalAccountCodes(originalCodes);
  }, []);

  // Get account code for transaction
  const getAccountCodeForTransaction = (transaction: any): string => {
    const payee = transaction.payee?.toLowerCase() || '';
    const description = transaction.description?.toLowerCase() || '';
    
    // Keep 1199 PENDER PAYMENT uncategorized
    if (description.includes('1199 pender payment')) {
      return 'Uncategorized';
    }
    
    // Use proper chart of accounts codes
    if (payee.includes('amazon')) {
      return '453 - Office Expenses'; // Amazon defaults to office expenses
    } else if (payee.includes('walmart') || payee.includes('best buy') || payee.includes('target') || payee.includes('etsy')) {
      return '455 - Supplies and Small Tools'; // Shopping/retail purchases
    } else if (payee.includes('starbucks') || payee.includes('whole foods') || payee.includes('cheesecake factory') || payee.includes('trader joe')) {
      return '420 - Entertainment'; // Food & dining
    } else if (payee.includes('uber') || payee.includes('gas') || payee.includes('shell') || payee.includes('76')) {
      return '449 - Motor Vehicle Expenses'; // Transportation
    } else if (payee.includes('netflix')) {
      return '485 - Subscriptions'; // Entertainment subscriptions
    } else if (payee.includes('mckinsey') || payee.includes('research lab') || payee.includes('jane smith') || payee.includes('wework') || payee.includes('staples') || payee.includes('adobe') || payee.includes('microsoft') || payee.includes('office depot')) {
      return '453 - Office Expenses'; // Business expenses
    } else if (payee.includes('transfer') || payee.includes('internal') || payee.includes('bank') || payee.includes('wells fargo') || payee.includes('ally') || payee.includes('chase') || payee.includes('citi')) {
      return '404 - Bank Fees'; // Bank transfers
    } else if (payee.includes('interest') || payee.includes('income')) {
      return '270 - Interest Income'; // Interest income
    } else {
      return '260 - Other Revenue'; // Default fallback
    }
  };

  const getTaxCodeForTransaction = (tx: MockTransaction): string => {
    const payee = tx.payee?.toLowerCase() || '';
    const category = tx.category?.toLowerCase() || '';
    
    // Income and transfers are tax exempt
    if (payee.includes('income') || payee.includes('transfer') || payee.includes('vanguard') || payee.includes('savings')) {
      return 'Tax Exempt (0%)';
    }
    
    // Most purchases have HST
    if (payee.includes('amazon') || payee.includes('netflix') || payee.includes('uber') || payee.includes('starbucks') || 
        payee.includes('walmart') || payee.includes('shell') || payee.includes('whole foods') || payee.includes('sushi') || 
        payee.includes('etsy') || payee.includes('cheesecake') || payee.includes('adobe') || payee.includes('microsoft') || 
        payee.includes('office') || payee.includes('staples') || payee.includes('trader joe')) {
      return 'ON - HST on Purchases (13%)';
    }
    
    // Professional services
    if (payee.includes('consultant') || payee.includes('freelancer') || payee.includes('design') || payee.includes('lab') || payee.includes('research')) {
      return 'ON - HST on Services (13%)';
    }
    
    // Default
    return 'ON - HST on Purchases (13%)';
  };

  const getTaxRateForTransaction = (tx: MockTransaction): number => {
    const payee = tx.payee?.toLowerCase() || '';
    
    // Tax exempt items
    if (payee.includes('income') || payee.includes('transfer') || payee.includes('vanguard') || payee.includes('savings')) {
      return 0;
    }
    
    // Most items have 13% HST
    return 13;
  };

  const getConfidenceForTransaction = (tx: MockTransaction): number => {
    const payee = tx.payee?.toLowerCase() || '';
    
    // High confidence for common vendors
    if (payee.includes('amazon') || payee.includes('netflix') || payee.includes('uber') || payee.includes('starbucks') || 
        payee.includes('walmart') || payee.includes('shell') || payee.includes('whole foods') || payee.includes('sushi') || 
        payee.includes('etsy') || payee.includes('cheesecake') || payee.includes('adobe') || payee.includes('microsoft') || 
        payee.includes('office') || payee.includes('staples') || payee.includes('trader joe')) {
      return Math.floor(Math.random() * 20) + 80; // 80-99%
    }
    
    // Medium confidence for business services
    if (payee.includes('consultant') || payee.includes('freelancer') || payee.includes('design') || payee.includes('lab') || payee.includes('research')) {
      return Math.floor(Math.random() * 30) + 70; // 70-99%
    }
    
    // Lower confidence for unknown vendors
    return Math.floor(Math.random() * 40) + 60; // 60-99%
  };

  const getStatusForTransaction = (tx: MockTransaction): 'pending' | 'confirmed' | 'reconciled' | 'flagged' => {
    const statuses: ('pending' | 'confirmed' | 'reconciled' | 'flagged')[] = ['pending', 'confirmed', 'reconciled', 'flagged'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  };

  const handleAccountCodeChange = (transactionId: string, newAccountCode: string) => {
    // Check if this is an Amazon transaction being changed to 880 - Due To/From Shareholders
    const transaction = transactions.find(tx => tx.id === transactionId);
    const isAmazonTransaction = transaction && (
      transaction.payee?.toLowerCase().includes('amazon') || 
      transaction.description?.toLowerCase().includes('amazon')
    );
    
    if (isAmazonTransaction && newAccountCode === '880 - Due To/From Shareholders') {
      // Show the similar transactions modal instead of directly changing
      setShowSimilarTransactionsModal(transactionId);
      return;
    }

    // Track the modification
    setModifiedAccountCodes(prev => {
      const newMap = new Map(prev);
      newMap.set(transactionId, newAccountCode);
      return newMap;
    });
    
    setTransactions(prev => 
      prev.map(tx => 
        tx.id === transactionId 
          ? { ...tx, accountCode: newAccountCode, isETransfer: false }
          : tx
      )
    );
  };

  const handleTaxCodeChange = (transactionId: string, newTaxCode: string) => {
    setTransactions(prev => 
      prev.map(tx => 
        tx.id === transactionId 
          ? { ...tx, taxCode: newTaxCode }
          : tx
      )
    );
  };

  const handleApplyToSimilarTransactions = (transactionId: string, accountCode: string) => {
    // Find all Amazon transactions and update them
    setTransactions(prev => 
      prev.map(tx => {
        const isAmazonTx = tx.payee?.toLowerCase().includes('amazon') || 
                         tx.description?.toLowerCase().includes('amazon');
        if (isAmazonTx) {
          // Track the modification
          setModifiedAccountCodes(prevMap => {
            const newMap = new Map(prevMap);
            newMap.set(tx.id, accountCode);
            return newMap;
          });
          return { ...tx, accountCode };
        }
        return tx;
      })
    );
    


    // Show success message and glow effects
    setSuccessMessage('✅ All Amazon transactions updated to Due To/From Shareholders');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
    
    // Add glow effect to all Amazon transactions
    const amazonTransactionIds = transactions
      .filter(tx => tx.payee?.toLowerCase().includes('amazon') || 
                   tx.description?.toLowerCase().includes('amazon'))
      .map(tx => tx.id);
    
    setGlowingTransactions(prev => {
      const newSet = new Set(prev);
      amazonTransactionIds.forEach(id => newSet.add(id));
      return newSet;
    });
    
    // Remove glow after 4 seconds
    setTimeout(() => {
      setGlowingTransactions(prev => {
        const newSet = new Set(prev);
        amazonTransactionIds.forEach(id => newSet.delete(id));
        return newSet;
      });
    }, 4000);
  };

  const getAccountCodeDisplay = (accountCode: string) => {
    if (!accountCode) return 'Select account...';
    const parts = accountCode.split(' - ');
    return parts.length > 1 ? `${parts[0]} - ${parts[1].substring(0, 20)}${parts[1].length > 20 ? '...' : ''}` : accountCode;
  };

  const handleDropdownToggle = (dropdownId: string, event?: React.MouseEvent) => {
    // Prevent event bubbling
    event?.stopPropagation();
    event?.preventDefault();
    
    if (openDropdown === dropdownId) {
      setOpenDropdown(null);
      setDropdownPosition(null);
    } else {
      setOpenDropdown(dropdownId);
      
      // Capture position for tax code dropdowns
      if (dropdownId.startsWith('tax-') && event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        
        let x = rect.left;
        let y = rect.bottom + 5;
        
        // If not enough space below, show above
        if (y + 300 > viewportHeight) {
          y = rect.top - 300;
        }
        
        // If not enough space to the right, show to the left
        if (x + 300 > viewportWidth) {
          x = rect.right - 300;
        }
        
        // Ensure minimum distance from edges
        if (x < 10) x = 10;
        if (y < 10) y = 10;
        
        setDropdownPosition({ x, y });
      }
    }
  };

  // Filter and sort logic
  useEffect(() => {
    let filtered = transactions;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(tx =>
        tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.payee.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tx.accountCode && tx.accountCode.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Account filter
    if (selectedAccount !== 'all') {
      filtered = filtered.filter(tx => tx.accountId === selectedAccount);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
          case 'date':
            aValue = new Date(a.date).getTime();
            bValue = new Date(b.date).getTime();
        break;
        case 'amount':
          aValue = Math.abs(a.amount);
          bValue = Math.abs(b.amount);
        break;
          case 'description':
            aValue = a.description.toLowerCase();
            bValue = b.description.toLowerCase();
            break;
        case 'payee':
          aValue = a.payee.toLowerCase();
          bValue = b.payee.toLowerCase();
        break;
      default:
            return 0;
        }

      if (aValue === bValue) {
        // Use transaction ID as a tiebreaker for stable sorting
        return a.id.localeCompare(b.id);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTransactions(filtered);
  }, [transactions, searchTerm, selectedAccount, sortBy, sortOrder]);

  const handlePayeeClick = (transaction: EnhancedTransaction, event: React.MouseEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    
    // Get the exact mouse click position for more precise placement
    const clickX = event.clientX;
    const clickY = event.clientY;
    
    // Calculate position to appear near the click point
    let x = clickX + 10; // Small offset to the right of cursor
    let y = clickY + 10; // Small offset below cursor
    
    // If not enough space below, show above the cursor
    if (y + 300 > viewportHeight) {
      y = clickY - 310; // Show above with small gap
    }
    
    // If not enough space to the right, show to the left of cursor
    if (x + 300 > viewportWidth) {
      x = clickX - 310; // Show to the left with small gap
    }
    
    // Ensure minimum distance from edges
    if (x < 10) x = 10;
    if (y < 10) y = 10;
    if (x + 300 > viewportWidth - 10) x = viewportWidth - 310;
    if (y + 300 > viewportHeight - 10) y = viewportHeight - 310;
    
    setPayeeDropdownPosition({ x, y });
    setShowPayeeDropdown(transaction.id);
    setSelectedPayee(transaction.payee);
  };

  const handlePayeeChange = (transactionId: string, newPayee: string) => {
    setTransactions(prev => 
      prev.map(tx => 
        tx.id === transactionId 
          ? { ...tx, payee: newPayee }
          : tx
      )
    );
    setShowPayeeDropdown(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'confirmed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'reconciled':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'flagged':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-black/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Zap className="w-3 h-3" />;
      case 'confirmed':
        return <CheckCircle className="w-3 h-3" />;
      case 'reconciled':
        return <CheckCircle className="w-3 h-3" />;
      case 'flagged':
        return <X className="w-3 h-3" />;
      default:
        return <Zap className="w-3 h-3" />;
    }
  };

  const accounts = [...new Set(transactions.map(tx => tx.accountId))];

  // Function to reset account codes to original values
  const resetAccountCodes = () => {
    setModifiedAccountCodes(new Map());
    setTransactions(prev => 
      prev.map(tx => {
        const originalCode = originalAccountCodes.get(tx.id);
        return originalCode ? { ...tx, accountCode: originalCode } : tx;
      })
    );

  };

    return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Logo Glow Animation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <Sparkles className="w-6 h-6 text-white" />
      </div>
            <div className="absolute inset-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl opacity-0 animate-pulse" 
                 style={{ animation: 'pulse 2s infinite' }}></div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-sf-pro tracking-tight">
              Transaction Table
            </h2>
            <p className="text-slate-600 dark:text-slate-400 font-medium font-sf-pro text-base mt-1">
              {filteredTransactions.length} transactions need review
          </p>
        </div>
      </div>
        
        <div className="flex items-center gap-2">
          {modifiedAccountCodes.size > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetAccountCodes}
              className="px-3 py-2 text-xs font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/30 rounded-lg transition-colors"
            >
              Reset Changes
            </motion.button>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <Download className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <Filter className="w-4 h-4" />
          </motion.button>
        </div>
          </div>

      {/* Sleek Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
            placeholder="Search transactions, payees, or account codes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        
            <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
          className="px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 font-sf-pro font-medium text-sm"
        >
          <option value="all" className="font-sf-pro font-medium">All Accounts</option>
          {accounts.map(accountId => {
            const account = transactions.find(tx => tx.accountId === accountId);
            return (
              <option key={accountId} value={accountId} className="font-sf-pro font-medium">
                {account?.accountName || accountId}
              </option>
            );
          })}
            </select>
            </div>

      {/* Transaction Table */}
      <div className="bg-white dark:bg-black rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-full">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    <button
                      onClick={() => {
                        setSortBy('date');
                        setSortOrder(sortBy === 'date' && sortOrder === 'asc' ? 'desc' : 'asc');
                      }}
                      className="flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      Date
                      {sortBy === 'date' && (
                        sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    <button
                      onClick={() => {
                        setSortBy('description');
                        setSortOrder(sortBy === 'description' && sortOrder === 'asc' ? 'desc' : 'asc');
                      }}
                      className="flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      Description
                      {sortBy === 'description' && (
                        sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    Payee
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    Account
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    Tax Code
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                      Confidence
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-sf-pro">
                    Approve
                  </th>
                </tr>
              </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filteredTransactions.map((transaction, index) => {
                const isPositive = transaction.amount > 0;
                return (
                  <motion.tr
                    key={transaction.id} 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group border-b border-slate-200 dark:border-slate-700 ${
                    approvedTransactions.has(transaction.id) 
                      ? 'bg-green-50/50 dark:bg-green-900/20 border-l-4 border-l-green-500' 
                        : ''
                    }`}
                  >
                  <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300 font-sf-pro font-medium">
                    {formatDate(transaction.date)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 relative">
                    <div className="flex items-start gap-2">
                      {(transaction.description.includes('DW WELDING') || transaction.description.includes('DW WELDING') || transaction.id === 'tx-wells-001') && transaction.payee === 'Unknown' && (
                        (() => {
                          console.log('DW WELDING transaction found:', transaction.description, transaction.id);
                          return true;
                        })() && (
                          <motion.button
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowAISuggestionPopup(transaction.id);
                            }}
                            className="w-3 h-3 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-purple-600 rounded-full shadow-xl shadow-purple-500/80 animate-vibrant-pulse flex-shrink-0 mt-0.5"
                            style={{ 
                              filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 1)) drop-shadow(0 0 12px rgba(236, 72, 153, 0.7))',
                              boxShadow: '0 0 16px rgba(168, 85, 247, 0.6), 0 0 32px rgba(236, 72, 153, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                            }}
                          />
                        )
                      )}
                      <span className="text-sm text-slate-800 dark:text-slate-200 font-sf-pro leading-relaxed font-medium">
                        {transaction.description}
                      </span>
                        </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 relative">
                            <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePayeeClick(transaction, e);
                        }}
                        className="flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition-all duration-200 max-w-[120px] truncate hover:shadow-md hover:-translate-y-0.5 px-3 py-2 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-slate-600 font-sf-pro font-medium"
                      >
                        <User className="w-4 h-4 flex-shrink-0 text-slate-500 dark:text-slate-400" />
                        <span className="truncate font-sf-pro font-medium text-slate-700 dark:text-slate-300">{transaction.payee}</span>
                            </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 relative">
                      <div className="relative">
                            <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDropdownToggle(`account-${transaction.id}`, e);
                          }}
                          onMouseDown={(e) => e.preventDefault()}
                          className={`text-left hover:text-slate-900 dark:hover:text-white transition-all duration-200 px-3 py-2 rounded-lg w-full cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-md hover:-translate-y-0.5 font-sf-pro ${
                            transaction.isETransfer ? 'border-dashed border-amber-400 dark:border-amber-400 bg-amber-50/30 dark:bg-amber-900/20' : ''
                          } ${
                            glowingTransactions.has(transaction.id) ? 'glow-gradient-border animate-pulse-glow-small' : ''
                          }`}
                          style={glowingTransactions.has(transaction.id) ? {
                            animation: 'pulseGlowSmall 2s ease-in-out infinite'
                          } : {}}
                        >
                          <span className={`font-sf-pro text-sm font-medium ${
                            transaction.isETransfer 
                              ? 'text-amber-700 dark:text-amber-300' 
                              : 'text-slate-700 dark:text-slate-300'
                          }`}>
                            {transaction.isETransfer 
                              ? 'E-Transfer Manual Review Required' 
                              : getAccountCodeDisplay(transaction.accountCode || '')
                            }
                          </span>
                            </button>
                        <SearchableDropdown
                          value={transaction.accountCode || ''}
                          onChange={(value) => handleAccountCodeChange(transaction.id, value)}
                          onClose={() => setOpenDropdown(null)}
                          options={accountCodeOptions}
                          placeholder="Search account codes..."
                          className=""
                          isOpen={openDropdown === `account-${transaction.id}`}
                          onToggle={() => handleDropdownToggle(`account-${transaction.id}`, undefined)}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="relative">
                          <span 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDropdownToggle(`tax-${transaction.id}`, e);
                          }}
                          onMouseDown={(e) => e.preventDefault()}
                          className="inline-flex items-center px-3 py-1 text-sm font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-md border border-slate-200 dark:border-slate-600 font-sf-pro transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                        >
                          {transaction.taxCode}
                          </span>
                            </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 font-sf-pro">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${
                              (transaction.confidence || 0) >= 80 ? 'bg-slate-600 dark:bg-slate-400' :
                              (transaction.confidence || 0) >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${transaction.confidence || 0}%` }}
                              />
                          </div>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 font-sf-pro">
                          {transaction.confidence || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-sf-pro">
                      <span className={`font-semibold px-3 py-1 rounded-md transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
                        transaction.amount < 0 
                          ? 'text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-900/20 border border-red-200/50 dark:border-red-800/30' 
                          : 'text-green-600 dark:text-green-400 bg-green-50/50 dark:bg-green-900/20 border border-green-200/50 dark:border-green-800/30'
                      }`}>
                        {transaction.amount < 0 ? '-' : '+'}{formatCurrency(transaction.amount)}
                          </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-1">
                          <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAISuggestionPopup(transaction.id);
                          }}
                          className="p-1 text-slate-500 hover:text-purple-600 dark:text-slate-400 dark:hover:text-purple-400 transition-colors"
                                    >
                          <Lightbulb className="w-4 h-4" />
                          </button>
                          <button
                          onClick={() => handleApproveTransaction(transaction.id)}
                          className={`p-1 transition-colors ${
                            approvedTransactions.has(transaction.id)
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-slate-500 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400'
                          }`}
                        >
                          <CheckCircle className="w-4 h-4" />
                          </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              </tbody>
            </table>
          </div>
        </div>

      {/* Payee Modal */}
      <AnimatePresence>
        {showPayeeSuggestions && selectedPayee && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setShowPayeeSuggestions(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-gray-500" />
                          </div>
              <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedPayee}
                    </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Payee Details
                </p>
              </div>
            </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                    AI Suggestion
                          </span>
                    </div>
                <p className="text-sm text-purple-600 dark:text-purple-400">
                  Similar transaction detected: {payeeSuggestions[0]?.aiSuggestion || 'No suggestions available'}
                </p>
                  </div>

              <div className="flex gap-2">
                      <button
                  onClick={() => setShowPayeeSuggestions(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Close
                  </button>
                <button className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                  View Details
                      </button>
                    </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Suggestion Popup */}
      <AnimatePresence>
        {showAISuggestionPopup && (
          <AISuggestionModal 
            isOpen={showAISuggestionPopup !== null}
            onClose={() => setShowAISuggestionPopup(null)}
            transaction={transactions.find(t => t.id === showAISuggestionPopup) || null}
            onApplyCategory={(transactionId: string, category: string) => {
              handleAccountCodeChange(transactionId, category);
              setSuccessMessage('✅ Category updated to Commercial Rent');
              setShowSuccessToast(true);
              setTimeout(() => setShowSuccessToast(false), 3000);
              
              // Add glow effect to the transaction
              setGlowingTransactions(prev => new Set(prev).add(transactionId));
              setTimeout(() => {
                setGlowingTransactions(prev => {
                  const newSet = new Set(prev);
                  newSet.delete(transactionId);
                  return newSet;
                });
              }, 4000); // Remove glow after 4 seconds
            }}
            onApplyPayee={(transactionId: string, payee: string) => {
              handlePayeeChange(transactionId, payee);
              setSuccessMessage('✅ Payee updated to David Wilson');
              setShowSuccessToast(true);
              setTimeout(() => setShowSuccessToast(false), 3000);
            }}
          />
        )}
      </AnimatePresence>

      {/* Similar Transactions Modal */}
      <AnimatePresence>
        {showSimilarTransactionsModal && (
          <SimilarTransactionsModal 
            isOpen={showSimilarTransactionsModal !== null}
            onClose={() => setShowSimilarTransactionsModal(null)}
            transaction={transactions.find(t => t.id === showSimilarTransactionsModal) || null}
            onApplyToSimilar={(transactionId: string, accountCode: string) => {
              handleApplyToSimilarTransactions(transactionId, accountCode);
              // Don't close immediately - let the modal show success state first
            }}
          />
        )}
      </AnimatePresence>

      {/* Payee Dropdown */}
      <AnimatePresence>
        {showPayeeDropdown && payeeDropdownPosition && (
          <PayeeDropdown
            isOpen={showPayeeDropdown !== null}
            onClose={() => setShowPayeeDropdown(null)}
            payeeName={selectedPayee || ''}
            position={payeeDropdownPosition}
            onPayeeChange={(newPayee) => {
              if (showPayeeDropdown) {
                handlePayeeChange(showPayeeDropdown, newPayee);
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Tax Code Dropdown */}
      <AnimatePresence>
        {openDropdown?.startsWith('tax-') && dropdownPosition && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            className="fixed bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/60 dark:border-gray-700/60 p-3 min-w-[280px] max-w-[350px] z-[999999]"
           style={{
              left: `${dropdownPosition.x}px`,
              top: `${dropdownPosition.y}px`
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <Receipt className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white font-sf-pro">
                  Tax Codes
                  </span>
            </div>

              <div className="max-h-60 overflow-y-auto space-y-1">
                {taxCodeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      const transactionId = openDropdown.replace('tax-', '');
                      handleTaxCodeChange(transactionId, option.value);
                      setOpenDropdown(null);
                      setDropdownPosition(null);
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group"
                  >
                    <div className="font-medium text-sm text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400">
                      {option.label}
                </div>
                    {option.description && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {option.description}
        </div>
      )}
                </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ 
              type: "spring", 
              stiffness: 400, 
              damping: 25,
              mass: 0.8
            }}
            className="fixed bottom-8 right-8 bg-green-500 text-white px-6 py-4 rounded-2xl shadow-2xl z-[999999] flex items-center gap-3 max-w-sm"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 600 }}
              className="w-6 h-6 bg-green-400 rounded-full flex items-center justify-center flex-shrink-0"
            >
              <span className="text-xs">✓</span>
            </motion.div>
            <span className="text-sm font-medium">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}