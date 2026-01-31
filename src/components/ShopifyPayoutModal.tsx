'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Store, 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  CreditCard, 
  Package,
  ArrowUpRight,
  ArrowDownRight,
  X,
  RefreshCw,
  Eye,
  EyeOff,
  Zap,
  Target,
  Users,
  Activity,
  BarChart3,
  PieChart,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  Building2,
  Globe,
  Truck,
  Star,
  Tag,
  Receipt
} from 'lucide-react';

interface ShopifyPayoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Product {
  name: string;
  sales: number;
  revenue: number;
  image: string;
}

const ShopifyPayoutModal: React.FC<ShopifyPayoutModalProps> = ({
  isOpen,
  onClose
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

  // Fake Shopify data
  const shopifyData = {
    totalPayouts: 47832.56,
    totalOrders: 312,
    averageOrderValue: 153.31,
    pendingPayouts: 12435.78,
    nextPayoutDate: "2025-08-08",
    topProducts: [
      { 
        name: "Bose QuietComfort Earbuds", 
        sales: 45, 
        revenue: 6757.50,
        image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=400&fit=crop&crop=center"
      },
      { 
        name: "Apple Watch Series 9", 
        sales: 38, 
        revenue: 5699.24,
        image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop&crop=center"
      },
      { 
        name: "Hydro Flask Water Bottle", 
        sales: 67, 
        revenue: 2010.33,
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop&crop=center"
      },
      { 
        name: "Patagonia Organic Cotton T-Shirt", 
        sales: 89, 
        revenue: 3562.11,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center"
      },
      { 
        name: "JBL Charge 5 Bluetooth Speaker", 
        sales: 23, 
        revenue: 4599.77,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop&crop=center"
      }
    ],
    recentPayouts: [
      { date: "2025-08-01", amount: 8934.12, status: "completed", orders: 58 },
      { date: "2025-07-29", amount: 12567.89, status: "completed", orders: 82 },
      { date: "2024-12-26", amount: 9876.54, status: "completed", orders: 64 },
      { date: "2024-12-24", amount: 15432.01, status: "completed", orders: 98 },
      { date: "2024-12-22", amount: 7654.32, status: "completed", orders: 49 }
    ],
    metrics: [
      { label: "Revenue Growth", value: "+23.5%", trend: "up", icon: TrendingUp, color: "text-green-600" },
      { label: "Order Volume", value: "+18.2%", trend: "up", icon: Package, color: "text-blue-600" },
      { label: "Conversion Rate", value: "4.7%", trend: "up", icon: Target, color: "text-purple-600" },
      { label: "Avg. Order Value", value: "$153.31", trend: "up", icon: DollarSign, color: "text-emerald-600" }
    ]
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
          className="relative bg-white/95 dark:bg-black/95 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-6xl overflow-hidden border border-white/20 dark:border-gray-700/30"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-10 p-3 rounded-full bg-white/10 dark:bg-gray-800/50 hover:bg-white/20 dark:hover:bg-gray-700/50 transition-all duration-300 backdrop-blur-sm border border-white/20 dark:border-gray-600/30"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
          </button>

          {/* Gradient Header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-teal-500/20 border-b border-gray-200/50 dark:border-gray-700/50">
            <div className="absolute inset-0 opacity-30" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }} />
          </div>

          {/* Content */}
          <div className="relative p-8 max-h-[90vh] overflow-y-auto">
            {/* Centered Header with Shopify Logo */}
            <div className="flex flex-col items-center justify-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }}
                className="relative mb-6"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden shadow-2xl border-4 border-white/30 dark:border-gray-700/50 bg-transparent backdrop-blur-sm flex items-center justify-center">
                  <img
                    src="https://www.citypng.com/public/uploads/preview/shopify-bag-icon-symbol-logo-701751695132537nenecmhs0u.png"
                    alt="Shopify Logo"
                    className="w-14 h-14 object-contain"
                    onError={(e) => {
                      // Fallback to Store icon if Shopify logo fails to load
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const fallback = target.parentElement?.querySelector('.fallback-store-icon');
                      if (fallback) fallback.classList.remove('hidden');
                    }}
                  />
                  <Store className="w-12 h-12 text-green-600 dark:text-green-400 fallback-store-icon hidden" />
                </div>
              </motion.div>
              
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight text-center"
              >
                Shopify Payouts
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg text-gray-600 dark:text-gray-400 mb-6"
              >
                Last Month Revenue & Analytics
              </motion.p>

              {/* AI Processing Indicator */}
              {aiProcessing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center gap-3 px-4 py-2 bg-green-100/80 dark:bg-green-900/30 rounded-full border border-green-200/50 dark:border-green-700/50"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <Zap className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </motion.div>
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">
                    AI analyzing sales data...
                  </span>
                </motion.div>
              )}

              {/* Live Time Display */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-center mt-4"
              >
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Live Dashboard</p>
                <div className="flex items-center justify-center gap-2 text-lg font-mono text-gray-700 dark:text-gray-300">
                  <Clock className="w-4 h-4" />
                  {currentTime.toLocaleTimeString()}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {currentTime.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </motion.div>
            </div>

            {/* Tab Navigation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex justify-center mb-8"
            >
              <div className="flex bg-gray-100/80 dark:bg-gray-800/50 rounded-2xl p-2 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50">
                {[
                  { id: 'overview', label: 'Overview', icon: BarChart3 },
                  { id: 'payouts', label: 'Payouts', icon: DollarSign },
                  { id: 'products', label: 'Top Products', icon: Package },
                  { id: 'analytics', label: 'Analytics', icon: Activity }
                ].map((tab, index) => (
                  <motion.button
                    key={tab.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-lg shadow-gray-200/50 dark:shadow-gray-900/50'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Content based on active tab */}
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {shopifyData.metrics.map((metric, index) => (
                      <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: 0.9 + index * 0.1 }}
                        className="bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all duration-300 hover:scale-105"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <metric.icon className={`w-8 h-8 ${metric.color}`} />
                          <motion.div
                            animate={{ 
                              rotate: metric.trend === 'up' ? 0 : 180,
                              scale: [1, 1.2, 1]
                            }}
                            transition={{ 
                              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                              rotate: { duration: 0.3 }
                            }}
                          >
                            <ArrowUpRight className={`w-5 h-5 ${metric.trend === 'up' ? 'text-green-500' : 'text-red-500'}`} />
                          </motion.div>
                        </div>
                        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                          {metric.label}
                        </h3>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {metric.value}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.3 }}
                      className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-6 border border-green-200/50 dark:border-green-700/50"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <DollarSign className="w-8 h-8 text-green-600" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Total Payouts
                        </h3>
                      </div>
                      <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                        ${shopifyData.totalPayouts.toLocaleString()}
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                        Last 30 days
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.4 }}
                      className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-700/50"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <Package className="w-8 h-8 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Total Orders
                        </h3>
                      </div>
                      <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">
                        {shopifyData.totalOrders}
                      </p>
                      <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                        Completed orders
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.5 }}
                      className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-6 border border-purple-200/50 dark:border-purple-700/50"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <Calendar className="w-8 h-8 text-purple-600" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Next Payout
                        </h3>
                      </div>
                      <p className="text-3xl font-bold text-purple-700 dark:text-purple-400">
                        ${shopifyData.pendingPayouts.toLocaleString()}
                      </p>
                      <p className="text-sm text-purple-600 dark:text-purple-400 mt-2">
                        {shopifyData.nextPayoutDate}
                      </p>
                    </motion.div>
                  </div>

                  {/* Live Refresh Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.6 }}
                    className="flex justify-center"
                  >
                    <button
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      className="flex items-center gap-3 px-6 py-3 bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-white dark:hover:bg-gray-700/70 transition-all duration-300 disabled:opacity-50"
                    >
                      <motion.div
                        animate={isRefreshing ? { rotate: 360 } : {}}
                        transition={{ duration: 1, repeat: isRefreshing ? Infinity : 0, ease: "linear" }}
                      >
                        <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </motion.div>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
                      </span>
                    </button>
                  </motion.div>
                </motion.div>
              )}

              {activeTab === 'payouts' && (
                <motion.div
                  key="payouts"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                    <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Recent Payouts
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Your latest Shopify payout history
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50/80 dark:bg-gray-700/50">
                          <tr>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-600 dark:text-gray-400">Date</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-600 dark:text-gray-400">Amount</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-600 dark:text-gray-400">Orders</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-600 dark:text-gray-400">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200/50 dark:divide-gray-700/50">
                          {shopifyData.recentPayouts.map((payout, index) => (
                            <motion.tr
                              key={payout.date}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 * index }}
                              className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
                            >
                              <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{payout.date}</td>
                              <td className="px-6 py-4 text-sm font-semibold text-green-600 dark:text-green-400">
                                ${payout.amount.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{payout.orders}</td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  {payout.status}
                                </span>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'products' && (
                <motion.div
                  key="products"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                    <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Top Performing Products
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Best selling products from last month
                      </p>
                    </div>
                    <div className="p-6 space-y-4">
                      {shopifyData.topProducts.map((product, index) => (
                        <motion.div
                          key={product.name}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-700/30 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-white rounded-xl shadow-sm border border-gray-200/50 dark:border-gray-700/50 overflow-hidden flex items-center justify-center">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover object-center"
                                onError={(e) => {
                                  // Fallback to Package icon if image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const fallback = target.parentElement?.querySelector('.fallback-icon');
                                  if (fallback) fallback.classList.remove('hidden');
                                }}
                              />
                              <Package className="w-8 h-8 text-blue-600 dark:text-blue-400 fallback-icon hidden" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">
                                {product.name}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {product.sales} sales
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-600 dark:text-green-400">
                              ${product.revenue.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Revenue
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'analytics' && (
                <motion.div
                  key="analytics"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Revenue Trends
                      </h3>
                      <div className="space-y-4">
                        {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((week, index) => {
                          const values = [8900, 12400, 15600, 11200];
                          const maxValue = Math.max(...values);
                          const percentage = (values[index] / maxValue) * 100;
                          
                          return (
                            <div key={week} className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">{week}</span>
                                <span className="font-semibold text-gray-900 dark:text-white">
                                  ${values[index].toLocaleString()}
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ delay: 0.2 * index, duration: 0.8 }}
                                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Performance Insights
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                          <div>
                            <p className="font-medium text-green-800 dark:text-green-300">
                              Strong Performance
                            </p>
                            <p className="text-sm text-green-600 dark:text-green-400">
                              23% increase in sales volume
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                          <Info className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-medium text-blue-800 dark:text-blue-300">
                              Peak Season
                            </p>
                            <p className="text-sm text-blue-600 dark:text-blue-400">
                              Holiday shopping boost detected
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                          <AlertTriangle className="w-5 h-5 text-yellow-600" />
                          <div>
                            <p className="font-medium text-yellow-800 dark:text-yellow-300">
                              Optimization Opportunity
                            </p>
                            <p className="text-sm text-yellow-600 dark:text-yellow-400">
                              Consider expanding top products
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ShopifyPayoutModal;