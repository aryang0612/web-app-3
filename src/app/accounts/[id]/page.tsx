'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import NavigationBar from '../../../components/NavigationBar';
import {
  ArrowLeft,
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Tag,
  Download,
  Plus,
  History,
  BarChart3,
  Activity,
  CreditCard,
  Building2,
  Zap,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  MoreVertical,
  Eye,
  Receipt
} from 'lucide-react';

interface Account {
  id: string;
  name: string;
  type: string;
  bank_name?: string;
  account_number?: string;
  balance?: number;
  is_active: boolean;
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category?: string;
  type: 'debit' | 'credit';
}

export default function AccountDetailPage() {
  const params = useParams();
  const router = useRouter();
  const accountId = params.id as string;
  
  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthIncome, setMonthIncome] = useState(0);
  const [monthExpenses, setMonthExpenses] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'debit' | 'credit'>('all');
  const [sortField, setSortField] = useState<'date' | 'amount' | 'description'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showFullLedger, setShowFullLedger] = useState(true);

  useEffect(() => {
    loadAccountData();
  }, [accountId]);

  const loadAccountData = async () => {
    setLoading(true);
    try {
      // WaterWorks account data - in production, fetch from API
      const mockAccount: Account = {
        id: accountId,
        name: 'WaterWorks Business Chequing',
        type: 'bank',
        bank_name: 'Royal Bank of Canada',
        account_number: '1234',
        balance: 24567.50,
        is_active: true
      };

      // Mock transactions - expanded list
      const mockTransactions: Transaction[] = [
        {
          id: 'WW001',
          date: '2026-01-31',
          description: 'INTERAC E-TRANSFER FROM MUNICIPAL WATER DEPT - TREATMENT CONTRACT',
          amount: 8750.00,
          category: 'Water Treatment Services',
          type: 'credit'
        },
        {
          id: 'WW002',
          date: '2026-01-30',
          description: 'PURCHASE AUTHORIZED ON CHEMICAL SUPPLY CO - FILTRATION MEDIA',
          amount: -1245.30,
          category: 'Cost of Goods Sold',
          type: 'debit'
        },
        {
          id: 'WW003',
          date: '2026-01-29',
          description: 'EQUIPMENT SALES - INDUSTRIAL FILTRATION SYSTEM MODEL WF-3000',
          amount: 12500.00,
          category: 'Equipment Sales',
          type: 'credit'
        },
        {
          id: 'WW004',
          date: '2026-01-28',
          description: 'COMMERCIAL RENT - WATERWORKS FACILITY & LABORATORY SPACE',
          amount: -2800.00,
          category: 'Commercial Rent',
          type: 'debit'
        },
        {
          id: 'WW005',
          date: '2026-01-27',
          description: 'MAINTENANCE CONTRACT - ONGOING SYSTEM SUPPORT ABC MANUFACTURING',
          amount: 3200.00,
          category: 'Maintenance Revenue',
          type: 'credit'
        },
        {
          id: 'WW006',
          date: '2026-01-26',
          description: 'PURCHASE AUTHORIZED ON AMAZON.COM - LABORATORY TESTING SUPPLIES',
          amount: -287.45,
          category: 'Office Supplies',
          type: 'debit'
        },
        {
          id: 'WW007',
          date: '2026-01-25',
          description: 'GOVERNMENT GRANT - CLEAN WATER INITIATIVE FUNDING Q1 2026',
          amount: 5000.00,
          category: 'Government Grants',
          type: 'credit'
        },
        {
          id: 'WW008',
          date: '2026-01-24',
          description: 'PURCHASE AUTHORIZED ON SHELL #4567 - FIELD SERVICE VEHICLE FUEL',
          amount: -89.45,
          category: 'Vehicle Expenses',
          type: 'debit'
        },
        {
          id: 'WW009',
          date: '2026-01-23',
          description: 'WATER QUALITY TESTING SERVICES - RESIDENTIAL COMPLEX ANALYSIS',
          amount: 1850.00,
          category: 'Service Revenue',
          type: 'credit'
        },
        {
          id: 'WW010',
          date: '2026-01-22',
          description: 'PURCHASE AUTHORIZED ON ADOBE CREATIVE SUITE - ENGINEERING SOFTWARE',
          amount: -79.99,
          category: 'Software & Technology',
          type: 'debit'
        },
        {
          id: '11',
          date: '2026-01-21',
          description: 'UBER EATS - BUSINESS LUNCH',
          amount: -45.67,
          category: 'Entertainment',
          type: 'debit'
        },
        {
          id: '12',
          date: '2026-01-20',
          description: 'WALMART - OFFICE SUPPLIES',
          amount: -89.23,
          category: 'Supplies',
          type: 'debit'
        },
        {
          id: '13',
          date: '2026-01-19',
          description: 'BANK FEE - MONTHLY SERVICE CHARGE',
          amount: -12.50,
          category: 'Bank Fees',
          type: 'debit'
        },
        {
          id: '14',
          date: '2026-01-18',
          description: 'PAYMENT RECEIVED - CONSULTING FEE',
          amount: 1800.00,
          category: 'Revenue',
          type: 'credit'
        },
        {
          id: '15',
          date: '2026-01-17',
          description: 'CANADIAN TIRE - EQUIPMENT',
          amount: -234.56,
          category: 'Equipment',
          type: 'debit'
        },
        {
          id: '16',
          date: '2026-01-16',
          description: 'INTERNET BILL - ROGERS',
          amount: -89.99,
          category: 'Utilities',
          type: 'debit'
        },
        {
          id: '17',
          date: '2026-01-15',
          description: 'PAYMENT RECEIVED - RETAINER',
          amount: 1500.00,
          category: 'Revenue',
          type: 'credit'
        },
        {
          id: '18',
          date: '2026-01-14',
          description: 'TIM HORTONS - COFFEE MEETING',
          amount: -8.50,
          category: 'Entertainment',
          type: 'debit'
        },
        {
          id: '19',
          date: '2026-01-13',
          description: 'HOME DEPOT - OFFICE RENOVATION',
          amount: -456.78,
          category: 'Office Expenses',
          type: 'debit'
        },
        {
          id: '20',
          date: '2026-01-12',
          description: 'PAYMENT RECEIVED - SERVICE FEE',
          amount: 950.00,
          category: 'Revenue',
          type: 'credit'
        }
      ];

      setAccount(mockAccount);
      setTransactions(mockTransactions);

      // Calculate month-to-date income/expenses
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthTransactions = mockTransactions.filter(t => {
        const txDate = new Date(t.date);
        return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      });

      const income = monthTransactions
        .filter(t => t.type === 'credit')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'debit')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      setMonthIncome(income);
      setMonthExpenses(expenses);
    } catch (error) {
      console.error('Error loading account data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getBankLogo = (bankName?: string) => {
    if (!bankName) return null;
    const bankLower = bankName.toLowerCase();
    if (bankLower.includes('royal bank') || bankLower.includes('rbc')) {
      return '/rbc-logo.svg';
    }
    if (bankLower.includes('td') || bankLower.includes('canada trust')) {
      return '/td-logo.png';
    }
    return null;
  };

  // Filter and sort transactions
  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = transactions;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.type === filterType);
    }

    // Apply sorting
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortField === 'amount') {
        comparison = Math.abs(a.amount) - Math.abs(b.amount);
      } else if (sortField === 'description') {
        comparison = a.description.localeCompare(b.description);
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [transactions, searchQuery, filterType, sortField, sortDirection]);

  if (loading) {
    return (
      <>
        <NavigationBar activeSection="dashboard" />
        <main className="min-h-screen pt-24 pb-12 px-6 bg-slate-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full"></div>
          </div>
        </main>
      </>
    );
  }

  if (!account) {
    return (
      <>
        <NavigationBar activeSection="dashboard" />
        <main className="min-h-screen pt-24 pb-12 px-6 bg-slate-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto">
            <p className="text-gray-600 dark:text-gray-400">Account not found</p>
          </div>
        </main>
      </>
    );
  }

  const bankLogo = getBankLogo(account.bank_name);

  return (
    <>
      <NavigationBar activeSection="dashboard" />
      <main className="min-h-screen pt-24 pb-12 px-6 bg-slate-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 font-light transition-colors"
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Accounts</span>
          </motion.button>

          {/* Account Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-800 rounded-2xl p-8 mb-8 border border-gray-200 dark:border-zinc-700 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                {bankLogo ? (
                  <img 
                    src={bankLogo} 
                    alt={account.bank_name || 'Bank logo'} 
                    className="w-16 h-16 object-contain"
                  />
                ) : (
                  <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                  </div>
                )}
                <div>
                  <h1 
                    className="text-3xl font-light text-gray-900 dark:text-white mb-2"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    {account.name}
                  </h1>
                  <div 
                    className="flex items-center gap-4 text-sm font-light text-gray-600 dark:text-gray-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    {account.account_number && (
                      <span>••••{account.account_number}</span>
                    )}
                    {account.bank_name && (
                      <span className="flex items-center gap-2">
                        <Building2 className="w-4 h-4" />
                        {account.bank_name}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div 
                  className="text-sm font-light text-gray-500 dark:text-gray-400 mb-1"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  Current Balance
                </div>
                <div 
                  className="text-4xl font-light text-gray-900 dark:text-white"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  {account.balance !== undefined ? formatCurrency(account.balance) : '—'}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Ledger Preview & Action Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Dynamic Ledger Preview - Takes 2 columns */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2 bg-white dark:bg-zinc-800 rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              {/* Ledger Header */}
              <div className="bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 p-6 border-b border-gray-200 dark:border-zinc-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-teal-100 dark:bg-teal-900/30 rounded-xl">
                      <History className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div>
                      <h3 
                        className="text-xl font-light text-teal-700 dark:text-teal-300"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        Account Ledger
                      </h3>
                      <p 
                        className="text-xs font-light text-teal-600 dark:text-teal-400"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        {account?.name} • Recent Activity
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/accounts/${accountId}/ledger`)}
                    className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl transition-colors font-light"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    <ArrowLeft className="w-4 h-4 rotate-180" />
                    View Full Ledger
                  </button>
                </div>
                
                {/* Ledger Column Headers */}
                <div className="grid grid-cols-12 gap-2 text-xs font-light text-teal-600 dark:text-teal-400 uppercase tracking-wider border-b border-teal-200 dark:border-teal-700 pb-2">
                  <div className="col-span-2">Date</div>
                  <div className="col-span-1">Ref</div>
                  <div className="col-span-4">Description</div>
                  <div className="col-span-2 text-right">Debit</div>
                  <div className="col-span-2 text-right">Credit</div>
                  <div className="col-span-1 text-right">Balance</div>
                </div>
              </div>

              {/* Ledger Entries */}
              <div className="max-h-80 overflow-y-auto">
                {(() => {
                  // Calculate running balance for ledger display
                  let runningBalance = account?.ledgerBalance || 0;
                  const ledgerEntries = [...transactions]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 8)
                    .reverse(); // Show oldest first for proper running balance
                  
                  return ledgerEntries.map((transaction, index) => {
                    const isDebit = transaction.amount < 0;
                    const amount = Math.abs(transaction.amount);
                    
                    // Update running balance
                    if (index === 0) {
                      runningBalance = (account?.ledgerBalance || 0) - ledgerEntries.reduce((sum, t) => sum + t.amount, 0) + transaction.amount;
                    } else {
                      runningBalance += transaction.amount;
                    }
                    
                    return (
                      <motion.div
                        key={transaction.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="grid grid-cols-12 gap-2 py-3 px-6 border-b border-gray-100 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700/50 transition-colors"
                      >
                        {/* Date */}
                        <div className="col-span-2 text-xs font-light text-gray-600 dark:text-gray-400">
                          {new Date(transaction.date).toLocaleDateString('en-CA', { 
                            month: '2-digit', 
                            day: '2-digit',
                            year: '2-digit'
                          })}
                        </div>
                        
                        {/* Reference */}
                        <div className="col-span-1 text-xs font-light text-gray-500 dark:text-gray-500">
                          {transaction.id.slice(-4).toUpperCase()}
                        </div>
                        
                        {/* Description */}
                        <div className="col-span-4 text-xs font-light text-gray-700 dark:text-gray-300 truncate">
                          {transaction.description}
                        </div>
                        
                        {/* Debit */}
                        <div className="col-span-2 text-xs font-light text-right">
                          {isDebit ? (
                            <span className="text-red-600 dark:text-red-400">
                              ${amount.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                            </span>
                          ) : (
                            <span className="text-gray-300 dark:text-gray-600">—</span>
                          )}
                        </div>
                        
                        {/* Credit */}
                        <div className="col-span-2 text-xs font-light text-right">
                          {!isDebit ? (
                            <span className="text-green-600 dark:text-green-400">
                              ${amount.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                            </span>
                          ) : (
                            <span className="text-gray-300 dark:text-gray-600">—</span>
                          )}
                        </div>
                        
                        {/* Running Balance */}
                        <div className="col-span-1 text-xs font-light text-right">
                          <span className={`${runningBalance >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-600 dark:text-red-400'}`}>
                            ${Math.abs(runningBalance).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                            {runningBalance < 0 && ' DR'}
                          </span>
                        </div>
                      </motion.div>
                    );
                  });
                })()}
                
                {transactions.length === 0 && (
                  <div className="p-8 text-center">
                    <div className="text-gray-400 dark:text-gray-500 mb-2">
                      <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    </div>
                    <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                      No transactions found
                    </p>
                  </div>
                )}
              </div>
              
              {/* Ledger Footer */}
              {transactions.length > 0 && (
                <div className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-zinc-800 dark:to-zinc-700 p-4 border-t border-gray-200 dark:border-zinc-700">
                  <div className="flex justify-between items-center text-xs font-light">
                    <span className="text-gray-600 dark:text-gray-400">
                      Showing {Math.min(8, transactions.length)} of {transactions.length} transactions
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="text-gray-600 dark:text-gray-400">Current Balance:</span>
                      <span className={`font-medium ${(account?.ledgerBalance || 0) >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-600 dark:text-red-400'}`}>
                        ${Math.abs(account?.ledgerBalance || 0).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                        {(account?.ledgerBalance || 0) < 0 && ' DR'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Account Summary Card - Takes 1 column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-zinc-800 rounded-2xl p-6 border border-gray-200 dark:border-zinc-700 shadow-lg"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-teal-100 dark:bg-teal-900/30 rounded-xl">
                  <BarChart3 className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                </div>
                <h3 
                  className="text-xl font-light text-gray-900 dark:text-white"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  Account Summary
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span 
                      className="text-sm font-light text-gray-500 dark:text-gray-400"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Month-to-Date Income
                    </span>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <div 
                    className="text-2xl font-light text-green-600 dark:text-green-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    {formatCurrency(monthIncome)}
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-1">
                    <span 
                      className="text-sm font-light text-gray-500 dark:text-gray-400"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Month-to-Date Expenses
                    </span>
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  </div>
                  <div 
                    className="text-2xl font-light text-red-600 dark:text-red-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    {formatCurrency(monthExpenses)}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Recent Activity Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-zinc-800 rounded-2xl p-6 border border-gray-200 dark:border-zinc-700 shadow-lg mb-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-teal-100 dark:bg-teal-900/30 rounded-xl">
                <Activity className="w-6 h-6 text-teal-600 dark:text-teal-400" />
              </div>
              <h3 
                className="text-xl font-light text-gray-900 dark:text-white"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                Recent Activity
              </h3>
            </div>
            <div className="space-y-3">
              {transactions.slice(0, 4).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-zinc-900/50 hover:bg-gray-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`p-2 rounded-lg ${
                      transaction.type === 'credit' 
                        ? 'bg-green-100 dark:bg-green-900/30' 
                        : 'bg-red-100 dark:bg-red-900/30'
                    }`}>
                      {transaction.type === 'credit' ? (
                        <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div 
                        className="font-light text-gray-900 dark:text-white mb-1"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        {transaction.description}
                      </div>
                      <div 
                        className="text-sm font-light text-gray-500 dark:text-gray-400"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        {formatDate(transaction.date)}
                        {transaction.category && (
                          <span className="ml-2">• {transaction.category}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div 
                    className={`text-lg font-light ${
                      transaction.type === 'credit'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    {transaction.type === 'credit' ? '+' : '-'}
                    {formatCurrency(Math.abs(transaction.amount))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Quick Actions Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-zinc-800 rounded-2xl p-6 border border-gray-200 dark:border-zinc-700 shadow-lg"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-teal-100 dark:bg-teal-900/30 rounded-xl">
                <Zap className="w-6 h-6 text-teal-600 dark:text-teal-400" />
              </div>
              <h3 
                className="text-xl font-light text-gray-900 dark:text-white"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                Quick Actions
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => router.push(`/accounts/${accountId}/categorize`)}
                className="flex items-center gap-3 p-4 rounded-xl bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/30 transition-colors group"
              >
                <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg group-hover:scale-110 transition-transform">
                  <Tag className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div className="text-left">
                  <div 
                    className="font-light text-gray-900 dark:text-white"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Categorize Transactions
                  </div>
                  <div 
                    className="text-xs font-light text-gray-500 dark:text-gray-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Organize your transactions
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push(`/accounts/${accountId}/export`)}
                className="flex items-center gap-3 p-4 rounded-xl bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/30 transition-colors group"
              >
                <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg group-hover:scale-110 transition-transform">
                  <Download className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div className="text-left">
                  <div 
                    className="font-light text-gray-900 dark:text-white"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Export Data
                  </div>
                  <div 
                    className="text-xs font-light text-gray-500 dark:text-gray-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Download statements
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push(`/accounts/${accountId}/add-entry`)}
                className="flex items-center gap-3 p-4 rounded-xl bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/30 transition-colors group"
              >
                <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div className="text-left">
                  <div 
                    className="font-light text-gray-900 dark:text-white"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Add Manual Entry
                  </div>
                  <div 
                    className="text-xs font-light text-gray-500 dark:text-gray-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Record a transaction
                  </div>
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      </main>
    </>
  );
}
