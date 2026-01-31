'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BrainCircuit, 
  Database, 
  Cpu, 
  ShieldCheck, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  X, 
  DollarSign, 
  AlertTriangle, 
  FileText, 
  BarChart3, 
  PieChart, 
  ActivitySquare, 
  Zap, 
  Target, 
  Calendar, 
  TrendingDown, 
  Eye, 
  EyeOff, 
  RefreshCw,
  BarChart,
  Activity,
  Users,
  Upload,
  User,
  Briefcase,
  Building2,
  CreditCard,
  Wallet,
  PiggyBank,
  Calculator,
  Receipt,
  FileSpreadsheet,
  PieChart as PieChartIcon,
  LineChart,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AlertCircle,
  CheckCircle,
  Info,
  Settings,
  MoreHorizontal
} from 'lucide-react';

interface ClientProgressPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onReconcile: () => void;
}

const ClientProgressPopup: React.FC<ClientProgressPopupProps> = ({
  isOpen,
  onClose,
  onReconcile
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [aiProcessing, setAiProcessing] = useState(true);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulate AI processing
  useEffect(() => {
    const timer = setTimeout(() => {
      setAiProcessing(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Simulate refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/10 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ 
            type: "spring", 
            damping: 30, 
            stiffness: 400,
            duration: 0.5
          }}
          className="relative bg-white/95 dark:bg-black/95 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden border border-white/20 dark:border-gray-700/30"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-10 p-3 rounded-full bg-white/10 dark:bg-gray-800/50 hover:bg-white/20 dark:hover:bg-gray-700/50 transition-all duration-300 backdrop-blur-sm border border-white/20 dark:border-gray-600/30"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>

          {/* Apple-style gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-purple-50/50 dark:from-black/50 dark:via-neutral-900/30 dark:to-black/50" />

          {/* Content */}
          <div className="relative p-8 max-h-[90vh] overflow-y-auto">
            {/* Centered Header with Profile Picture */}
            <div className="flex flex-col items-center justify-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }}
                className="relative mb-6"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden shadow-2xl border-4 border-white/30 dark:border-gray-700/50 bg-gradient-to-br from-blue-500/20 to-purple-600/20 backdrop-blur-sm">
                                       <img
                       src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face&auto=format&q=80"
                       alt="Bryan Brosler"
                       className="w-full h-full object-cover object-center"
                       style={{ objectPosition: 'center 30%' }}
                     />
                </div>
              </motion.div>
              
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight text-center"
              >
                Bryan Brosler
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg text-gray-600 dark:text-gray-400 mb-6"
              >
                AI-Powered Financial Intelligence
              </motion.p>

              {/* AI Processing Indicator */}
              {aiProcessing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-center gap-3 mb-6"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"
                  />
                  <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                    AI Processing Financial Data...
                  </span>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{currentTime.toLocaleDateString()}</span>
                </div>
                <div className="w-1 h-1 bg-gray-400 rounded-full" />
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{currentTime.toLocaleTimeString()}</span>
                </div>
                <div className="w-1 h-1 bg-gray-400 rounded-full" />
                <button
                  onClick={handleRefresh}
                  className={`flex items-center gap-2 hover:text-blue-600 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Live</span>
                </button>
              </motion.div>
            </div>

                        {/* Dashboard-style Tab Navigation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex justify-center mb-8"
            >
              <div className="flex gap-1 bg-white/70 dark:bg-black/70 backdrop-blur-xl rounded-2xl p-1.5 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                {[
                  { id: 'overview', label: 'Intelligence', icon: BrainCircuit },
                  { id: 'transactions', label: 'Transactions', icon: Receipt },
                  { id: 'analytics', label: 'Analytics', icon: LineChart },
                  { id: 'alerts', label: 'Security', icon: ShieldCheck }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                                            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-500 ${
                          activeTab === tab.id
                            ? 'bg-slate-800 text-white shadow-xl scale-[1.02] border border-slate-600/50'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60 border border-transparent hover:border-slate-300/30'
                        }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {activeTab === tab.id && (
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Tab Content */}
            <div className="space-y-6">
              {activeTab === 'overview' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* AI Intelligence Summary */}
                  <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">AI Intelligence Summary</h3>
                        <p className="text-gray-600 dark:text-gray-400">Real-time financial analysis</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Processing Status</span>
                          <span className="text-green-600 dark:text-green-400 font-medium">Complete</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 dark:text-gray-400">AI Confidence</span>
                          <span className="text-blue-600 dark:text-blue-400 font-medium">94.2%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Data Quality</span>
                          <span className="text-purple-600 dark:text-purple-400 font-medium">Excellent</span>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Anomalies Detected</span>
                          <span className="text-orange-600 dark:text-orange-400 font-medium">3</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Risk Score</span>
                          <span className="text-green-600 dark:text-green-400 font-medium">Low</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Compliance</span>
                          <span className="text-green-600 dark:text-green-400 font-medium">100%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                                             { label: 'Total Transactions', value: '11,847', icon: Receipt, color: 'blue', trend: '+12.3%', detail: 'vs last month' },
                       { label: 'AI Processed', value: '11,336', icon: BrainCircuit, color: 'green', trend: '+8.7%', detail: '95.7% accuracy' },
                       { label: 'Pending Review', value: '511', icon: AlertCircle, color: 'orange', trend: '-15.2%', detail: '4.3% of total' },
                       { label: 'Revenue Processed', value: '$2.47M', icon: TrendingUpIcon, color: 'purple', trend: '+18.9%', detail: 'YTD growth' }
                    ].map((metric, index) => (
                      <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        className="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-6 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-10 h-10 bg-${metric.color}-100 dark:bg-${metric.color}-900/30 rounded-xl flex items-center justify-center`}>
                            <metric.icon className={`w-5 h-5 text-${metric.color}-600 dark:text-${metric.color}-400`} />
                          </div>
                          <span className="text-xs font-medium text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                            {metric.trend}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{metric.label}</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{metric.value}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{metric.detail}</p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Processing Timeline */}
                  <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Processing Timeline</h3>
                    <div className="space-y-4">
                      {[
                        { label: 'Data Ingestion', progress: 100, color: 'green', time: '2.3s' },
                        { label: 'AI Analysis', progress: 100, color: 'blue', time: '8.7s' },
                        { label: 'Categorization', progress: 95.7, color: 'purple', time: '12.1s' },
                        { label: 'Quality Check', progress: 100, color: 'green', time: '3.2s' },
                        { label: 'Export Ready', progress: 78.9, color: 'orange', time: 'In Progress' }
                      ].map((item, index) => (
                        <div key={item.label} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500 dark:text-gray-400">{item.time}</span>
                              <span className="font-medium text-gray-900 dark:text-white">{item.progress}%</span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.progress}%` }}
                              transition={{ delay: 0.9 + index * 0.1, duration: 1.2 }}
                              className={`h-1.5 rounded-full bg-${item.color}-500`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'transactions' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Transaction Summary */}
                  <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                        <Receipt className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Transaction Intelligence</h3>
                        <p className="text-gray-600 dark:text-gray-400">AI-processed financial data</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">11,847</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</div>
                      </div>
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">$2.47M</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Total Volume</div>
                      </div>
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">94.2%</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">AI Accuracy</div>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Table */}
                  <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl border border-white/20 dark:border-gray-700/30 backdrop-blur-sm overflow-hidden">
                    <div className="p-6 border-b border-white/20 dark:border-gray-700/30">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-white/20 dark:bg-gray-700/20">
                          <tr>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">AI Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 dark:divide-gray-700/10">
                          {[
                            { date: '2025-08-03', description: 'Office Supplies - Staples', amount: -156.78, category: 'Office Expenses', status: 'Verified', confidence: 98.5 },
                            { date: '2025-08-02', description: 'Client Payment - ABC Corp', amount: 2500.00, category: 'Revenue', status: 'Pending', confidence: 87.2 },
                            { date: '2025-08-01', description: 'Internet Service - Rogers', amount: -89.99, category: 'Utilities', status: 'Verified', confidence: 99.1 },
                            { date: '2025-07-31', description: 'Software License - QuickBooks', amount: -299.00, category: 'Software', status: 'Verified', confidence: 96.8 },
                            { date: '2025-07-30', description: 'Bank Transfer - Savings', amount: 5000.00, category: 'Transfer', status: 'Pending', confidence: 92.3 }
                          ].map((transaction, index) => (
                            <motion.tr
                              key={index}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.7 + index * 0.1 }}
                              className="hover:bg-white/20 dark:hover:bg-gray-700/20 transition-colors duration-200"
                            >
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-medium">{transaction.date}</td>
                              <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{transaction.description}</td>
                              <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${transaction.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{transaction.category}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                                    transaction.status === 'Verified' 
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                  }`}>
                                    {transaction.status}
                                  </span>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {transaction.confidence}%
                                  </span>
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'analytics' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* Analytics Overview */}
                  <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                    <div className="flex items-center gap-4 mb-6">
                                             <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
                         <LineChart className="w-6 h-6 text-white" />
                       </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Financial Analytics</h3>
                        <p className="text-gray-600 dark:text-gray-400">AI-powered insights</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">+18.9%</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Revenue Growth</div>
                      </div>
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">-12.3%</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Expense Reduction</div>
                      </div>
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">94.2%</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Profit Margin</div>
                      </div>
                    </div>
                  </div>

                  {/* Analytics Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Category Breakdown */}
                    <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Spending Categories</h3>
                      <div className="space-y-4">
                        {[
                          { category: 'Revenue', percentage: 45.2, color: 'green', amount: '$1.11M' },
                          { category: 'Office Expenses', percentage: 20.1, color: 'blue', amount: '$496K' },
                          { category: 'Utilities', percentage: 15.3, color: 'orange', amount: '$378K' },
                          { category: 'Software', percentage: 12.8, color: 'purple', amount: '$316K' },
                          { category: 'Other', percentage: 6.6, color: 'gray', amount: '$163K' }
                        ].map((item, index) => (
                          <motion.div 
                            key={item.category} 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 + index * 0.1 }}
                            className="flex items-center justify-between p-3 rounded-xl hover:bg-white/20 dark:hover:bg-gray-700/20 transition-colors duration-200"
                          >
                            <div className="flex items-center gap-4">
                              <div className={`w-4 h-4 bg-${item.color}-500 rounded-full`} />
                              <div>
                                <span className="text-sm font-medium text-gray-900 dark:text-white">{item.category}</span>
                                <div className="text-xs text-gray-500 dark:text-gray-400">{item.amount}</div>
                              </div>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">{item.percentage}%</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Monthly Trends */}
                    <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Monthly Performance</h3>
                      <div className="space-y-4">
                        {[
                          { month: 'Jan', revenue: 180, expenses: 120, profit: 60 },
                          { month: 'Feb', revenue: 220, expenses: 140, profit: 80 },
                          { month: 'Mar', revenue: 280, expenses: 160, profit: 120 },
                          { month: 'Apr', revenue: 320, expenses: 180, profit: 140 },
                          { month: 'May', revenue: 380, expenses: 200, profit: 180 },
                          { month: 'Jun', revenue: 420, expenses: 220, profit: 200 }
                        ].map((data, index) => (
                          <motion.div 
                            key={data.month} 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 + index * 0.1 }}
                            className="space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-8">{data.month}</span>
                              <div className="flex items-center gap-4">
                                <span className="text-xs text-green-600 dark:text-green-400">+${data.revenue}k</span>
                                <span className="text-xs text-red-600 dark:text-red-400">-${data.expenses}k</span>
                                <span className="text-xs font-medium text-gray-900 dark:text-white">${data.profit}k</span>
                              </div>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                              <div className="flex h-1.5">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(data.revenue / 500) * 100}%` }}
                                  transition={{ delay: 1.0 + index * 0.1, duration: 1.2 }}
                                  className="bg-green-500 rounded-l-full"
                                />
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(data.expenses / 500) * 100}%` }}
                                  transition={{ delay: 1.0 + index * 0.1, duration: 1.2 }}
                                  className="bg-red-500 rounded-r-full"
                                />
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'alerts' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* Security Overview */}
                  <div className="bg-white/60 dark:bg-gray-800/60 rounded-3xl p-8 border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
                    <div className="flex items-center gap-4 mb-6">
                                             <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center">
                         <ShieldCheck className="w-6 h-6 text-white" />
                       </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Security & Compliance</h3>
                        <p className="text-gray-600 dark:text-gray-400">AI-powered threat detection</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">100%</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Compliance</div>
                      </div>
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">3</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Anomalies Detected</div>
                      </div>
                      <div className="text-center p-4 bg-white/40 dark:bg-gray-700/40 rounded-2xl">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">Low</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Risk Score</div>
                      </div>
                    </div>
                  </div>

                  {/* Security Alerts */}
                  <div className="space-y-4">
                    {[
                                             { type: 'success', title: 'System Secure', message: 'All security checks passed successfully', icon: ShieldCheck, time: '2 min ago' },
                       { type: 'info', title: 'AI Analysis Complete', message: 'Financial data processed with 94.2% accuracy', icon: BrainCircuit, time: '5 min ago' },
                       { type: 'warning', title: 'Anomaly Detected', message: '3 unusual transactions flagged for review', icon: AlertTriangle, time: '12 min ago' },
                       { type: 'success', title: 'Export Ready', message: 'Data ready for QuickBooks export', icon: Zap, time: '15 min ago' },
                       { type: 'info', title: 'Compliance Verified', message: 'CRA compliance requirements met', icon: CheckCircle2, time: '18 min ago' }
                    ].map((alert, index) => (
                      <motion.div
                        key={alert.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        className={`p-6 rounded-2xl border backdrop-blur-sm ${
                          alert.type === 'warning' 
                            ? 'bg-yellow-50/60 dark:bg-yellow-900/20 border-yellow-200/50 dark:border-yellow-700/50'
                            : alert.type === 'info'
                            ? 'bg-blue-50/60 dark:bg-blue-900/20 border-blue-200/50 dark:border-blue-700/50'
                            : 'bg-green-50/60 dark:bg-green-900/20 border-green-200/50 dark:border-green-700/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <alert.icon className={`w-6 h-6 mt-1 ${
                              alert.type === 'warning' 
                                ? 'text-yellow-600 dark:text-yellow-400'
                                : alert.type === 'info'
                                ? 'text-blue-600 dark:text-blue-400'
                                : 'text-green-600 dark:text-green-400'
                            }`} />
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{alert.title}</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{alert.message}</p>
                            </div>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{alert.time}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Apple-style Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="flex gap-4 mt-8"
            >
              <button
                onClick={() => {
                  onClose();
                  window.location.href = '/clients/client-1';
                }}
                className="flex-1 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 hover:from-slate-700 hover:via-slate-600 hover:to-slate-800 text-white font-medium py-4 px-8 rounded-xl transition-all duration-500 transform hover:scale-[1.02] hover:shadow-2xl flex items-center justify-center gap-3 group border-2 border-slate-600/50 shadow-lg"
              >
                <span className="text-lg tracking-wide">Go into Profile</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-500" />
              </button>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-8 py-4 border-2 border-slate-400/40 dark:border-slate-500/40 text-slate-700 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all duration-500 backdrop-blur-sm flex items-center gap-3 shadow-md hover:shadow-lg"
              >
                {showDetails ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                <span className="tracking-wide">{showDetails ? 'Hide Details' : 'Show Details'}</span>
              </button>
            </motion.div>
          </div>

          {/* Floating particles effect */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-blue-400/30 rounded-full"
                initial={{
                  x: Math.random() * 800,
                  y: Math.random() * 1200,
                  opacity: 0
                }}
                animate={{
                  x: Math.random() * 800,
                  y: Math.random() * 1200,
                  opacity: [0, 1, 0]
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2
                }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ClientProgressPopup; 