'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Eye, 
  Edit, 
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Calendar,
  DollarSign,
  Tag,
  User,
  Building2,
  CreditCard,
  PiggyBank,
  Landmark,
  TrendingUp,
  Wallet,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Sparkles,
  MessageSquare,
  ExternalLink
} from 'lucide-react';

interface MockTransaction {
  id: string;
  date: string;
  description: string;
  payee: string;
  category: string;
  amount: number;
  balance: number;
  transactionType: string;
  accountId: string;
  isCategorized: boolean;
  isETransfer: boolean;
  referenceNumber?: string;
}

interface MockPayee {
  name: string;
  photo: string;
  category: string;
  aiSuggestion: string;
}

interface MockTransactionTableProps {
  transactions: MockTransaction[];
  accountName: string;
  accountType: string;
  onTransactionClick?: (transaction: MockTransaction) => void;
}

const mockPayees: MockPayee[] = [
  {
    name: 'WaterWorks Inc',
    photo: '/assets/waterworks-logo.png',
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

export default function MockTransactionTable({ 
  transactions, 
  accountName, 
  accountType,
  onTransactionClick 
}: MockTransactionTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'description'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedPayee, setSelectedPayee] = useState<string | null>(null);
  const [showPayeeModal, setShowPayeeModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Filter and sort transactions
  const filteredTransactions = transactions
    .filter(tx => {
      const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           tx.payee.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || tx.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = Math.abs(a.amount) - Math.abs(b.amount);
          break;
        case 'description':
          comparison = a.description.localeCompare(b.description);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking':
        return <Landmark className="w-4 h-4" />;
      case 'savings':
        return <PiggyBank className="w-4 h-4" />;
      case 'credit':
        return <CreditCard className="w-4 h-4" />;
      case 'business':
        return <Building2 className="w-4 h-4" />;
      default:
        return <Wallet className="w-4 h-4" />;
    }
  };

  const getPayeeInfo = (payeeName: string) => {
    return mockPayees.find(p => p.name === payeeName);
  };

  const handlePayeeClick = (payeeName: string) => {
    setSelectedPayee(payeeName);
    setShowPayeeModal(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const categories = [...new Set(transactions.map(tx => tx.category))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getAccountIcon(accountType)}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {accountName}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {filteredTransactions.length} transactions
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
            <Download className="w-4 h-4" />
          </button>
          <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
            <Upload className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      {/* Transaction Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <button
                    onClick={() => {
                      setSortBy('date');
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    }}
                    className="flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                  >
                    Date
                    {sortBy === 'date' && (
                      sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Payee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <button
                    onClick={() => {
                      setSortBy('amount');
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    }}
                    className="flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                  >
                    Amount
                    {sortBy === 'amount' && (
                      sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Balance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredTransactions.map((transaction, index) => {
                const payeeInfo = getPayeeInfo(transaction.payee);
                const isPositive = transaction.amount > 0;
                
                return (
                  <motion.tr
                    key={transaction.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    onClick={() => onTransactionClick?.(transaction)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        {transaction.isETransfer && (
                          <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                        )}
                        <span className="font-medium">{transaction.description}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {transaction.payee ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePayeeClick(transaction.payee);
                          }}
                          className="flex items-center gap-2 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                        >
                          {payeeInfo?.photo ? (
                            <img 
                              src={payeeInfo.photo} 
                              alt={transaction.payee}
                              className="w-6 h-6 rounded-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                              <User className="w-3 h-3 text-gray-500" />
                            </div>
                          )}
                          <span>{transaction.payee}</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        transaction.isCategorized 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {transaction.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`font-medium ${
                        isPositive 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {isPositive ? '+' : ''}{formatCurrency(transaction.amount)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatCurrency(transaction.balance)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        {transaction.isCategorized ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-yellow-500" />
                        )}
                        <span className={transaction.isCategorized ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}>
                          {transaction.isCategorized ? 'Categorized' : 'Pending'}
                        </span>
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
        {showPayeeModal && selectedPayee && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowPayeeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                {getPayeeInfo(selectedPayee)?.photo ? (
                  <img 
                    src={getPayeeInfo(selectedPayee)?.photo} 
                    alt={selectedPayee}
                    className="w-12 h-12 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-500" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedPayee}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {getPayeeInfo(selectedPayee)?.category}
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
                  {getPayeeInfo(selectedPayee)?.aiSuggestion}
                </p>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setShowPayeeModal(false)}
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
    </div>
  );
} 