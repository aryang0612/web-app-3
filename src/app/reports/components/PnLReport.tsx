'use client';

import { motion } from 'framer-motion';
import DateRangeDropdown from '../../../components/DateRangeDropdown';
import { toast } from '../../../hooks/useToast';
import { 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Download,
  Target,
  Minus,
  Plus,
  Calculator,
  Droplets,
  Waves,
  Zap,
  Sparkles
} from 'lucide-react';

interface PnLReportProps {
  profitLossData: any;
  financialData: any;
  isLoading: boolean;
  isGenerating: boolean;
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  onGeneratePDF: () => void;
  formatCurrency: (amount: number) => string;
  getPeriodLabel: () => string;
}

// WATERWORKS COMPREHENSIVE P&L DATA - DYNAMIC & VIBRANT
const WATERWORKS_PNL_DATA = {
  revenue: {
    total: 1245000,
    items: [
      { name: 'Water Treatment Services', amount: 685000, description: 'Municipal & Industrial Water Treatment', color: 'from-blue-500 to-cyan-500' },
      { name: 'Equipment Sales', amount: 387000, description: 'Filtration Systems & Water Purification Equipment', color: 'from-teal-500 to-blue-500' },
      { name: 'Maintenance Contracts', amount: 173000, description: 'Ongoing System Maintenance & Support', color: 'from-cyan-500 to-teal-500' }
    ]
  },
  costOfGoodsSold: {
    total: 425000,
    items: [
      { name: 'Equipment & Materials', amount: 285000, description: 'Filtration Media, Pumps & Hardware', color: 'from-orange-500 to-red-500' },
      { name: 'Chemical Supplies', amount: 140000, description: 'Water Treatment Chemicals & Additives', color: 'from-red-500 to-pink-500' }
    ]
  },
  grossProfit: 820000,
  operatingExpenses: {
    total: 485000,
    items: [
      { name: 'Engineering Salaries', amount: 185000, description: 'Water Treatment Engineers & Technicians', color: 'from-purple-500 to-indigo-500' },
      { name: 'Field Operations', amount: 95000, description: 'Vehicle Fleet & Field Equipment', color: 'from-indigo-500 to-purple-500' },
      { name: 'Laboratory Testing', amount: 75000, description: 'Water Quality Testing & Analysis', color: 'from-violet-500 to-purple-500' },
      { name: 'Regulatory Compliance', amount: 45000, description: 'Environmental Permits & Certifications', color: 'from-pink-500 to-rose-500' },
      { name: 'Research & Development', amount: 35000, description: 'New Treatment Technology Development', color: 'from-emerald-500 to-teal-500' },
      { name: 'Office & Administration', amount: 28000, description: 'Office Rent & Administrative Costs', color: 'from-slate-500 to-gray-500' },
      { name: 'Marketing & Sales', amount: 22000, description: 'Trade Shows & Customer Acquisition', color: 'from-amber-500 to-orange-500' }
    ]
  },
  operatingIncome: 335000,
  otherIncome: {
    total: 25000,
    items: [
      { name: 'Government Grants', amount: 15000, description: 'Clean Water Initiative Grants', color: 'from-green-500 to-emerald-500' },
      { name: 'Investment Income', amount: 10000, description: 'Treasury Bills & Savings Interest', color: 'from-blue-500 to-indigo-500' }
    ]
  },
  netIncome: 360000
};

export default function PnLReport({
  profitLossData,
  financialData,
  isLoading,
  isGenerating,
  selectedPeriod,
  onPeriodChange,
  onGeneratePDF,
  formatCurrency,
  getPeriodLabel
}: PnLReportProps) {

  const grossProfitMargin = ((WATERWORKS_PNL_DATA.grossProfit / WATERWORKS_PNL_DATA.revenue.total) * 100).toFixed(1);
  const operatingMargin = ((WATERWORKS_PNL_DATA.operatingIncome / WATERWORKS_PNL_DATA.revenue.total) * 100).toFixed(1);
  const netMargin = ((WATERWORKS_PNL_DATA.netIncome / WATERWORKS_PNL_DATA.revenue.total) * 100).toFixed(1);

  return (
    <div className="animate-in fade-in-50 duration-300">
      {/* WaterWorks Dynamic Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8"
      >
        <div className="flex items-center space-x-4">
          <motion.div 
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="relative w-16 h-16 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/25"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Droplets className="w-8 h-8 text-white" />
            </motion.div>
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-2xl"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
          <div>
            <motion.h2 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-3xl font-light tracking-tight leading-snug text-teal-700 dark:text-teal-300" 
              style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
            >
              WaterWorks P&L Statement
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-teal-600 dark:text-teal-400 text-[15px] mt-1 flex items-center gap-2 font-light" 
              style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
            >
              <Waves className="w-4 h-4 text-teal-500" />
              {getPeriodLabel()} • Water treatment revenue & operations
            </motion.p>
          </div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex items-center space-x-4"
        >
          <DateRangeDropdown 
            selectedPeriod={selectedPeriod}
            onPeriodChange={onPeriodChange}
          />
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onGeneratePDF}
            disabled={isGenerating}
            className="relative flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 text-white rounded-2xl hover:from-blue-600 hover:via-cyan-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-2xl shadow-blue-500/25 overflow-hidden" 
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
              animate={{ x: [-100, 200] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <Download className="h-5 w-5 relative z-10" />
            <span className="text-sm font-light relative z-10" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Export WaterWorks PDF</span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gradient-to-r from-slate-200 to-slate-300 dark:from-gray-700 dark:to-gray-600 rounded-2xl w-1/3"></div>
            <div className="space-y-4">
              <div className="h-4 bg-gradient-to-r from-slate-200 to-slate-300 dark:from-gray-700 dark:to-gray-600 rounded-xl w-full"></div>
              <div className="h-4 bg-gradient-to-r from-slate-200 to-slate-300 dark:from-gray-700 dark:to-gray-600 rounded-xl w-3/4"></div>
              <div className="h-4 bg-gradient-to-r from-slate-200 to-slate-300 dark:from-gray-700 dark:to-gray-600 rounded-xl w-1/2"></div>
            </div>
          </div>
        </div>
      )}

      {/* P&L STATEMENT CONTENT */}
      {!isLoading && (
        <div className="space-y-8">
          {/* WATERWORKS KEY METRICS OVERVIEW */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/30 dark:from-gray-800/50 dark:via-blue-900/20 dark:to-cyan-900/20 rounded-3xl p-8 border border-blue-200/50 dark:border-blue-700/30 shadow-2xl shadow-blue-500/10 overflow-hidden"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-cyan-500/5 to-teal-500/5"
              animate={{ 
                background: [
                  'linear-gradient(45deg, rgba(59, 130, 246, 0.05), rgba(6, 182, 212, 0.05), rgba(20, 184, 166, 0.05))',
                  'linear-gradient(135deg, rgba(20, 184, 166, 0.05), rgba(59, 130, 246, 0.05), rgba(6, 182, 212, 0.05))',
                  'linear-gradient(225deg, rgba(6, 182, 212, 0.05), rgba(20, 184, 166, 0.05), rgba(59, 130, 246, 0.05))',
                  'linear-gradient(315deg, rgba(59, 130, 246, 0.05), rgba(6, 182, 212, 0.05), rgba(20, 184, 166, 0.05))'
                ]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            
            <div className="relative z-10 text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mb-4 shadow-lg"
              >
                <Sparkles className="w-8 h-8 text-white" />
              </motion.div>
              <motion.h3 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="text-3xl font-light mb-2 text-teal-700 dark:text-teal-300" 
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                WaterWorks Performance Metrics
              </motion.h3>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.9 }}
                className="text-teal-600 dark:text-teal-400 flex items-center justify-center gap-2 font-light" 
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                <Zap className="w-4 h-4 text-teal-500" />
                Financial performance & profitability analysis
              </motion.p>
            </div>

            <div className="relative z-10 grid md:grid-cols-4 gap-6">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.1 }}
                className="text-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-2xl border border-blue-200/50 dark:border-blue-700/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <p className="text-sm font-light text-teal-600 dark:text-teal-400 mb-2" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Total Revenue</p>
                <span className="text-3xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{formatCurrency(WATERWORKS_PNL_DATA.revenue.total)}</span>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.3 }}
                className="text-center p-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 rounded-2xl border border-emerald-200/50 dark:border-emerald-700/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <p className="text-sm font-light text-teal-600 dark:text-teal-400 mb-2" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Gross Profit</p>
                <span className="text-3xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{formatCurrency(WATERWORKS_PNL_DATA.grossProfit)}</span>
                <p className="text-xs text-teal-500 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{grossProfitMargin}% margin</p>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.5 }}
                className="text-center p-6 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-2xl border border-purple-200/50 dark:border-purple-700/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <p className="text-sm font-light text-teal-600 dark:text-teal-400 mb-2" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Operating Income</p>
                <span className="text-3xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{formatCurrency(WATERWORKS_PNL_DATA.operatingIncome)}</span>
                <p className="text-xs text-teal-500 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{operatingMargin}% margin</p>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.7 }}
                className="text-center p-6 bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-cyan-900/30 dark:to-teal-900/30 rounded-2xl border border-cyan-200/50 dark:border-cyan-700/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <p className="text-sm font-light text-teal-600 dark:text-teal-400 mb-2" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Net Income</p>
                <span className="text-3xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{formatCurrency(WATERWORKS_PNL_DATA.netIncome)}</span>
                <p className="text-xs text-teal-500 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{netMargin}% margin</p>
              </motion.div>
            </div>
          </motion.div>

          {/* WATERWORKS REVENUE SECTION */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md rounded-3xl shadow-2xl border border-blue-200/30 dark:border-blue-700/20 p-8 overflow-hidden relative"
          >
            <motion.div
              className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-full blur-2xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            
            <div className="relative z-10 flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <motion.div 
                  initial={{ rotate: -90, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.7 }}
                  className="w-14 h-14 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/25"
                >
                  <Plus className="w-7 h-7 text-white" />
                </motion.div>
                <div>
                  <motion.h3 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.9 }}
                    className="text-3xl font-light text-teal-700 dark:text-teal-300" 
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Revenue Streams
                  </motion.h3>
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.1 }}
                    className="text-teal-600 dark:text-teal-400 flex items-center gap-2 font-light" 
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    <Droplets className="w-4 h-4 text-teal-500" />
                    Water treatment & equipment sales
                  </motion.p>
                </div>
              </div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.3 }}
                className="text-right"
              >
                <span className="text-4xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                  {formatCurrency(WATERWORKS_PNL_DATA.revenue.total)}
                </span>
              </motion.div>
            </div>

            <div className="relative z-10 bg-gradient-to-br from-blue-50/80 to-cyan-50/80 dark:from-blue-900/30 dark:to-cyan-800/30 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-800/50 backdrop-blur-sm">
              <div className="space-y-4">
                {WATERWORKS_PNL_DATA.revenue.items.map((item, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 1.5 + index * 0.2 }}
                    className={`flex justify-between items-center py-4 px-5 bg-gradient-to-r ${item.color} bg-opacity-10 rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                  >
                    <div>
                      <span className="font-light text-teal-700 dark:text-teal-300 text-lg" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.name}
                      </span>
                      <p className="text-sm text-teal-600 dark:text-teal-400 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.description}
                      </p>
                    </div>
                    <span className="font-light text-2xl text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      {formatCurrency(item.amount)}
                    </span>
                  </motion.div>
                ))}
              </div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 2.1 }}
                className="mt-6 pt-6 border-t border-blue-200/70 dark:border-blue-700/50 flex justify-between items-center bg-gradient-to-r from-blue-100/50 to-cyan-100/50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-4"
              >
                <span className="font-light text-xl text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Total Revenue:</span>
                <span className="font-light text-2xl text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>{formatCurrency(WATERWORKS_PNL_DATA.revenue.total)}</span>
              </motion.div>
            </div>
          </motion.div>

          {/* COST OF GOODS SOLD SECTION */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Minus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                    Cost of Goods Sold
                  </h3>
                  <p className="text-teal-600 dark:text-teal-400 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                    Direct costs of water treatment operations
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-3xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                  ({formatCurrency(WATERWORKS_PNL_DATA.costOfGoodsSold.total)})
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-50/80 to-orange-50/80 dark:from-red-900/30 dark:to-orange-800/30 rounded-2xl p-6 border border-red-200/50 dark:border-red-800/50 backdrop-blur-sm">
              <div className="space-y-4">
                {WATERWORKS_PNL_DATA.costOfGoodsSold.items.map((item, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 + index * 0.2 }}
                    className={`flex justify-between items-center py-4 px-5 bg-gradient-to-r ${item.color} bg-opacity-10 rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                  >
                    <div>
                      <span className="font-light text-teal-700 dark:text-teal-300 text-lg" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.name}
                      </span>
                      <p className="text-sm text-teal-600 dark:text-teal-400 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.description}
                      </p>
                    </div>
                    <span className="font-light text-2xl text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      ({formatCurrency(item.amount)})
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-red-200 dark:border-red-700 flex justify-between">
                <span className="font-light text-teal-700 dark:text-teal-300">Total COGS:</span>
                <span className="font-light text-teal-700 dark:text-teal-300">({formatCurrency(WATERWORKS_PNL_DATA.costOfGoodsSold.total)})</span>
              </div>
            </div>

            {/* GROSS PROFIT CALCULATION */}
            <div className="mt-6 bg-green-100 dark:bg-green-900/30 rounded-xl p-6 border-l-4 border-green-500">
              <div className="flex justify-between items-center">
                <span className="text-lg font-light text-teal-700 dark:text-teal-300">Gross Profit:</span>
                <span className="text-2xl font-light text-teal-700 dark:text-teal-300">{formatCurrency(WATERWORKS_PNL_DATA.grossProfit)}</span>
              </div>
              <p className="text-sm text-teal-600 dark:text-teal-400 mt-2 font-light">
                Revenue - Cost of Goods Sold = {formatCurrency(WATERWORKS_PNL_DATA.revenue.total)} - {formatCurrency(WATERWORKS_PNL_DATA.costOfGoodsSold.total)} = {formatCurrency(WATERWORKS_PNL_DATA.grossProfit)}
              </p>
            </div>
          </motion.div>

          {/* OPERATING EXPENSES SECTION */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                    Operating Expenses
                  </h3>
                  <p className="text-teal-600 dark:text-teal-400 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                    WaterWorks business operations & overhead
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-3xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                  ({formatCurrency(WATERWORKS_PNL_DATA.operatingExpenses.total)})
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50/80 to-indigo-50/80 dark:from-purple-900/30 dark:to-indigo-800/30 rounded-2xl p-6 border border-purple-200/50 dark:border-purple-800/50 backdrop-blur-sm">
              <div className="space-y-4">
                {WATERWORKS_PNL_DATA.operatingExpenses.items.map((item, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                    className={`flex justify-between items-center py-4 px-5 bg-gradient-to-r ${item.color} bg-opacity-10 rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                  >
                    <div>
                      <span className="font-light text-teal-700 dark:text-teal-300 text-lg" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.name}
                      </span>
                      <p className="text-sm text-teal-600 dark:text-teal-400 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.description}
                      </p>
                    </div>
                    <span className="font-light text-2xl text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      ({formatCurrency(item.amount)})
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-purple-200 dark:border-purple-700 flex justify-between">
                <span className="font-light text-teal-700 dark:text-teal-300">Total Operating Expenses:</span>
                <span className="font-light text-teal-700 dark:text-teal-300">({formatCurrency(WATERWORKS_PNL_DATA.operatingExpenses.total)})</span>
              </div>
            </div>

            {/* OPERATING INCOME CALCULATION */}
            <div className="mt-6 bg-blue-100 dark:bg-blue-900/30 rounded-xl p-6 border-l-4 border-blue-500">
              <div className="flex justify-between items-center">
                <span className="text-lg font-light text-teal-700 dark:text-teal-300">Operating Income:</span>
                <span className="text-2xl font-light text-teal-700 dark:text-teal-300">{formatCurrency(WATERWORKS_PNL_DATA.operatingIncome)}</span>
              </div>
              <p className="text-sm text-teal-600 dark:text-teal-400 mt-2 font-light">
                Gross Profit - Operating Expenses = {formatCurrency(WATERWORKS_PNL_DATA.grossProfit)} - {formatCurrency(WATERWORKS_PNL_DATA.operatingExpenses.total)} = {formatCurrency(WATERWORKS_PNL_DATA.operatingIncome)}
              </p>
            </div>
          </motion.div>

          {/* OTHER INCOME & NET INCOME SECTION */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                    Other Income & Net Result
                  </h3>
                  <p className="text-teal-600 dark:text-teal-400 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                    Non-operating income and final WaterWorks profit
                  </p>
                </div>
              </div>
            </div>

            {/* Other Income */}
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-800/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800 mb-6">
              <h4 className="text-lg font-semibold text-emerald-800 dark:text-emerald-200 mb-4">Other Income</h4>
              <div className="space-y-4">
                {WATERWORKS_PNL_DATA.otherIncome.items.map((item, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 + index * 0.2 }}
                    className={`flex justify-between items-center py-4 px-5 bg-gradient-to-r ${item.color} bg-opacity-10 rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                  >
                    <div>
                      <span className="font-light text-teal-700 dark:text-teal-300 text-lg" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.name}
                      </span>
                      <p className="text-sm text-teal-600 dark:text-teal-400 mt-1 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                        {item.description}
                      </p>
                    </div>
                    <span className="font-light text-2xl text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      {formatCurrency(item.amount)}
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-700 flex justify-between">
                <span className="font-light text-teal-700 dark:text-teal-300">Total Other Income:</span>
                <span className="font-light text-teal-700 dark:text-teal-300">{formatCurrency(WATERWORKS_PNL_DATA.otherIncome.total)}</span>
              </div>
            </div>

            {/* NET INCOME CALCULATION */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.3 }}
              className="bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40 rounded-2xl p-8 border-2 border-green-300 dark:border-green-600 shadow-lg"
            >
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.6, delay: 1.5 }}
                  className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl mb-4 shadow-lg"
                >
                  <Droplets className="w-8 h-8 text-white" />
                </motion.div>
                <h4 className="text-3xl font-light text-teal-700 dark:text-teal-300 mb-4" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                  WATERWORKS NET INCOME
                </h4>
                <div className="text-6xl font-light text-teal-700 dark:text-teal-300 mb-4" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                  {formatCurrency(WATERWORKS_PNL_DATA.netIncome)}
                </div>
                <p className="text-teal-600 dark:text-teal-400 text-lg mb-4 font-light" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                  Operating Income + Other Income = {formatCurrency(WATERWORKS_PNL_DATA.operatingIncome)} + {formatCurrency(WATERWORKS_PNL_DATA.otherIncome.total)} = {formatCurrency(WATERWORKS_PNL_DATA.netIncome)}
                </p>
                <div className="inline-flex items-center px-6 py-3 bg-teal-200 dark:bg-teal-800 rounded-full">
                  <Waves className="w-5 h-5 mr-2 text-teal-600 dark:text-teal-300" />
                  <span className="text-sm font-light text-teal-700 dark:text-teal-300" style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>Net Profit Margin: {netMargin}%</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </div>
  );
}