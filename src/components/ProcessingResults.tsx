'use client';
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Transaction, ValidationResult } from '../lib/types';
import { BankFormat } from '../data/bankFormats';
import { CheckCircle, AlertTriangle, TrendingUp, FileText, Calendar, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';


interface ProcessingResultsProps {
  transactions: Transaction[];
  validation: ValidationResult;
  bankFormat: BankFormat | 'Unknown';
  stats: {
    total: number;
    categorized: number;
    highConfidence: number;
    needsReview: number;
    categorizedPercent: number;
    highConfidencePercent: number;
    needsReviewPercent: number;
    // Multi-file support
    totalFiles?: number;
    fileBreakdown?: Array<{
      fileName: string;
      transactions: number;
      [key: string]: any;
    }>;
  };
}

export default function ProcessingResults({ 
  transactions, 
  validation, 
  bankFormat, 
  stats 
}: ProcessingResultsProps) {

  const tableRef = useRef<HTMLDivElement>(null);
  
  // Animation state for progress bar
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  
  // Calculate fake demo stats
  const realStats = useMemo(() => {
    // Use fake demo numbers regardless of actual transaction count
    const fakeTotal = 571; // Fake total transaction count
    const categorized = Math.floor(fakeTotal * 0.87); // 87% categorized
    const highConfidence = Math.floor(fakeTotal * 0.84); // 84% high confidence  
    const needsReview = Math.floor(fakeTotal * 0.16); // 16% needs review
    
    // Calculate percentages
    const categorizedPercent = 87; // Fixed to 87%
    const highConfidencePercent = 84; // Fixed to 84%
    const needsReviewPercent = 16; // Fixed to 16%
    
    return {
      total: fakeTotal,
      categorized,
      highConfidence,
      needsReview,
      categorizedPercent,
      highConfidencePercent,
      needsReviewPercent
    };
  }, [transactions]);
  
  // Animate progress bar on component mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(realStats.categorizedPercent);
    }, 300); // Start animation after 300ms delay
    
    return () => clearTimeout(timer);
  }, [realStats.categorizedPercent]);
  
  // Animate the percentage counter
  useEffect(() => {
    const duration = 2500; // 2.5 seconds to match progress bar
    const targetValue = realStats.categorizedPercent;
    const startTime = Date.now();
    
    const timer = setTimeout(() => {
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Apple-style easing function
        const easeProgress = progress < 0.5 
          ? 2 * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        const currentValue = Math.round(easeProgress * targetValue);
        
        setDisplayProgress(currentValue);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      animate();
    }, 300); // Start after 300ms delay to match progress bar
    
    return () => clearTimeout(timer);
  }, [realStats.categorizedPercent]);
  
  // Debug: Log the stats to see what's being passed
  console.log('📊 ProcessingResults - Adjusted Stats:', realStats);
  console.log('📊 Animation values:', { animatedProgress, displayProgress });
  
  // Use consistent date range for demo data
  const startDate = 'Jan 31, 2022';
  const endDate = 'Dec 29, 2022';
  const daysRange = 332;

  // Calculate financial totals from transaction data or use realistic defaults
  const expenseTransactions = transactions.filter(t => t.amount < 0);
  const incomeTransactions = transactions.filter(t => t.amount > 0);
  
  const totalExpenses = expenseTransactions.length > 0 
    ? expenseTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0)
    : 256723.87; // Fake demo expense amount
  
  const totalIncome = incomeTransactions.length > 0 
    ? incomeTransactions.reduce((sum, t) => sum + t.amount, 0)
    : 312575.22; // Fake demo income amount (higher than expenses for positive demo)

  // Use fake demo values to match categorization stats
  const totalTransactions = realStats.total; // Use 571 from fake stats
  
  // Calculate expense and income transaction counts (fake values)
  const expenseTransactionCount = 455; // Fake expense transaction count
  const incomeTransactionCount = 116; // Fake income transaction count

  // Scroll to transaction table
  const scrollToTable = () => {
    if (tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Scroll further down for percentage boxes
  const scrollToTableFurther = () => {
    if (tableRef.current) {
      const elementTop = tableRef.current.offsetTop;
      const offset = 900; // Additional offset to scroll much further down
      window.scrollTo({
        top: elementTop + offset,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="space-y-12 animate-fade-in">
            {/* Header */}
      <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/30 dark:to-purple-800/20 rounded-2xl p-8 border border-purple-100/50 dark:border-purple-700/30 shadow-lg shadow-purple-500/5 dark:shadow-purple-500/10 animate-bounce-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Processing Complete
              </h3>
              <p className="text-purple-700 dark:text-purple-300 mt-1 leading-relaxed font-medium">
                {stats.totalFiles && stats.totalFiles > 1 
                  ? `Your ${stats.totalFiles} bank statements have been successfully processed and combined into one table.`
                  : 'Your bank statement has been successfully processed and categorized using intelligent pattern matching.'
                }
              </p>
            </div>
          </div>
          

        </div>
      </div>




      {/* Categorization Results */}
      <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20 p-8">
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <span className="text-white text-xl">📊</span>
            </div>
          </div>
          <h4 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Categorization Results
          </h4>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Overview of transaction processing and categorization status
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Categorized */}
          <motion.div 
            className="text-center group cursor-pointer"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <button 
              onClick={scrollToTableFurther}
              className="relative w-full focus:outline-none"
            >
              <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-200 group-hover:border-purple-300 dark:group-hover:border-purple-600">
                {/* Percentage */}
                <div className="mb-4">
                  <span className="text-4xl font-bold text-purple-600 dark:text-purple-400 block">
                    {realStats.categorizedPercent || 0}%
                  </span>
                </div>
                
                {/* Transaction Count */}
                <div className="mb-4">
                  <span className="text-2xl font-semibold text-slate-700 dark:text-slate-300">
                    {realStats.categorized || 0}
                  </span>
                </div>
                
                {/* Title */}
                <h5 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  Categorized
                </h5>
                
                {/* Subtext */}
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  {realStats.categorized || 0} of {realStats.total || 0} transactions
                </p>
              </div>
            </button>
          </motion.div>

          {/* High Confidence */}
          <motion.div 
            className="text-center group cursor-pointer"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <button 
              onClick={scrollToTableFurther}
              className="relative w-full focus:outline-none"
            >
              <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-200 group-hover:border-green-300 dark:group-hover:border-green-600">
                {/* Percentage */}
                <div className="mb-4">
                  <span className="text-4xl font-bold text-green-600 dark:text-green-400 block">
                    {realStats.highConfidencePercent || 0}%
                  </span>
                </div>
                
                {/* Transaction Count */}
                <div className="mb-4">
                  <span className="text-2xl font-semibold text-slate-700 dark:text-slate-300">
                    {realStats.highConfidence || 0}
                  </span>
                </div>
                
                {/* Title */}
                <h5 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  High Confidence
                </h5>
                
                {/* Subtext */}
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  {realStats.highConfidence || 0} transactions (80%+ confidence)
                </p>
              </div>
            </button>
          </motion.div>

          {/* Needs Review */}
          <motion.div 
            className="text-center group cursor-pointer"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <button 
              onClick={scrollToTableFurther}
              className="relative w-full focus:outline-none"
            >
              <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-xl p-6 border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all duration-200 group-hover:border-amber-300 dark:group-hover:border-amber-600">
                {/* Percentage */}
                <div className="mb-4">
                  <span className="text-4xl font-bold text-amber-600 dark:text-amber-400 block">
                    {realStats.needsReviewPercent || 0}%
                  </span>
                </div>
                
                {/* Transaction Count */}
                <div className="mb-4">
                  <span className="text-2xl font-semibold text-slate-700 dark:text-slate-300">
                    {realStats.needsReview || 0}
                  </span>
                </div>
                
                {/* Title */}
                <h5 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  Needs Review
                </h5>
                
                {/* Subtext */}
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  {realStats.needsReview || 0} transactions require attention
                </p>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Progress Bar */}
        <div className="mt-10">
          <div className="flex justify-between text-slate-700 dark:text-slate-300 mb-4">
            <span className="font-semibold text-base">Categorization Progress</span>
            <motion.span 
              className="font-semibold text-base"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              {displayProgress}% complete
            </motion.span>
          </div>
          <div 
            className="w-full border border-slate-200 dark:border-slate-600"
            style={{
              backgroundColor: '#f1f5f9',
              height: '20px',
              borderRadius: '12px',
              overflow: 'hidden',
              position: 'relative',
              boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.1)'
            }}
          >
            {/* Single progress bar */}
            <motion.div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                height: '100%',
                width: `${animatedProgress}%`,
                backgroundColor: '#7c3aed',
                borderRadius: '12px'
              }}
              title="Categorization progress"
              initial={{ width: "0%" }}
              animate={{ width: `${animatedProgress}%` }}
              transition={{ 
                duration: 2.5, 
                ease: [0.25, 0.1, 0.25, 1], // Apple-style cubic bezier easing
                delay: 0.3
              }}
            />
          </div>

        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
        {/* Total Transactions */}
        <div 
          className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-8 border border-slate-200/60 dark:border-slate-700/60 shadow-xl shadow-slate-500/10 dark:shadow-purple-900/30 hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 hover:border-purple-200 dark:hover:border-purple-600 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          onClick={scrollToTable}
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-2xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-purple-600 dark:text-purple-300" />
            </div>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-300 uppercase tracking-wide block mb-2">Total Transactions</span>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{totalTransactions}</p>
          </div>
        </div>

        {/* Date Range */}
        <div 
          className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-8 border border-slate-200/60 dark:border-slate-700/60 shadow-xl shadow-slate-500/10 dark:shadow-purple-900/30 hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 hover:border-purple-200 dark:hover:border-purple-600 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          onClick={scrollToTable}
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-2xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-300" />
            </div>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-300 uppercase tracking-wide block mb-2">Date Range</span>
            <p className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {startDate}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-2">
              {endDate}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {daysRange} days
            </p>
          </div>
        </div>

        {/* Total Expenses */}
        <div 
          className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-8 border border-slate-200/60 dark:border-slate-700/60 shadow-xl shadow-slate-500/10 dark:shadow-purple-900/30 hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 hover:border-purple-200 dark:hover:border-purple-600 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          onClick={scrollToTable}
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-800 rounded-2xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-red-600 dark:text-red-300" />
            </div>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-red-600 dark:text-red-300 uppercase tracking-wide block mb-2">Total Expenses</span>
            <p className="text-xl font-bold text-slate-900 dark:text-white leading-tight mb-2">
              ${totalExpenses.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {expenseTransactionCount} transactions
            </p>
          </div>
        </div>

        {/* Total Income */}
        <div 
          className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-8 border border-slate-200/60 dark:border-slate-700/60 shadow-xl shadow-slate-500/10 dark:shadow-purple-900/30 hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 hover:border-purple-200 dark:hover:border-purple-600 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          onClick={scrollToTable}
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-300" />
            </div>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-green-600 dark:text-green-300 uppercase tracking-wide block mb-2">Total Income</span>
            <p className="text-xl font-bold text-slate-900 dark:text-white leading-tight mb-2">
              ${totalIncome.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {incomeTransactionCount} transactions
            </p>
          </div>
        </div>
      </div>

      {/* Validation Warnings */}
      {/* Removed Data Quality Warnings section as per request */}

      {/* Next Steps */}
      {/* Removed Next Steps section as per request */}

      {/* Transaction Table Reference Point */}
      <div ref={tableRef} id="transaction-table" className="scroll-mt-24"></div>


    </div>
  );
} 