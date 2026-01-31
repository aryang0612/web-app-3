'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import NavigationBar from '../../../components/NavigationBar';
import CashFlowReport from '../components/CashFlowReport';
import { useFinancialData } from '../../../context/FinancialDataContext';
import { useClient } from '../../../context/ClientContext';
import { 
  Sparkles,
  CheckCircle,
  BarChart3
} from 'lucide-react';

export default function CashFlowPage() {
  const { financialData: contextData, isSample } = useFinancialData();
  const { clientName } = useClient();
  const [hideDemo] = useState(true); // Always hide demo banner
  const [selectedPeriod, setSelectedPeriod] = useState('ytd');
  const [isGenerating, setIsGenerating] = useState(false);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleGeneratePDF = async () => {
    setIsGenerating(true);
    try {
      // Simulate PDF generation
      await new Promise(resolve => setTimeout(resolve, 1500));
      // In a real app, this would generate and download the PDF
      console.log('Cash Flow PDF generated');
    } catch (error) {
      console.error('Failed to generate PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'ytd': return 'Year to Date';
      case 'quarter': return 'This Quarter';
      case 'month': return 'This Month';
      case 'custom': return 'Custom Period';
      default: return 'Year to Date';
    }
  };

  const hasData = contextData && contextData.transactions && contextData.transactions.length > 0;

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{ backgroundColor: 'var(--theme-bg-primary)' }}
    >
      <NavigationBar activeSection="reports" />
      
      <div className="relative min-h-screen pt-24">

        
        <div className="relative max-w-[1800px] mx-auto px-6 lg:px-8 py-12">
          {/* Apple-style Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl mb-6 shadow-lg"
            >
              <BarChart3 className="w-8 h-8 text-white" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 via-purple-900 to-violet-900 dark:from-white dark:via-purple-100 dark:to-violet-100 bg-clip-text text-transparent mb-4 tracking-tight leading-tight" 
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}
            >
              Cash Flow Statement
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl text-slate-600 dark:text-gray-400 leading-relaxed" 
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}
            >
              Cash movements and liquidity for <span className="font-semibold text-purple-600 dark:text-purple-400">{clientName || 'Your Company'}</span>
            </motion.p>
          </motion.div>

          {/* Cash Flow Report Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <CashFlowReport
              selectedPeriod={selectedPeriod}
              onPeriodChange={setSelectedPeriod}
              onGeneratePDF={handleGeneratePDF}
              formatCurrency={formatCurrency}
              getPeriodLabel={getPeriodLabel}
              isLoading={false}
              isGenerating={isGenerating}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
} 