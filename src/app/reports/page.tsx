'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import NavigationBar from '../../components/NavigationBar';
import { useFinancialData } from '../../context/FinancialDataContext';
import { useClient } from '../../context/ClientContext';
import { 
  TrendingUp, 
  Scale,
  BarChart3,
  CheckCircle,
  Sparkles,
  ArrowRight,
  Upload,
  FileBarChart,
  Calendar,
  BarChart,
  Grid2X2,
  RectangleHorizontal
} from 'lucide-react';

export default function ReportsHomePage() {
  const router = useRouter();
  const { financialData: contextData, isSample } = useFinancialData();
  const { clientName } = useClient();
  const [selectedPeriod, setSelectedPeriod] = useState('yearly');

  const reportTypes = [
    {
      id: 'pnl',
      title: 'Profit & Loss',
      description: 'Track revenue, expenses, and net income over time',
      icon: TrendingUp,
      iconType: 'solid',
      color: 'green',
      href: '/reports/pnl',
      metrics: {
        revenue: '$127,500',
        growth: '+12.3%',
        period: 'vs last period'
      },
      features: ['Revenue analysis', 'Expense breakdown', 'Net income tracking', 'Category insights']
    },
    {
      id: 'balance-sheet',
      title: 'Balance Sheet',
      description: 'View your financial position with assets, liabilities, and equity',
      icon: Scale,
      iconType: 'outline',
      color: 'blue',
      href: '/reports/balance-sheet',
      metrics: {
        assets: '$394,200',
        equity: '73.2%',
        period: 'equity ratio'
      },
      features: ['Asset management', 'Liability tracking', 'Equity analysis', 'Financial position']
    },
    {
      id: 'cash-flow',
      title: 'Cash Flow',
      description: 'Monitor cash movements and liquidity trends',
      icon: BarChart3,
      iconType: 'solid',
      color: 'purple',
      href: '/reports/cash-flow',
      metrics: {
        operating: '$84,300',
        flow: '+18.7%',
        period: 'positive flow'
      },
      features: ['Operating activities', 'Investing activities', 'Financing activities', 'Liquidity analysis']
    }
  ];

  const hasData = contextData && contextData.transactions && contextData.transactions.length > 0;

  const periodOptions = [
    { id: 'monthly', label: 'Monthly', icon: Calendar },
    { id: 'quarterly', label: 'Quarterly', icon: BarChart },
    { id: 'yearly', label: 'Yearly', icon: RectangleHorizontal }
  ];

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{ backgroundColor: 'var(--theme-bg-primary)' }}
    >
      <NavigationBar activeSection="reports" />
      
      <div className="relative min-h-screen pt-24">

        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-12">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-6 shadow-lg"
            >
              <FileBarChart className="w-8 h-8 text-white" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight leading-tight" 
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}
            >
              Financial Reports
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed" 
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}
            >
              Beautiful, comprehensive insights for <span className="font-semibold text-blue-400">{clientName || 'Your Company'}</span>
            </motion.p>
          </motion.div>

          {/* Period Selection */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex justify-center mb-12"
          >
            <div 
          className="backdrop-blur-xl rounded-2xl p-2 border shadow-lg"
          style={{ 
            backgroundColor: 'var(--theme-bg-primary)',
            borderColor: 'var(--theme-border)'
          }}
        >
              <div className="flex space-x-1">
                {periodOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <button
                      key={option.id}
                      onClick={() => setSelectedPeriod(option.id)}
                      className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                        selectedPeriod === option.id
                          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 scale-105'
                          : 'text-slate-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/50 dark:hover:bg-gray-700/50'
                      }`}
                      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}
                    >
                      <IconComponent className="w-4 h-4" />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Reports Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16"
          >
            {reportTypes.map((report, index) => {
              const IconComponent = report.icon;
              
              return (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.7 + (index * 0.1) }}
                  className="group relative"
                >
                  <div className="relative overflow-hidden rounded-3xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2 min-h-[480px] flex flex-col">
                    {/* Apple-style gradient overlay */}
                    <div className={`
                      absolute inset-0 bg-gradient-to-br opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500
                      ${report.color === 'green' ? 'from-green-400 via-emerald-400 to-teal-500' : ''}
                      ${report.color === 'blue' ? 'from-blue-400 via-cyan-400 to-indigo-500' : ''}
                      ${report.color === 'purple' ? 'from-purple-400 via-violet-400 to-indigo-500' : ''}
                    `} />
                    
                    <div className="relative p-8 flex flex-col flex-1">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-6">
                        <div className={`
                          w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110
                          ${report.color === 'green' ? 'bg-gradient-to-br from-green-400 to-emerald-500' : ''}
                          ${report.color === 'blue' ? 'bg-gradient-to-br from-blue-400 to-cyan-500' : ''}
                          ${report.color === 'purple' ? 'bg-gradient-to-br from-purple-400 to-violet-500' : ''}
                        `}>
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        
                        <div className="text-right">
                          <p className={`text-sm font-medium ${
                            report.color === 'green' ? 'text-green-600 dark:text-green-400' : ''
                          }${
                            report.color === 'blue' ? 'text-blue-600 dark:text-blue-400' : ''
                          }${
                            report.color === 'purple' ? 'text-purple-600 dark:text-purple-400' : ''
                          }`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                            {report.metrics.growth || report.metrics.equity || report.metrics.flow}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-gray-500" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                            {report.metrics.period}
                          </p>
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="mb-6">
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                          {report.title}
                        </h3>
                        <p className="text-slate-600 dark:text-gray-400 leading-relaxed text-sm" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                          {report.description}
                        </p>
                      </div>

                      {/* Live Metrics */}
                      <div className="mb-6 p-4 rounded-2xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-md border border-white/30 dark:border-gray-700/30">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-slate-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                            {selectedPeriod} Total
                          </span>
                          <span className={`text-lg font-bold ${
                            report.color === 'green' ? 'text-green-700 dark:text-green-300' : ''
                          }${
                            report.color === 'blue' ? 'text-blue-700 dark:text-blue-300' : ''
                          }${
                            report.color === 'purple' ? 'text-purple-700 dark:text-purple-300' : ''
                          }`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                            {report.metrics.revenue || report.metrics.assets || report.metrics.operating}
                          </span>
                        </div>
                      </div>
                      
                      {/* Features */}
                      <div className="mb-6">
                        <ul className="space-y-2">
                          {report.features.slice(0, 3).map((feature, index) => (
                            <li key={index} className="flex items-center space-x-3">
                              <div className={`
                                w-2 h-2 rounded-full
                                ${report.color === 'green' ? 'bg-green-400' : ''}
                                ${report.color === 'blue' ? 'bg-blue-400' : ''}
                                ${report.color === 'purple' ? 'bg-purple-400' : ''}
                              `} />
                              <span className="text-xs text-slate-600 dark:text-gray-400" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                                {feature}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Spacer to push button to bottom */}
                      <div className="flex-1"></div>
                      
                      {/* Action Button */}
                      <button
                        onClick={() => router.push(report.href)}
                        className={`
                          w-full flex items-center justify-center space-x-2 px-6 py-4 
                          rounded-2xl font-semibold transition-all duration-300 
                          group-hover:scale-105 shadow-lg transform-gpu
                          text-white
                          ${report.color === 'green' ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 hover:shadow-green-500/30' : ''}
                          ${report.color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 hover:shadow-blue-500/30' : ''}
                          ${report.color === 'purple' ? 'bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 hover:shadow-purple-500/30' : ''}
                        `}
                        style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}
                      >
                        <span>View Report</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>


        </div>
      </div>
    </div>
  );
} 