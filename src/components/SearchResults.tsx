'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Calendar, 
  Building2, 
  DollarSign,
  TrendingUp,
  FileText
} from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  vendor: string;
  amount: number;
  category: string;
  confirmed: boolean;
  description?: string;
}

interface SearchResultsProps {
  query: string;
  className?: string;
}

const SearchResults: React.FC<SearchResultsProps> = ({ query, className = "" }) => {
  // Generate fake transactions for "office supplies from last month"
  const transactions: Transaction[] = [
    {
      id: 'txn-1',
      date: '2026-01-15',
      vendor: 'Staples',
      amount: 45.99,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Printer paper and ink cartridges'
    },
    {
      id: 'txn-2',
      date: '2026-01-18',
      vendor: 'Amazon Business',
      amount: 89.47,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Desk organizers and filing supplies'
    },
    {
      id: 'txn-3',
      date: '2026-01-20',
      vendor: 'Office Depot',
      amount: 23.50,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Pens, notebooks, and folders'
    },
    {
      id: 'txn-4',
      date: '2026-01-22',
      vendor: 'Staples',
      amount: 67.25,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Whiteboard markers and erasers'
    },
    {
      id: 'txn-5',
      date: '2026-01-24',
      vendor: 'Amazon Business',
      amount: 15.99,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Sticky notes and paper clips'
    },
    {
      id: 'txn-6',
      date: '2026-01-27',
      vendor: 'Office Depot',
      amount: 34.75,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Binders and dividers'
    },
    {
      id: 'txn-7',
      date: '2026-01-29',
      vendor: 'Staples',
      amount: 53.23,
      category: 'Office Supplies',
      confirmed: true,
      description: 'Envelopes and shipping labels'
    }
  ];

  const totalSpent = transactions.reduce((sum, txn) => sum + txn.amount, 0);
  const transactionCount = transactions.length;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getVendorIcon = (vendor: string) => {
    if (vendor.includes('Amazon')) {
      return <Building2 className="w-5 h-5" />;
    }
    return <FileText className="w-5 h-5" />;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-800/30 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">
              Search Results Summary
            </h3>
            <p className="text-2xl font-bold text-blue-950 dark:text-blue-100">
              {formatCurrency(totalSpent)}
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
              {transactionCount} transaction{transactionCount !== 1 ? 's' : ''} found
            </p>
          </div>
          <div className="w-16 h-16 bg-blue-500/10 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </motion.div>

      {/* Transactions List */}
      <div className="space-y-3">
        {transactions.map((transaction, index) => (
          <motion.div
            key={transaction.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-start justify-between gap-4">
              {/* Left: Icon and Vendor Info */}
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                  {getVendorIcon(transaction.vendor)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      {transaction.vendor}
                    </h4>
                    {transaction.confirmed && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    )}
                  </div>
                  
                  {transaction.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {transaction.description}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDate(transaction.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md font-medium">
                        {transaction.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Amount */}
              <div className="flex-shrink-0">
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatCurrency(transaction.amount)}
                  </p>
                  {transaction.confirmed && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                      Confirmed
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.4 }}
        className="text-center pt-4"
      >
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing results for: <span className="font-medium text-gray-700 dark:text-gray-300">"{query}"</span>
        </p>
      </motion.div>
    </div>
  );
};

export default SearchResults;
