'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Check,
  X,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  EyeOff,
  RefreshCw,
  Settings,
  Zap,
  Target,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Tag,
  Link,
  FileText,
  Smartphone,
  Globe,
  Shield,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  HelpCircle,
  MoreHorizontal,
  ArrowUpDown,
  Filter as FilterIcon,
  Building2,
  CreditCard,
  PiggyBank,
  Briefcase,
  Wallet,
  Banknote,
  Activity,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  ArrowRight
} from 'lucide-react';

// Types
interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string | null;
  match: string | null;
  status: "categorized" | "uncategorized" | "matched";
  aiSuggestion?: string[];
  notes?: string;
  reconciled?: boolean;
  confidence?: number;
}

interface Account {
  id: string;
  name: string;
  type: string;
  bankBalance: number;
  ledgerBalance: number;
  lastReconciled?: string;
  syncStatus: "synced" | "pending" | "error";
}

interface AccountTransactionViewProps {
  account: Account;
  transactions: Transaction[];
  onTransactionUpdate: (transaction: Transaction) => void;
  onBulkCategorize: (transactionIds: string[], category: string) => void;
  onReconcile: () => void;
  onSaveToLedger?: (transactions: Transaction[]) => void;
}

type TabType = 'categorized' | 'uncategorized' | 'all' | 'rules';

export default function AccountTransactionView({ 
  account, 
  transactions, 
  onTransactionUpdate, 
  onBulkCategorize, 
  onReconcile,
  onSaveToLedger
}: AccountTransactionViewProps) {
  // State
  const [activeTab, setActiveTab] = useState<TabType>('categorized');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof Transaction>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    dateRange: { start: '', end: '' },
    category: '',
    amountRange: { min: '', max: '' },
    status: ''
  });

  // Computed values
  const categorizedTransactions = transactions.filter(t => t.status === 'categorized');
  const uncategorizedTransactions = transactions.filter(t => t.status === 'uncategorized');
  const matchedTransactions = transactions.filter(t => t.status === 'matched');

  const totalCategorized = categorizedTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalUncategorized = uncategorizedTransactions.reduce((sum, t) => sum + t.amount, 0);
  const balanceDifference = account.bankBalance - account.ledgerBalance;

  // Filter and sort transactions
  const getFilteredTransactions = useCallback(() => {
    let filtered = transactions;

    // Apply tab filter
    switch (activeTab) {
      case 'categorized':
        filtered = categorizedTransactions;
        break;
      case 'uncategorized':
        filtered = uncategorizedTransactions;
        break;
      case 'all':
        filtered = transactions;
        break;
      case 'rules':
        filtered = matchedTransactions;
        break;
    }

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply filters
    if (filters.category) {
      filtered = filtered.filter(t => t.category === filters.category);
    }
    if (filters.status) {
      filtered = filtered.filter(t => t.status === filters.status);
    }
    if (filters.amountRange.min) {
      filtered = filtered.filter(t => t.amount >= parseFloat(filters.amountRange.min));
    }
    if (filters.amountRange.max) {
      filtered = filtered.filter(t => t.amount <= parseFloat(filters.amountRange.max));
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });

    return filtered;
  }, [transactions, activeTab, searchQuery, filters, sortField, sortDirection]);

  const filteredTransactions = getFilteredTransactions();

  const getAccountIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'bank':
        return <Building2 className="w-5 h-5" />;
      case 'credit_card':
        return <CreditCard className="w-5 h-5" />;
      case 'savings':
        return <PiggyBank className="w-5 h-5" />;
      case 'investment':
        return <TrendingUpIcon className="w-5 h-5" />;
      case 'loan':
        return <Briefcase className="w-5 h-5" />;
      default:
        return <Wallet className="w-5 h-5" />;
    }
  };

  const getAccountColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'bank':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
      case 'credit_card':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
      case 'savings':
        return 'bg-green-500/10 text-green-600 dark:text-green-400';
      case 'investment':
        return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
      case 'loan':
        return 'bg-red-500/10 text-red-600 dark:text-red-400';
      default:
        return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="h-full bg-gray-50/50 dark:bg-black/50 flex flex-col">
      {/* Header Summary */}
      <HeaderSummary account={account} getAccountIcon={getAccountIcon} getAccountColor={getAccountColor} />
      
      {/* Tab Navigation */}
      <TabNavigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        transactionCounts={{
          categorized: categorizedTransactions.length,
          uncategorized: uncategorizedTransactions.length,
          all: transactions.length,
          rules: matchedTransactions.length
        }}
      />
      
      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'categorized' && (
            <CategorizedTransactionsTab
              key="categorized"
              transactions={filteredTransactions}
              onTransactionUpdate={onTransactionUpdate}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              showFilters={showFilters}
              setShowFilters={setShowFilters}
              filters={filters}
              setFilters={setFilters}
              sortField={sortField}
              setSortField={setSortField}
              sortDirection={sortDirection}
              setSortDirection={setSortDirection}
            />
          )}
          
          {activeTab === 'uncategorized' && (
            <UncategorizedTransactionsTab
              key="uncategorized"
              transactions={filteredTransactions}
              onTransactionUpdate={onTransactionUpdate}
              onBulkCategorize={onBulkCategorize}
              selectedTransactions={selectedTransactions}
              setSelectedTransactions={setSelectedTransactions}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          )}
          
          {activeTab === 'all' && (
            <AllTransactionsTab
              key="all"
              transactions={filteredTransactions}
              onTransactionUpdate={onTransactionUpdate}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              sortField={sortField}
              setSortField={setSortField}
              sortDirection={sortDirection}
              setSortDirection={setSortDirection}
            />
          )}
          
          {activeTab === 'rules' && (
            <RuleMatchesTab
              key="rules"
              transactions={filteredTransactions}
              onTransactionUpdate={onTransactionUpdate}
            />
          )}
        </AnimatePresence>
      </div>
      
      {/* Reconciliation Footer */}
      <ReconciliationFooter
        totalCategorized={totalCategorized}
        totalUncategorized={totalUncategorized}
        balanceDifference={balanceDifference}
        onReconcile={onReconcile}
        account={account}
        onSaveToLedger={onSaveToLedger}
        transactions={transactions}
      />
    </div>
  );
}

// Header Summary Component - Apple/Notion Style
function HeaderSummary({ 
  account, 
  getAccountIcon, 
  getAccountColor 
}: { 
  account: Account; 
  getAccountIcon: (type: string) => React.ReactNode;
  getAccountColor: (type: string) => string;
}) {
  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          {/* Account Icon and Name */}
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 ${getAccountColor(account.type)} rounded-2xl flex items-center justify-center shadow-sm`}>
              {getAccountIcon(account.type)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                {account.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 font-medium">
                {account.type.charAt(0).toUpperCase() + account.type.slice(1)} Account
              </p>
            </div>
          </div>

          {/* Sync Status */}
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-100/80 dark:bg-gray-700/80 rounded-full">
            <div className={`w-2 h-2 rounded-full ${
              account.syncStatus === 'synced' ? 'bg-green-500' : 
              account.syncStatus === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
            }`} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {account.syncStatus === 'synced' ? 'Synced 2m ago' : 
               account.syncStatus === 'pending' ? 'Syncing...' : 'Sync failed'}
            </span>
          </div>
        </div>
        
        {/* Balance Cards */}
        <div className="flex items-center space-x-4">
          {/* Bank Balance Card */}
          <motion.div
            whileHover={{ scale: 1.02, y: -1 }}
            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-gray-200/50 dark:border-gray-700/50"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Bank Balance</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  ${account.bankBalance.toLocaleString()}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Ledger Balance Card */}
          <motion.div
            whileHover={{ scale: 1.02, y: -1 }}
            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-gray-200/50 dark:border-gray-700/50"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Ledger Balance</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  ${account.ledgerBalance.toLocaleString()}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Refresh Button */}
          <motion.button
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            className="p-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 hover:shadow-xl transition-all duration-200"
          >
            <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// Tab Navigation Component - Apple Style Segment Controls
function TabNavigation({ 
  activeTab, 
  setActiveTab, 
  transactionCounts 
}: { 
  activeTab: TabType; 
  setActiveTab: (tab: TabType) => void;
  transactionCounts: Record<TabType, number>;
}) {
  const tabs = [
    { id: 'categorized' as TabType, label: 'Categorized', icon: CheckCircle },
    { id: 'uncategorized' as TabType, label: 'Uncategorized', icon: AlertCircle },
    { id: 'all' as TabType, label: 'All', icon: FileText },
    { id: 'rules' as TabType, label: 'Rules & Matches', icon: Target }
  ];

  return (
    <div className="sticky top-0 z-10 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm">
      <div className="flex items-center justify-between p-6">
        {/* Segment Controls */}
        <div className="flex bg-gray-100/80 dark:bg-gray-700/80 rounded-2xl p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 relative ${
                  isActive
                    ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  isActive 
                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' 
                    : 'bg-gray-200/50 dark:bg-gray-600/50 text-gray-500 dark:text-gray-400'
                }`}>
                  {transactionCounts[tab.id]}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Categorized Transactions Tab
function CategorizedTransactionsTab({
  transactions,
  onTransactionUpdate,
  searchQuery,
  setSearchQuery,
  showFilters,
  setShowFilters,
  filters,
  setFilters,
  sortField,
  setSortField,
  sortDirection,
  setSortDirection
}: {
  transactions: Transaction[];
  onTransactionUpdate: (transaction: Transaction) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  filters: any;
  setFilters: (filters: any) => void;
  sortField: keyof Transaction;
  setSortField: (field: keyof Transaction) => void;
  sortDirection: 'asc' | 'desc';
  setSortDirection: (direction: 'asc' | 'desc') => void;
}) {
  const router = useRouter();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-full flex flex-col"
    >
      {/* Search and Filters - Apple/Notion Style */}
      <div className="p-6 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border border-gray-200/80 dark:border-gray-700/80 rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
            
            {/* Filter Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3.5 rounded-2xl transition-all duration-200 ${
                showFilters 
                  ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20' 
                  : 'bg-gray-100/80 dark:bg-gray-700/80 text-gray-600 dark:text-gray-400 border border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-200/80 dark:hover:bg-gray-600/80'
              }`}
            >
              <FilterIcon className="w-5 h-5" />
            </motion.button>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <motion.button
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 8px 25px rgba(122, 90, 248, 0.15)',
                backgroundColor: '#E8D5FF'
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/export-dashboard')}
              className="px-6 py-3.5 rounded-full font-medium transition-all duration-200 flex items-center space-x-2 border-0"
              style={{
                backgroundColor: '#F5F0FF',
                color: '#7A5AF8',
                fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                fontWeight: '500'
              }}
            >
              <span>Ready to export?</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-medium transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              <span>Add Transaction</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Transactions Table - Apple/Notion Style */}
      <div className="flex-1 overflow-auto bg-gray-50/30 dark:bg-black/30">
        <div className="min-w-full">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl m-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200/50 dark:divide-gray-700/50">
              <thead className="bg-gray-50/80 dark:bg-gray-700/80 sticky top-0">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Match
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Notes
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/60 dark:bg-gray-800/60 divide-y divide-gray-200/30 dark:divide-gray-700/30">
                {transactions.map((transaction, index) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    onUpdate={onTransactionUpdate}
                    index={index}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Transaction Row Component - Apple/Notion Style
function TransactionRow({ 
  transaction, 
  onUpdate,
  index 
}: { 
  transaction: Transaction; 
  onUpdate: (transaction: Transaction) => void;
  index: number;
}) {
  const [isEditing, setIsEditing] = useState(false);

  const getCategoryIcon = (category: string) => {
    const categoryLower = category.toLowerCase();
    if (categoryLower.includes('travel')) return '✈️';
    if (categoryLower.includes('food') || categoryLower.includes('dining')) return '🍽️';
    if (categoryLower.includes('office') || categoryLower.includes('supplies')) return '📁';
    if (categoryLower.includes('utilities')) return '⚡';
    if (categoryLower.includes('marketing')) return '📢';
    if (categoryLower.includes('software') || categoryLower.includes('tools')) return '💻';
    if (categoryLower.includes('revenue') || categoryLower.includes('income')) return '💰';
    return '📊';
  };

  return (
    <motion.tr 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/80 transition-all duration-200 group"
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          {new Date(transaction.date).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
          })}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white font-medium">
          {transaction.description}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className={`text-sm font-bold ${
          transaction.amount > 0 
            ? 'text-green-600 dark:text-green-400' 
            : 'text-red-600 dark:text-red-400'
        }`}>
          {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {transaction.category ? (
          <div className="flex items-center space-x-2">
            <span className="text-lg">{getCategoryIcon(transaction.category)}</span>
            <span className="px-3 py-1.5 bg-blue-100/80 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
              {transaction.category}
            </span>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
        {transaction.match || '-'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
        {transaction.notes || '-'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsEditing(!isEditing)}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors opacity-0 group-hover:opacity-100"
        >
          <Edit3 className="w-4 h-4" />
        </motion.button>
      </td>
    </motion.tr>
  );
}

// Reconciliation Footer Component - Glassmorphic Style
function ReconciliationFooter({
  totalCategorized,
  totalUncategorized,
  balanceDifference,
  onReconcile,
  account,
  onSaveToLedger,
  transactions
}: {
  totalCategorized: number;
  totalUncategorized: number;
  balanceDifference: number;
  onReconcile: () => void;
  account: Account;
  onSaveToLedger?: (transactions: Transaction[]) => void;
  transactions: Transaction[];
}) {
  const isReconciled = Math.abs(balanceDifference) < 0.01;

  return (
    <div className="sticky bottom-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-t border-gray-200/50 dark:border-gray-700/50 shadow-lg">
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center space-x-8">
          {/* Categorized Total */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center"
          >
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Categorized</p>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">
              ${totalCategorized.toFixed(2)}
            </p>
          </motion.div>

          {/* Uncategorized Total */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center"
          >
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Uncategorized</p>
            <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
              ${totalUncategorized.toFixed(2)}
            </p>
          </motion.div>

          {/* Difference */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center"
          >
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Difference</p>
            <div className="flex items-center space-x-2">
              <p className={`text-lg font-bold ${
                isReconciled 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                ${balanceDifference.toFixed(2)}
              </p>
              {isReconciled && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                >
                  <Check className="w-3 h-3 text-white" />
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          {/* Save to Ledger Button */}
          {onSaveToLedger && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSaveToLedger(transactions)}
              className="px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-2xl font-semibold transition-all duration-200 flex items-center space-x-3 shadow-lg hover:shadow-xl"
            >
              <FileText className="w-5 h-5" />
              <span>Save to Ledger</span>
            </motion.button>
          )}

          {/* Reconcile Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReconcile}
            disabled={isReconciled}
            className={`px-8 py-4 rounded-2xl font-semibold transition-all duration-200 flex items-center space-x-3 shadow-lg ${
              isReconciled
                ? 'bg-green-500 text-white cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-xl'
            }`}
          >
            {isReconciled ? (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>Reconciled</span>
              </>
            ) : (
              <>
                <Target className="w-5 h-5" />
                <span>Reconcile Now</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// Uncategorized Transactions Tab - Apple/Notion Style
function UncategorizedTransactionsTab({
  transactions,
  onTransactionUpdate,
  onBulkCategorize,
  selectedTransactions,
  setSelectedTransactions,
  searchQuery,
  setSearchQuery
}: {
  transactions: Transaction[];
  onTransactionUpdate: (transaction: Transaction) => void;
  onBulkCategorize: (transactionIds: string[], category: string) => void;
  selectedTransactions: string[];
  setSelectedTransactions: (ids: string[]) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}) {
  const [bulkCategory, setBulkCategory] = useState('');

  const handleBulkCategorize = () => {
    if (bulkCategory && selectedTransactions.length > 0) {
      onBulkCategorize(selectedTransactions, bulkCategory);
      setSelectedTransactions([]);
      setBulkCategory('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-full flex flex-col"
    >
      {/* Header with Bulk Actions - Apple/Notion Style */}
      <div className="p-6 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search uncategorized transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border border-gray-200/80 dark:border-gray-700/80 rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
          </div>
          
          {/* Bulk Actions */}
          {selectedTransactions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center space-x-4"
            >
              <select
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
                className="px-4 py-3.5 border border-gray-200/80 dark:border-gray-700/80 rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-gray-900 dark:text-white"
              >
                <option value="">Select category...</option>
                <option value="Travel">Travel</option>
                <option value="Food & Dining">Food & Dining</option>
                <option value="Office Supplies">Office Supplies</option>
                <option value="Utilities">Utilities</option>
                <option value="Marketing">Marketing</option>
              </select>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBulkCategorize}
                disabled={!bulkCategory}
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-2xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Categorize {selectedTransactions.length} items
              </motion.button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="flex-1 overflow-auto bg-gray-50/30 dark:bg-black/30">
        <div className="min-w-full">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl m-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200/50 dark:divide-gray-700/50">
              <thead className="bg-gray-50/80 dark:bg-gray-700/80 sticky top-0">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.length === transactions.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTransactions(transactions.map(t => t.id));
                        } else {
                          setSelectedTransactions([]);
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    AI Suggestions
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/60 dark:bg-gray-800/60 divide-y divide-gray-200/30 dark:divide-gray-700/30">
                {transactions.map((transaction, index) => (
                  <UncategorizedTransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    onUpdate={onTransactionUpdate}
                    isSelected={selectedTransactions.includes(transaction.id)}
                    onSelect={(selected) => {
                      if (selected) {
                        setSelectedTransactions([...selectedTransactions, transaction.id]);
                      } else {
                        setSelectedTransactions(selectedTransactions.filter(id => id !== transaction.id));
                      }
                    }}
                    index={index}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Uncategorized Transaction Row - Apple/Notion Style
function UncategorizedTransactionRow({
  transaction,
  onUpdate,
  isSelected,
  onSelect,
  index
}: {
  transaction: Transaction;
  onUpdate: (transaction: Transaction) => void;
  isSelected: boolean;
  onSelect: (selected: boolean) => void;
  index: number;
}) {
  const [category, setCategory] = useState(transaction.category || '');

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    onUpdate({ ...transaction, category: newCategory, status: 'categorized' });
  };

  return (
    <motion.tr 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/80 transition-all duration-200 group"
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect(e.target.checked)}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          {new Date(transaction.date).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
          })}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white font-medium">
          {transaction.description}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className={`text-sm font-bold ${
          transaction.amount > 0 
            ? 'text-green-600 dark:text-green-400' 
            : 'text-red-600 dark:text-red-400'
        }`}>
          {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {transaction.aiSuggestion && transaction.aiSuggestion.length > 0 && (
          <div className="flex space-x-2">
            {transaction.aiSuggestion.slice(0, 3).map((suggestion, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCategoryChange(suggestion)}
                className="px-3 py-1.5 bg-blue-100/80 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium hover:bg-blue-200/80 dark:hover:bg-blue-800/30 transition-all duration-200"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <select
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="px-3 py-1.5 border border-gray-200/80 dark:border-gray-700/80 rounded-xl bg-white/80 dark:bg-gray-800/80 text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
        >
          <option value="">Select category...</option>
          <option value="Travel">Travel</option>
          <option value="Food & Dining">Food & Dining</option>
          <option value="Office Supplies">Office Supplies</option>
          <option value="Utilities">Utilities</option>
          <option value="Marketing">Marketing</option>
        </select>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors opacity-0 group-hover:opacity-100"
        >
          <MoreHorizontal className="w-4 h-4" />
        </motion.button>
      </td>
    </motion.tr>
  );
}

// All Transactions Tab
function AllTransactionsTab({
  transactions,
  onTransactionUpdate,
  searchQuery,
  setSearchQuery,
  sortField,
  setSortField,
  sortDirection,
  setSortDirection
}: {
  transactions: Transaction[];
  onTransactionUpdate: (transaction: Transaction) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortField: keyof Transaction;
  setSortField: (field: keyof Transaction) => void;
  sortDirection: 'asc' | 'desc';
  setSortDirection: (direction: 'asc' | 'desc') => void;
}) {
  const columns = [
    { key: 'date' as keyof Transaction, label: 'Date' },
    { key: 'description' as keyof Transaction, label: 'Description' },
    { key: 'amount' as keyof Transaction, label: 'Amount' },
    { key: 'category' as keyof Transaction, label: 'Category' },
    { key: 'status' as keyof Transaction, label: 'Status' },
    { key: 'match' as keyof Transaction, label: 'Match' }
  ];

  const handleSort = (field: keyof Transaction) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-full flex flex-col"
    >
      {/* Search */}
      <div className="p-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search all transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-full">
          <div className="bg-white dark:bg-gray-800">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                      onClick={() => handleSort(column.key)}
                    >
                      <div className="flex items-center space-x-1">
                        <span>{column.label}</span>
                        {sortField === column.key && (
                          <ArrowUpDown className="w-4 h-4" />
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {transactions.map((transaction) => (
                  <AllTransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    onUpdate={onTransactionUpdate}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// All Transaction Row
function AllTransactionRow({
  transaction,
  onUpdate
}: {
  transaction: Transaction;
  onUpdate: (transaction: Transaction) => void;
}) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'categorized':
        return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'uncategorized':
        return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200';
      case 'matched':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
        {new Date(transaction.date).toLocaleDateString()}
      </td>
      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
        {transaction.description}
      </td>
      <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
        transaction.amount > 0 
          ? 'text-green-600 dark:text-green-400' 
          : 'text-red-600 dark:text-red-400'
      }`}>
        ${Math.abs(transaction.amount).toFixed(2)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {transaction.category ? (
          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
            {transaction.category}
          </span>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
          {transaction.status}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
        {transaction.match || '-'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          <Edit3 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
}

// Rule Matches Tab
function RuleMatchesTab({
  transactions,
  onTransactionUpdate
}: {
  transactions: Transaction[];
  onTransactionUpdate: (transaction: Transaction) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="p-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              AI & Rule Matches
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Review and accept AI-suggested matches and rule-based categorizations
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors">
              <Settings className="w-4 h-4 mr-2 inline" />
              Manage Rules
            </button>
          </div>
        </div>
      </div>

      {/* Matches Table */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-full">
          <div className="bg-white dark:bg-gray-800">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Suggested Match
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Confidence
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Rule Applied
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {transactions.map((transaction) => (
                  <RuleMatchRow
                    key={transaction.id}
                    transaction={transaction}
                    onUpdate={onTransactionUpdate}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Rule Match Row
function RuleMatchRow({
  transaction,
  onUpdate
}: {
  transaction: Transaction;
  onUpdate: (transaction: Transaction) => void;
}) {
  const handleAccept = () => {
    onUpdate({ ...transaction, status: 'categorized' });
  };

  const handleReject = () => {
    onUpdate({ ...transaction, status: 'uncategorized' });
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600 dark:text-green-400';
    if (confidence >= 70) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-6 py-4">
        <div>
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {transaction.description}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {new Date(transaction.date).toLocaleDateString()} • ${Math.abs(transaction.amount).toFixed(2)}
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
            {transaction.category}
          </span>
          {transaction.aiSuggestion && transaction.aiSuggestion.length > 0 && (
            <div className="flex space-x-1">
              {transaction.aiSuggestion.slice(0, 2).map((suggestion, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs">
                  {suggestion}
                </span>
              ))}
            </div>
          )}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${transaction.confidence || 0}%` }}
            ></div>
          </div>
          <span className={`text-sm font-medium ${getConfidenceColor(transaction.confidence || 0)}`}>
            {transaction.confidence || 0}%
          </span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
        {transaction.match || 'AI Suggestion'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleAccept}
            className="p-2 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={handleReject}
            className="p-2 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
} 