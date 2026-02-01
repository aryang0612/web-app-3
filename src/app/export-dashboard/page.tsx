'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText,
  CheckCircle,
  Download,
  FileSpreadsheet,
  Users,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Calendar,
  TrendingUp,
  Upload,
  ExternalLink,
  X,
  ChevronDown,
  ChevronUp,
  Check,
  Send,
  BarChart3,
  FileCheck,
  Save
} from 'lucide-react';

import NavigationBar from '../../components/NavigationBar';
import { ProgressBar } from '../../components/ProgressBar';
import MacOSBannerNotification, { BannerNotification, useBannerNotifications } from '../../components/MacOSBannerNotification';
import { useTransactions, transactionAnimations, type Transaction } from '../../context/TransactionContext';

interface ApprovedTransaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  charter: string;
}

interface UncategorizedTransaction {
  id: string;
  date: string;
  description: string;
  payee: string;
  amount: number;
  charter: string;
  notes: string;
  isCategorized: boolean;
}



// Animation variants for transaction movements
const animationVariants = {
  initial: { 
    opacity: 0, 
    y: -20, 
    scale: 0.95
  },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 25,
      mass: 0.8
    }
  },
  exit: { 
    opacity: 0, 
    y: -20,
    scale: 0.95,
    transition: { 
      duration: 0.3,
      ease: "easeInOut" as const
    }
  }
};

export default function ExportDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [loadingStates, setLoadingStates] = useState<{[key: string]: number}>({});
  const [isExporting, setIsExporting] = useState<{[key: string]: boolean}>({});
  // Banner notifications using reusable hook
  const { notifications, showBanner, dismissNotification } = useBannerNotifications();
  
  // Typing animation state
  const [typedText, setTypedText] = useState('');
  const fullText = "Time to finish up.";
  
  // Use the global transaction context for shared state
  const {
    state: { approvedTransactions, unapprovedTransactions, uncategorizedTransactions },
    moveToUnapproved,
    moveToApproved,
    updateTransaction,
    getTotalAmount
  } = useTransactions();

  // Charter options for the searchable dropdown (matching account code format)
  const charterOptions = [
    '453 - Office Expenses',
    '485 - Subscriptions (Software & Technology)', 
    '493 - Travel & Transportation',
    '400 - Advertising & Marketing',
    '441 - Professional Services',
    '404 - Bank Fees',
    '877 - Transfers',
    '442 - Utilities (Electricity)',
    '445 - Utilities (Natural Gas)',
    '447 - Utilities (Water)',
    '455 - Supplies and Small Tools',
    '433 - Insurance',
    '420 - Entertainment',
    '487 - Training and Continuing Education',
    '449 - Motor Vehicle Expenses',
    '489 - Telephone & Internet',
    '469 - Rent',
    '473 - Repairs and Maintenance',
    '270 - Interest Income',
    '260 - Other Revenue'
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Typing animation effect
  useEffect(() => {
    let currentIndex = 0;
    let typingInterval: NodeJS.Timeout;
    setTypedText('');
    
    // Start typing after a brief delay
    const startDelay = setTimeout(() => {
      typingInterval = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setTypedText(fullText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
        }
      }, 35); // Fast typing speed
    }, 200); // Reduced delay before typing starts

    return () => {
      clearTimeout(startDelay);
      if (typingInterval) clearInterval(typingInterval);
    };
  }, [fullText]);





  const taxSoftware = [
    { 
      id: 'taxcycle', 
      name: 'TaxCycle', 
      icon: FileText, 
      color: 'taxcycle',
      logo: 'https://images.softwaresuggest.com/software_logo/taxcycle-20241105114205.png'
    },
    { 
      id: 'turbotax', 
      name: 'TurboTax', 
      icon: FileSpreadsheet, 
      color: 'turbotax',
      logo: 'https://yt3.googleusercontent.com/ytc/AIdro_k00Bvvp0t0JdGtG36FoAfuGmtK4UKWgfDD353Kk3CXcyo=s900-c-k-c0x00ffffff-no-rj'
    },
    { 
      id: 'xero', 
      name: 'Xero', 
      icon: CheckCircle, 
      color: 'xero',
      logo: 'https://upload.wikimedia.org/wikipedia/en/archive/9/9f/20171204173437%21Xero_software_logo.svg'
    },
    { 
      id: 'quickbooks', 
      name: 'QuickBooks', 
      icon: FileSpreadsheet, 
      color: 'quickbooks',
      logo: '/logo.png'
    }
  ];

  const handleExportClick = async (software: typeof taxSoftware[0]) => {
    setIsExporting(prev => ({ ...prev, [software.id]: true }));
    // Start with initial progress for immediate visual feedback
    setLoadingStates(prev => ({ ...prev, [software.id]: 8 }));

    // Simulate smoother loading progress
    const progressInterval = setInterval(() => {
      setLoadingStates(prev => {
        const currentProgress = prev[software.id] || 8;
        
        // Create more predictable, smooth progress increments
        let increment;
        if (currentProgress < 20) {
          increment = Math.random() * 8 + 4; // 4-12% in early stage
        } else if (currentProgress < 60) {
          increment = Math.random() * 6 + 3; // 3-9% in middle stage
        } else if (currentProgress < 85) {
          increment = Math.random() * 4 + 2; // 2-6% in later stage
        } else {
          increment = Math.random() * 3 + 1; // 1-4% in final stage
        }
        
        const newProgress = Math.min(currentProgress + increment, 100);
        
        if (newProgress >= 100) {
          clearInterval(progressInterval);
          setIsExporting(prevExporting => ({ ...prevExporting, [software.id]: false }));
          
          // Show custom iOS-style notification
          showBanner('Export Complete', `Exported to: ${software.name}`, 'success');
          
          return { ...prev, [software.id]: 100 };
        }
        
        return { ...prev, [software.id]: newProgress };
      });
    }, 80); // Faster updates for smoother animation
  };

  const handleUnapprove = (transaction: Transaction) => {
    // Use the global context to move transaction
    moveToUnapproved(transaction);
    
    // Show custom iOS-style notification
            showBanner('Transaction Moved', 'Moved to Client Query', 'info');
  };

  const handleApprove = (transaction: Transaction) => {
    // Use the global context to move transaction
    moveToApproved(transaction);
    
    // Show custom iOS-style notification
            showBanner('Transaction Approved', 'Successfully approved and moved', 'success');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const handleUncategorizedUpdate = (id: string, field: string, value: string | number) => {
    // Use the global context to update transaction
    updateTransaction(id, { [field]: value });
  };

  const handleSendQuery = () => {
    // Mock client data - in a real app this would come from context or props
    const clientName = "Bryan";
    const clientEmail = "bryan@broslerconsulting.com";
    
    // Show custom iOS-style notification
            showBanner('Query Sent', `${clientName} (${clientEmail}) has received your message`, 'info');
  };

  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

  // Searchable Dropdown Component with React Portal
  const SearchableDropdown = ({ value, onChange, options, placeholder }: {
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder: string;
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [mounted, setMounted] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [clickPosition, setClickPosition] = useState({ x: 0, y: 0, width: 0 });

    const filteredOptions = options.filter(option =>
      option.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
      setMounted(true);
      
      // Cleanup portal container on unmount
      return () => {
        const portalContainer = document.getElementById('dropdown-portal-container');
        if (portalContainer && portalContainer.children.length === 0) {
          document.body.removeChild(portalContainer);
        }
      };
    }, []);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
            buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
          setIsOpen(false);
          setSearchTerm('');
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleButtonClick = (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setClickPosition({
          x: rect.left,
          y: rect.top - 270, // Position dropdown above the button (viewport coordinates)
          width: rect.width
        });
      }
      
      setIsOpen(!isOpen);
    };

    const handleSelect = (option: string) => {
      onChange(option);
      setIsOpen(false);
      setSearchTerm('');
    };

    // Create or get dedicated portal container
    const getPortalTarget = () => {
      if (!mounted) return null;
      
      let portalContainer = document.getElementById('dropdown-portal-container');
      if (!portalContainer) {
        portalContainer = document.createElement('div');
        portalContainer.id = 'dropdown-portal-container';
        portalContainer.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 2147483647;
          isolation: isolate;
        `;
        document.body.appendChild(portalContainer);
      }
      return portalContainer;
    };
    
    const portalTarget = getPortalTarget();

    return (
      <>
        <button
          ref={buttonRef}
          type="button"
          onClick={handleButtonClick}
          className="w-full px-3 py-2 text-xs font-light text-left border rounded-xl flex items-center justify-between focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          style={{
            borderColor: '#E5E7EB',
            backgroundColor: '#FFFFFF',
            color: 'rgb(26, 26, 26)',
            fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }}
        >
          <span style={{ color: value ? 'rgb(26, 26, 26)' : '#64748B' }}>
            {value || placeholder}
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} style={{ color: '#64748B' }} />
        </button>

        {/* React Portal Dropdown */}
        {portalTarget && createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="border rounded-xl shadow-2xl max-h-60 overflow-hidden"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E5E7EB',
                  position: 'fixed',
                  top: clickPosition.y, // Use exact position
                  left: clickPosition.x,
                  width: Math.max(250, clickPosition.width), // Minimum width for better UX
                  pointerEvents: 'auto', // Enable interactions (parent container has pointer-events: none)
                  transform: 'translateZ(0)', // Force hardware acceleration and new stacking context
                  willChange: 'transform' // Optimize for changes
                }}
              >
                <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search here"
                      className="w-full pl-8 pr-3 py-2 text-xs font-light border border-gray-200 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      style={{
                        fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                      autoFocus
                    />
                  </div>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {filteredOptions.length > 0 ? (
                    filteredOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleSelect(option)}
                        className="w-full px-3 py-2 text-left text-xs font-light text-gray-900 dark:text-white hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border-none bg-transparent"
                        style={{
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        {option}
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-xs font-light text-gray-500 dark:text-gray-400"
                      style={{
                        fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                    >
                      No options found
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          portalTarget
        )}
      </>
    );
  };

  return (
    <>
      <NavigationBar activeSection="dashboard" />
      
      {/* MacOS Banner Notifications */}
      <AnimatePresence>
        {notifications.map((notification) => (
          <MacOSBannerNotification 
            key={notification.id} 
            notification={notification}
            onDismiss={dismissNotification}
          />
        ))}
      </AnimatePresence>
      
      <main 
        className="min-h-screen"
        style={{ 
          backgroundColor: '#FEFEFE',
          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}
      >
        {/* Top section with padding for navbar */}
        <div className="pt-24 pb-8 px-6">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 
                className="text-4xl md:text-5xl font-light mb-6 tracking-tight leading-tight py-2"
                style={{
                  background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 25%, #2DD4BF 50%, #5EEAD4 75%, #99F6E4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  filter: 'drop-shadow(0 4px 12px rgba(13, 148, 136, 0.25))',
                  minHeight: '1.2em'
                }}
              >
                {typedText}
                {typedText.length < fullText.length && (
                  <span className="inline-block w-0.5 h-8 bg-current ml-1 animate-pulse" />
                )}
              </h1>
              <p 
                className="text-sm font-light max-w-2xl mx-auto"
                style={{
                  fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  color: '#6B7280'
                }}
              >
                Manage your exports and approved transactions with elegant simplicity
              </p>
            </motion.div>

            {/* Top Half - Split Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              
              {/* Left Section - Export to Tax Software */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="backdrop-blur-xl rounded-2xl p-8 border shadow-lg"
                style={{ 
                  backgroundColor: '#FFFFFF',
                  borderColor: '#F3F4F6',
                  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.02)'
                }}
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl" style={{ backgroundColor: '#EEF2FF' }}>
                      <FileSpreadsheet className="w-6 h-6" style={{ color: '#6366F1' }} />
                    </div>
                    <h2 
                      className="text-xl font-light"
                      style={{ 
                        color: '#1A1A1A',
                        fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                    >
                      Export to Tax Software
                    </h2>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 rounded-xl transition-all duration-200"
                    style={{ backgroundColor: '#F8FAFC' }}
                  >
                    <MoreHorizontal className="w-5 h-5" style={{ color: '#64748B' }} />
                  </motion.button>
                </div>

                {/* Tax Software Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {taxSoftware.map((software) => {
                    const Icon = software.icon;
                    const isLoading = isExporting[software.id];
                    const progress = loadingStates[software.id] || 0;
                    
                    const colorMap = {
                      taxcycle: { 
                        bg: '#F8FAFC', 
                        icon: '#ee3b2e', 
                        button: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                        buttonHover: 'linear-gradient(135deg, #2DD4BF, #14B8A6)'
                      },
                      turbotax: { 
                        bg: '#F8FAFC', 
                        icon: '#d62f28', 
                        button: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                        buttonHover: 'linear-gradient(135deg, #2DD4BF, #14B8A6)'
                      },
                      xero: { 
                        bg: '#F8FAFC', 
                        icon: '#1ab4d7', 
                        button: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                        buttonHover: 'linear-gradient(135deg, #2DD4BF, #14B8A6)'
                      },
                      quickbooks: { 
                        bg: '#F8FAFC', 
                        icon: '#0077C5', 
                        button: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                        buttonHover: 'linear-gradient(135deg, #2DD4BF, #14B8A6)'
                      }
                    };
                    
                    const colors = colorMap[software.color as keyof typeof colorMap];
                    
                    return (
                      <motion.div
                        key={software.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                        whileHover={{ 
                          scale: 1.02,
                          transition: { duration: 0.2 }
                        }}
                        className="relative backdrop-blur-xl rounded-xl p-6 border shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group"
                        style={{ 
                          backgroundColor: '#FFFFFF',
                          borderColor: '#F3F4F6',
                          boxShadow: '0 2px 16px rgba(0, 0, 0, 0.04), 0 1px 4px rgba(0, 0, 0, 0.02)'
                        }}
                        onClick={() => !isLoading && handleExportClick(software)}
                      >
                        {/* Hover gradient effect */}
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-transparent via-transparent to-blue-50/20 dark:to-blue-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        <div className="relative z-10">
                          <div className="flex flex-col items-center text-center space-y-3">
                            <div 
                              className="p-4 group-hover:scale-110 transition-transform duration-200"
                            >
                              <img 
                                src={software.logo} 
                                alt={`${software.name} logo`}
                                className="w-10 h-10 object-contain"
                              />
                            </div>
                            
                            <div>
                              <h3 
                                className="font-light text-xs"
                                style={{ 
                                  color: '#1A1A1A',
                                  fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                {software.name}
                              </h3>
                              <p 
                                className="text-xs mt-1 font-light"
                                style={{ 
                                  color: '#64748B',
                                  fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                Export to {software.name}
                              </p>
                            </div>
                            
                            {isLoading ? (
                              <div className="w-full space-y-2">
                                <ProgressBar 
                                  progress={progress} 
                                  animated={true}
                                  showPercentage={false}
                                  className="h-2"
                                />
                                <div 
                                  className="text-xs font-light"
                                  style={{ 
                                    color: '#64748B',
                                    fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                  }}
                                >
                                  {Math.round(progress)}% Complete
                                </div>
                              </div>
                            ) : (
                              <motion.button 
                                whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full py-3 px-4 text-green-800 dark:text-green-800 rounded-xl text-xs font-light transition-all duration-200"
                                style={{
                                  background: colors.button,
                                  fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                  border: 'none',
                                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)'
                                }}
                                disabled={isLoading}
                              >
                                <Download className="w-3 h-3 inline mr-1" />
                                Export
                              </motion.button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Export Statistics */}
                <div className="mt-6 pt-6 border-t" style={{ borderColor: '#E5E7EB' }}>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div 
                        className="text-sm font-light"
                        style={{ 
                          color: '#10B981',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        479
                      </div>
                      <div 
                        className="text-xs font-light"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Ready to Export
                      </div>
                    </div>
                    <div>
                      <div 
                        className="text-sm font-light"
                        style={{ 
                          color: '#0EA5E9',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        $12,847
                      </div>
                      <div 
                        className="text-xs font-light"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Total Value
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-center mb-1">
                        <img 
                          src="https://images.softwaresuggest.com/software_logo/taxcycle-20241105114205.png"
                          alt="TaxCycle"
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                      <div 
                        className="text-xs font-light"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Last Export
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Section - Download Reports */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="backdrop-blur-xl rounded-2xl p-8 border shadow-lg"
                style={{ 
                  backgroundColor: '#FFFFFF',
                  borderColor: '#F3F4F6',
                  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.02)'
                }}
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl" style={{ backgroundColor: '#EEF2FF' }}>
                      <Download className="w-6 h-6" style={{ color: '#6366F1' }} />
                    </div>
                    <h2 
                      className="text-xl font-light"
                      style={{ 
                        color: '#1A1A1A',
                        fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                    >
                      Download Reports
                    </h2>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 rounded-xl transition-all duration-200"
                    style={{ backgroundColor: '#F8FAFC' }}
                  >
                    <MoreHorizontal className="w-5 h-5" style={{ color: '#64748B' }} />
                  </motion.button>
                </div>

                {/* Download Reports Grid */}
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { 
                      id: 'pnl', 
                      name: 'P&L Statement', 
                      icon: BarChart3, 
                      description: 'Profit & Loss report for the period',
                      color: '#10B981'
                    },
                    { 
                      id: 'balance', 
                      name: 'Balance Sheet', 
                      icon: FileCheck, 
                      description: 'Assets, liabilities, and equity snapshot',
                      color: '#6366F1'
                    },
                    { 
                      id: 'summary', 
                      name: 'Transaction Summary', 
                      icon: FileSpreadsheet, 
                      description: 'Complete transaction listing',
                      color: '#0EA5E9'
                    }
                  ].map((report) => {
                    const Icon = report.icon;
                    return (
                      <motion.div
                        key={report.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                        whileHover={{ 
                          scale: 1.02,
                          transition: { duration: 0.2 }
                        }}
                        className="relative backdrop-blur-xl rounded-xl p-6 border shadow-lg hover:shadow-xl transition-all duration-300"
                            style={{ 
                          backgroundColor: '#FFFFFF',
                          borderColor: '#F3F4F6',
                          boxShadow: '0 2px 16px rgba(0, 0, 0, 0.04), 0 1px 4px rgba(0, 0, 0, 0.02)'
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div 
                              className="p-3 rounded-xl"
                              style={{ backgroundColor: `${report.color}15` }}
                            >
                              <Icon className="w-6 h-6" style={{ color: report.color }} />
                                </div>
                    <div>
                              <h3 
                                className="font-light text-sm"
                        style={{ 
                                  color: '#1A1A1A',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                                {report.name}
                              </h3>
                              <p 
                                className="text-xs mt-1 font-light"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                                {report.description}
                              </p>
                      </div>
                      </div>
                  <motion.button 
                            whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}
                    whileTap={{ scale: 0.98 }}
                            className="px-6 py-3 text-green-800 dark:text-green-800 rounded-xl text-xs font-light transition-all duration-200 flex items-center gap-2"
                    style={{ 
                              background: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                              fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)'
                            }}
                  onClick={() => {
                    if (report.id === 'pnl') {
                      router.push('/export-dashboard/pnl');
                    } else {
                      showBanner('Report Download', `${report.name} download started`, 'success');
                    }
                  }}
                          >
                            <Download className="w-4 h-4" />
                            Download
                  </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* Bottom Section - Save & Download */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="backdrop-blur-xl rounded-2xl p-8 border shadow-lg"
              style={{ 
                backgroundColor: '#FFFFFF',
                borderColor: '#F3F4F6',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.02)'
              }}
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl" style={{ backgroundColor: '#F0F9FF' }}>
                    <FileText className="w-6 h-6" style={{ color: '#0EA5E9' }} />
                  </div>
                  <h2 
                    className="text-xl font-light"
                    style={{ 
                      color: 'rgb(26, 26, 26)',
                      fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                  >
                    Save & Download
                  </h2>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4">
                    <motion.button
                  onClick={() => {
                    showBanner('Saved', 'Transactions saved to ledger', 'success');
                  }}
                  whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-6 py-4 rounded-xl text-sm font-light transition-all duration-200 flex items-center justify-center gap-2"
                        style={{
                    background: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                    color: '#166534',
                    fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)'
                  }}
                >
                  <Save className="w-4 h-4" />
                  Save to Ledger
                    </motion.button>
                  
                  <motion.button
                  onClick={() => {
                    showBanner('Download Started', 'Report download initiated', 'success');
                  }}
                    whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}
                    whileTap={{ scale: 0.98 }}
                  className="flex-1 px-6 py-4 rounded-xl text-sm font-light transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                    background: 'linear-gradient(135deg, #5EEAD4, #2DD4BF)',
                    color: '#166534',
                    fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)'
                    }}
                  >
                  <Download className="w-4 h-4" />
                  Download Report
                  </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </>
  );
}