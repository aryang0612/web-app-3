'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import NavigationBar from '../../../components/NavigationBar';
import {
  ArrowLeft,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  FileText,
  Filter,
  ChevronDown,
  Printer,
  Mail,
  Share2,
  Eye,
  RefreshCw,
  PieChart,
  LineChart,
  Target,
  Zap,
  Calculator,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  MapPin,
  Phone,
  Globe,
  Star,
  Award,
  Briefcase,
  Settings,
  Info,
  HelpCircle,
  ExternalLink,
  Maximize2,
  Minimize2,
  RotateCcw,
  Save,
  Upload,
  Copy,
  Edit3,
  Trash2,
  Plus,
  Minus,
  X,
  Check
} from 'lucide-react';

interface PnLData {
  period: string;
  revenue: {
    total: number;
    items: { name: string; amount: number }[];
  };
  expenses: {
    total: number;
    categories: { name: string; amount: number; items: { name: string; amount: number }[] }[];
  };
  netIncome: number;
  grossProfit: number;
}

export default function PnLReportPage() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'quarterly' | 'yearly' | 'custom'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState('2026-01');
  const [selectedQuarter, setSelectedQuarter] = useState('Q1-2026');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [customStartDate, setCustomStartDate] = useState('2026-01-01');
  const [customEndDate, setCustomEndDate] = useState('2026-01-31');
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'chart' | 'comparison'>('table');
  const [showInsights, setShowInsights] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['revenue', 'expenses']);
  const [showPercentages, setShowPercentages] = useState(true);
  const [comparisonPeriod, setComparisonPeriod] = useState('previous-month');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState<{[key: string]: string}>({});
  const [newNote, setNewNote] = useState('');

  // Mock P&L data for Water Works
  const [pnlData, setPnlData] = useState<PnLData>({
    period: 'January 2026',
    revenue: {
      total: 15450.00,
      items: [
        { name: 'Water System Installation', amount: 8500.00 },
        { name: 'Maintenance Services', amount: 3200.00 },
        { name: 'Emergency Repairs', amount: 2750.00 },
        { name: 'Consultation Fees', amount: 1000.00 }
      ]
    },
    expenses: {
      total: 8932.50,
      categories: [
        {
          name: 'Cost of Goods Sold',
          amount: 4250.00,
          items: [
            { name: 'Pipes and Fittings', amount: 2100.00 },
            { name: 'Pumps and Equipment', amount: 1650.00 },
            { name: 'Installation Materials', amount: 500.00 }
          ]
        },
        {
          name: 'Operating Expenses',
          amount: 3482.50,
          items: [
            { name: 'Vehicle Fuel', amount: 890.00 },
            { name: 'Insurance', amount: 650.00 },
            { name: 'Office Rent', amount: 1200.00 },
            { name: 'Utilities', amount: 245.50 },
            { name: 'Phone & Internet', amount: 189.99 },
            { name: 'Tools & Equipment', amount: 307.01 }
          ]
        },
        {
          name: 'Administrative Expenses',
          amount: 1200.00,
          items: [
            { name: 'Accounting Software', amount: 89.99 },
            { name: 'Office Supplies', amount: 156.78 },
            { name: 'Professional Services', amount: 750.00 },
            { name: 'Bank Fees', amount: 203.23 }
          ]
        }
      ]
    },
    netIncome: 6517.50,
    grossProfit: 11200.00
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const handlePeriodChange = (period: typeof selectedPeriod) => {
    setSelectedPeriod(period);
    setLoading(true);
    
    // Simulate data loading
    setTimeout(() => {
      let newPeriod = '';
      switch (period) {
        case 'monthly':
          newPeriod = new Date(selectedMonth + '-01').toLocaleDateString('en-CA', { month: 'long', year: 'numeric' });
          break;
        case 'quarterly':
          newPeriod = selectedQuarter;
          break;
        case 'yearly':
          newPeriod = `Year ${selectedYear}`;
          break;
        case 'custom':
          newPeriod = `${customStartDate} to ${customEndDate}`;
          break;
      }
      
      setPnlData(prev => ({ ...prev, period: newPeriod }));
      setLoading(false);
    }, 800);
  };

  const handleDownload = (format: 'pdf' | 'excel' | 'csv') => {
    // Simulate download
    const fileName = `WaterWorks_PnL_${selectedPeriod}_${Date.now()}.${format}`;
    console.log(`Downloading ${fileName}`);
    
    // Show success message
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    notification.textContent = `P&L Report downloaded as ${format.toUpperCase()}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  const profitMargin = ((pnlData.netIncome / pnlData.revenue.total) * 100);
  
  // Advanced metrics and insights
  const grossMargin = ((pnlData.grossProfit / pnlData.revenue.total) * 100);
  const operatingExpenses = pnlData.expenses.categories.find(c => c.name === 'Operating Expenses')?.amount || 0;
  const operatingIncome = pnlData.revenue.total - operatingExpenses;
  const operatingMargin = ((operatingIncome / pnlData.revenue.total) * 100);
  
  // Mock comparison data (previous period)
  const previousPeriodData = {
    revenue: 13200.00,
    expenses: 7850.00,
    netIncome: 5350.00,
    profitMargin: 40.5
  };
  
  const revenueGrowth = ((pnlData.revenue.total - previousPeriodData.revenue) / previousPeriodData.revenue) * 100;
  const expenseGrowth = ((pnlData.expenses.total - previousPeriodData.expenses) / previousPeriodData.expenses) * 100;
  const profitGrowth = ((pnlData.netIncome - previousPeriodData.netIncome) / previousPeriodData.netIncome) * 100;
  
  // Business insights
  const insights = [
    {
      type: 'positive',
      title: 'Strong Revenue Growth',
      description: `Revenue increased by ${revenueGrowth.toFixed(1)}% compared to last month`,
      iconName: 'TrendingUp',
      color: 'text-green-600'
    },
    {
      type: 'warning',
      title: 'Rising Operating Costs',
      description: `Operating expenses up ${expenseGrowth.toFixed(1)}% - monitor fuel and equipment costs`,
      iconName: 'AlertTriangle',
      color: 'text-orange-600'
    },
    {
      type: 'positive',
      title: 'Healthy Profit Margin',
      description: `${profitMargin.toFixed(1)}% profit margin is above industry average of 15-20%`,
      iconName: 'Target',
      color: 'text-blue-600'
    },
    {
      type: 'info',
      title: 'Seasonal Opportunity',
      description: 'January typically sees 25% higher demand for emergency repairs',
      iconName: 'Info',
      color: 'text-purple-600'
    }
  ];

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const addNote = (section: string) => {
    if (newNote.trim()) {
      setNotes(prev => ({
        ...prev,
        [section]: newNote
      }));
      setNewNote('');
    }
  };

  return (
    <>
      <NavigationBar activeSection="dashboard" />
      <main className="min-h-screen pt-24 pb-12 px-6 bg-slate-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Header with View Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8 gap-4"
          >
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-light transition-colors"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Export Dashboard</span>
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors font-light"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                <Filter className="w-4 h-4" />
                Filters
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload('pdf')}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl transition-colors font-light"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={() => handleDownload('excel')}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors font-light"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  <FileText className="w-4 h-4" />
                  Excel
                </button>
                <button
                  onClick={() => handleDownload('csv')}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors font-light"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  <BarChart3 className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>
          </motion.div>

          {/* Filters Panel */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white dark:bg-zinc-800 rounded-2xl p-6 border border-gray-200 dark:border-zinc-700 shadow-lg mb-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label 
                    className="block text-sm font-light text-gray-700 dark:text-gray-300 mb-2"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Period Type
                  </label>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => handlePeriodChange(e.target.value as typeof selectedPeriod)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white font-light"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                    <option value="custom">Custom Range</option>
                  </select>
                </div>

                {selectedPeriod === 'monthly' && (
                  <div>
                    <label 
                      className="block text-sm font-light text-gray-700 dark:text-gray-300 mb-2"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Month
                    </label>
                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white font-light"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    />
                  </div>
                )}

                {selectedPeriod === 'quarterly' && (
                  <div>
                    <label 
                      className="block text-sm font-light text-gray-700 dark:text-gray-300 mb-2"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Quarter
                    </label>
                    <select
                      value={selectedQuarter}
                      onChange={(e) => setSelectedQuarter(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white font-light"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segue UI", Roboto, sans-serif' }}
                    >
                      <option value="Q1-2026">Q1 2026</option>
                      <option value="Q2-2026">Q2 2026</option>
                      <option value="Q3-2026">Q3 2026</option>
                      <option value="Q4-2026">Q4 2026</option>
                      <option value="Q4-2025">Q4 2025</option>
                    </select>
                  </div>
                )}

                {selectedPeriod === 'yearly' && (
                  <div>
                    <label 
                      className="block text-sm font-light text-gray-700 dark:text-gray-300 mb-2"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Year
                    </label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white font-light"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                    </select>
                  </div>
                )}

                {selectedPeriod === 'custom' && (
                  <>
                    <div>
                      <label 
                        className="block text-sm font-light text-gray-700 dark:text-gray-300 mb-2"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white font-light"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      />
                    </div>
                    <div>
                      <label 
                        className="block text-sm font-light text-gray-700 dark:text-gray-300 mb-2"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        End Date
                      </label>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white font-light"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      />
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* AI Insights Panel */}
          {showInsights && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-6 border border-teal-200 dark:border-teal-800 shadow-lg mb-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-teal-500 rounded-xl">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 
                      className="text-xl font-light text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      AI Business Insights
                    </h3>
                    <p 
                      className="text-sm font-light text-gray-600 dark:text-gray-400"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Powered by advanced analytics
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowInsights(false)}
                  className="p-2 hover:bg-white/50 dark:hover:bg-zinc-800/50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.1 }}
                    className="bg-white dark:bg-zinc-800 rounded-xl p-4 border border-gray-200 dark:border-zinc-700 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        insight.type === 'positive' ? 'bg-green-100 dark:bg-green-900/30' :
                        insight.type === 'warning' ? 'bg-orange-100 dark:bg-orange-900/30' :
                        insight.type === 'info' ? 'bg-blue-100 dark:bg-blue-900/30' :
                        'bg-gray-100 dark:bg-gray-800'
                      }`}>
                        {insight.iconName === 'TrendingUp' && <TrendingUp className={`w-5 h-5 ${insight.color}`} />}
                        {insight.iconName === 'AlertTriangle' && <AlertTriangle className={`w-5 h-5 ${insight.color}`} />}
                        {insight.iconName === 'Target' && <Target className={`w-5 h-5 ${insight.color}`} />}
                        {insight.iconName === 'Info' && <Info className={`w-5 h-5 ${insight.color}`} />}
                      </div>
                      <div className="flex-1">
                        <h4 
                          className="font-medium text-gray-900 dark:text-white mb-1"
                          style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                        >
                          {insight.title}
                        </h4>
                        <p 
                          className="text-sm font-light text-gray-600 dark:text-gray-400"
                          style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                        >
                          {insight.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Report Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-zinc-800 rounded-2xl p-8 border border-gray-200 dark:border-zinc-700 shadow-lg mb-8"
          >
            <div className="text-center mb-6">
              <h1 
                className="text-3xl font-light text-gray-900 dark:text-white mb-2"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                Water Works
              </h1>
              <h2 
                className="text-xl font-light text-gray-700 dark:text-gray-300 mb-1"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                Profit & Loss Statement
              </h2>
              <p 
                className="text-lg font-light text-gray-600 dark:text-gray-400"
                style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                {pnlData.period}
              </p>
            </div>

            {/* Enhanced Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="text-center p-6 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800 cursor-pointer hover:shadow-lg transition-all"
                onClick={() => setSelectedMetric(selectedMetric === 'revenue' ? null : 'revenue')}
              >
                <div className="flex items-center justify-center mb-3">
                  <TrendingUp className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                </div>
                <div 
                  className="text-3xl font-light text-teal-700 dark:text-teal-300 mb-2"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  {formatCurrency(pnlData.revenue.total)}
                </div>
                <div 
                  className="text-sm font-light text-teal-600 dark:text-teal-400 mb-2"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  Total Revenue
                </div>
                <div className="flex items-center justify-center gap-1">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span 
                    className="text-xs font-medium text-green-600 dark:text-green-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    +{revenueGrowth.toFixed(1)}%
                  </span>
                </div>
                {selectedMetric === 'revenue' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 pt-4 border-t border-teal-200 dark:border-teal-800"
                  >
                    <div className="text-xs text-left space-y-1">
                      {pnlData.revenue.items.map((item, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                          <span className="text-teal-700 dark:text-teal-300">{formatCurrency(item.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>

              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
                <div className="flex items-center justify-center mb-2">
                  <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div 
                  className="text-2xl font-light text-red-700 dark:text-red-300 mb-1"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  {formatCurrency(pnlData.expenses.total)}
                </div>
                <div 
                  className="text-sm font-light text-red-600 dark:text-red-400"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  Total Expenses
                </div>
              </div>

              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <div className="flex items-center justify-center mb-2">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div 
                  className="text-2xl font-light text-green-700 dark:text-green-300 mb-1"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  {formatCurrency(pnlData.netIncome)}
                </div>
                <div 
                  className="text-sm font-light text-green-600 dark:text-green-400"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  Net Income
                </div>
              </div>

              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <div className="flex items-center justify-center mb-2">
                  <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div 
                  className="text-2xl font-light text-blue-700 dark:text-blue-300 mb-1"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  {profitMargin.toFixed(1)}%
                </div>
                <div 
                  className="text-sm font-light text-blue-600 dark:text-blue-400"
                  style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  Profit Margin
                </div>
              </div>
            </div>
          </motion.div>

          {/* Interactive P&L Statement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`bg-white dark:bg-zinc-800 rounded-2xl border border-gray-200 dark:border-zinc-700 shadow-lg overflow-hidden ${
              isFullscreen ? 'fixed inset-4 z-50' : ''
            }`}
          >
            {loading && (
              <div className="absolute inset-0 bg-white/80 dark:bg-zinc-800/80 flex items-center justify-center z-10">
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-5 h-5 animate-spin text-teal-600" />
                  <span 
                    className="text-sm font-light text-gray-600 dark:text-gray-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Updating report...
                  </span>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-zinc-700">
                    <th 
                      className="text-left py-4 px-6 text-sm font-light text-gray-700 dark:text-gray-300 uppercase tracking-wider"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Account
                    </th>
                    <th 
                      className="text-right py-4 px-6 text-sm font-light text-gray-700 dark:text-gray-300 uppercase tracking-wider"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Revenue Section */}
                  <tr 
                    className="border-b border-gray-100 dark:border-zinc-800 bg-teal-50/50 dark:bg-teal-900/10 cursor-pointer hover:bg-teal-100/50 dark:hover:bg-teal-900/20 transition-colors"
                    onClick={() => toggleCategory('revenue')}
                  >
                    <td 
                      className="py-4 px-6 font-medium text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      <div className="flex items-center gap-3">
                        <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategories.includes('revenue') ? 'rotate-0' : '-rotate-90'}`} />
                        REVENUE
                        <div className="flex items-center gap-2 ml-auto">
                          {showPercentages && (
                            <span className="text-xs bg-teal-200 dark:bg-teal-800 text-teal-800 dark:text-teal-200 px-2 py-1 rounded-full">
                              100%
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowNotes(!showNotes);
                            }}
                            className="p-1 hover:bg-teal-200 dark:hover:bg-teal-800 rounded transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td 
                      className="py-4 px-6 text-right font-medium text-teal-700 dark:text-teal-300"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {formatCurrency(pnlData.revenue.total)}
                    </td>
                  </tr>
                  {expandedCategories.includes('revenue') && pnlData.revenue.items.map((item, index) => (
                    <motion.tr 
                      key={index} 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-b border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900/50 group"
                    >
                      <td 
                        className="py-3 px-6 pl-16 font-light text-gray-700 dark:text-gray-300"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        <div className="flex items-center justify-between">
                          <span>{item.name}</span>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {showPercentages && (
                              <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                                {((item.amount / pnlData.revenue.total) * 100).toFixed(1)}%
                              </span>
                            )}
                            <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors">
                              <Info className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td 
                        className="py-3 px-6 text-right font-light text-green-600 dark:text-green-400"
                        style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                      >
                        {formatCurrency(item.amount)}
                      </td>
                    </motion.tr>
                  ))}
                  <tr className="border-b-2 border-gray-200 dark:border-zinc-700 bg-teal-50 dark:bg-teal-900/20">
                    <td 
                      className="py-4 px-6 font-medium text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Total Revenue
                    </td>
                    <td 
                      className="py-4 px-6 text-right font-medium text-green-600 dark:text-green-400 text-lg"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {formatCurrency(pnlData.revenue.total)}
                    </td>
                  </tr>

                  {/* Expenses Section */}
                  <tr 
                    className="border-b border-gray-100 dark:border-zinc-800 bg-red-50/50 dark:bg-red-900/10 cursor-pointer hover:bg-red-100/50 dark:hover:bg-red-900/20 transition-colors"
                    onClick={() => toggleCategory('expenses')}
                  >
                    <td 
                      className="py-4 px-6 font-medium text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      <div className="flex items-center gap-3">
                        <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategories.includes('expenses') ? 'rotate-0' : '-rotate-90'}`} />
                        EXPENSES
                        <div className="flex items-center gap-2 ml-auto">
                          {showPercentages && (
                            <span className="text-xs bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200 px-2 py-1 rounded-full">
                              {((pnlData.expenses.total / pnlData.revenue.total) * 100).toFixed(1)}%
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowNotes(!showNotes);
                            }}
                            className="p-1 hover:bg-red-200 dark:hover:bg-red-800 rounded transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td 
                      className="py-4 px-6 text-right font-medium text-red-700 dark:text-red-300"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {formatCurrency(pnlData.expenses.total)}
                    </td>
                  </tr>
                  {expandedCategories.includes('expenses') && pnlData.expenses.categories.map((category, categoryIndex) => (
                    <React.Fragment key={categoryIndex}>
                      <motion.tr 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/30 cursor-pointer hover:bg-gray-100/50 dark:hover:bg-zinc-900/40 group"
                        onClick={() => toggleCategory(`expense-${categoryIndex}`)}
                      >
                        <td 
                          className="py-3 px-6 pl-12 font-medium text-gray-800 dark:text-gray-200"
                          style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                        >
                          <div className="flex items-center gap-3">
                            <ChevronDown className={`w-4 h-4 transition-transform ${expandedCategories.includes(`expense-${categoryIndex}`) ? 'rotate-0' : '-rotate-90'}`} />
                            {category.name}
                            <div className="flex items-center gap-2 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                              {showPercentages && (
                                <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                                  {((category.amount / pnlData.revenue.total) * 100).toFixed(1)}%
                                </span>
                              )}
                              <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors">
                                <Edit3 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td 
                          className="py-3 px-6 text-right font-medium text-red-600 dark:text-red-400"
                          style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                        >
                          {formatCurrency(category.amount)}
                        </td>
                      </motion.tr>
                      {expandedCategories.includes(`expense-${categoryIndex}`) && category.items.map((item, itemIndex) => (
                        <motion.tr 
                          key={itemIndex} 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="border-b border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900/50 group"
                        >
                          <td 
                            className="py-2 px-6 pl-20 font-light text-gray-600 dark:text-gray-400"
                            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                          >
                            <div className="flex items-center justify-between">
                              <span>{item.name}</span>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                {showPercentages && (
                                  <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                                    {((item.amount / pnlData.revenue.total) * 100).toFixed(1)}%
                                  </span>
                                )}
                                <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors">
                                  <Info className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td 
                            className="py-2 px-6 text-right font-light text-gray-700 dark:text-gray-300"
                            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                          >
                            {formatCurrency(item.amount)}
                          </td>
                        </motion.tr>
                      ))}
                    </React.Fragment>
                  ))}
                  <tr className="border-b-2 border-gray-200 dark:border-zinc-700 bg-red-50 dark:bg-red-900/20">
                    <td 
                      className="py-4 px-6 font-medium text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Total Expenses
                    </td>
                    <td 
                      className="py-4 px-6 text-right font-medium text-red-600 dark:text-red-400 text-lg"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {formatCurrency(pnlData.expenses.total)}
                    </td>
                  </tr>

                  {/* Net Income */}
                  <tr className="border-b-4 border-gray-300 dark:border-zinc-600 bg-green-50 dark:bg-green-900/20">
                    <td 
                      className="py-6 px-6 font-bold text-gray-900 dark:text-white text-lg"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      NET INCOME
                    </td>
                    <td 
                      className="py-6 px-6 text-right font-bold text-green-600 dark:text-green-400 text-xl"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {formatCurrency(pnlData.netIncome)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center"
          >
            <p 
              className="text-sm font-light text-gray-500 dark:text-gray-400"
              style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
            >
              Generated on {new Date().toLocaleDateString('en-CA', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })} • Water Works Financial System
            </p>
          </motion.div>
        </div>
      </main>
    </>
  );
}