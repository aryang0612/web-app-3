'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileSpreadsheet,
  Download,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Upload,
  Eye,
  Settings,
  ArrowRight,
  BarChart3,
  DollarSign,
  Calendar,
  User,
  Building2,
  Receipt,
  TrendingUp,
  Package,
  RefreshCw,
  MoreHorizontal
} from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  account: string;
  status: 'approved' | 'pending' | 'rejected';
  taxCategory?: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  totalTransactions: number;
  approvedTransactions: number;
  lastExport: string;
}

export default function NewExportPage() {
  const [selectedTaxSoftware, setSelectedTaxSoftware] = useState<string>('');
  const [approvedTransactions, setApprovedTransactions] = useState<Transaction[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);

  // Sample data
  useEffect(() => {
    setApprovedTransactions([
      {
        id: '1',
        date: '2024-01-15',
        description: 'Office supplies',
        amount: -245.67,
        type: 'expense',
        category: 'Office Expenses',
        account: 'Business Checking',
        status: 'approved',
        taxCategory: 'Deductible'
      },
      {
        id: '2',
        date: '2024-01-14',
        description: 'Client payment',
        amount: 2500.00,
        type: 'income',
        category: 'Revenue',
        account: 'Business Checking',
        status: 'approved',
        taxCategory: 'Income'
      },
      {
        id: '3',
        date: '2024-01-13',
        description: 'Software subscription',
        amount: -99.00,
        type: 'expense',
        category: 'Software',
        account: 'Business Credit Card',
        status: 'approved',
        taxCategory: 'Deductible'
      }
    ]);

    setClients([
      {
        id: '1',
        name: 'Acme Corporation',
        email: 'accounting@acme.com',
        status: 'active',
        totalTransactions: 248,
        approvedTransactions: 235,
        lastExport: '2024-01-10'
      },
      {
        id: '2',
        name: 'Tech Solutions Inc.',
        email: 'finance@techsol.com',
        status: 'active',
        totalTransactions: 156,
        approvedTransactions: 142,
        lastExport: '2024-01-08'
      },
      {
        id: '3',
        name: 'Creative Agency',
        email: 'admin@creative.com',
        status: 'inactive',
        totalTransactions: 89,
        approvedTransactions: 75,
        lastExport: '2023-12-15'
      }
    ]);
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsExporting(false);
  };

  const taxSoftwareOptions = [
    { id: 'quickbooks', name: 'QuickBooks', icon: FileSpreadsheet },
    { id: 'sage', name: 'Sage 50', icon: BarChart3 },
    { id: 'xero', name: 'Xero', icon: Package },
    { id: 'csv', name: 'CSV Export', icon: Download }
  ];

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || client.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.320, 1] }}
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Export Center
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Export approved transactions to your tax software
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Data
          </motion.button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="p-6 max-w-7xl mx-auto">
        {/* Top Half - Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          
          {/* Left: Export to Tax Software */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.23, 1, 0.320, 1] }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <FileSpreadsheet className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Export to Tax Software
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choose your preferred tax software
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {taxSoftwareOptions.map((software) => (
                <motion.div
                  key={software.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedTaxSoftware === software.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  onClick={() => setSelectedTaxSoftware(software.id)}
                >
                  <div className="flex items-center gap-3">
                    <software.icon className={`w-5 h-5 ${
                      selectedTaxSoftware === software.id 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`} />
                    <span className={`font-medium ${
                      selectedTaxSoftware === software.id
                        ? 'text-blue-900 dark:text-blue-100'
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {software.name}
                    </span>
                    {selectedTaxSoftware === software.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-auto"
                      >
                        <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!selectedTaxSoftware || isExporting}
              onClick={handleExport}
              className={`w-full mt-6 py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                selectedTaxSoftware && !isExporting
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              }`}
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export Data
                </>
              )}
            </motion.button>
          </motion.div>

          {/* Right: Approved Transactions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.23, 1, 0.320, 1] }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Approved Transactions
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {approvedTransactions.length} transactions ready for export
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
              {approvedTransactions.map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {transaction.description}
                    </span>
                    <span className={`font-semibold ${
                      transaction.amount > 0 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      ${Math.abs(transaction.amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-4">
                      <span>{transaction.date}</span>
                      <span>{transaction.category}</span>
                    </div>
                    <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs">
                      {transaction.taxCategory}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  ${approvedTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0).toFixed(2)}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Third - Client Query Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.23, 1, 0.320, 1] }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Client Query Table
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage client export status and data
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Client</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Transactions</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Approved</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Last Export</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client, index) => (
                  <motion.tr
                    key={client.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                  >
                    <td className="py-4 px-4">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{client.name}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">{client.email}</div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        client.status === 'active'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-900 dark:text-white">{client.totalTransactions}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 dark:text-white">{client.approvedTransactions}</span>
                        <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(client.approvedTransactions / client.totalTransactions) * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400">{client.lastExport}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors duration-200"
                        >
                          <Download className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredClients.length === 0 && (
            <div className="text-center py-8">
              <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No clients found matching your criteria</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}