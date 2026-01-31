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
  Send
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
      id: 'ufile', 
      name: 'UFile', 
      icon: Upload, 
      color: 'ufile',
      logo: 'https://pbs.twimg.com/profile_images/684125638819721216/7jnAUPJi_400x400.jpg'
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
          className="w-full px-3 py-2 text-sm text-left border rounded-xl flex items-center justify-between focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          style={{
            borderColor: '#E5E7EB',
            backgroundColor: '#FFFFFF',
            color: 'rgb(26, 26, 26)',
            fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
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
                      className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                        className="w-full px-3 py-2 text-left text-sm text-gray-900 dark:text-white hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border-none bg-transparent"
                      >
                        {option}
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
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
                className="text-4xl md:text-5xl font-medium mb-6 tracking-tight leading-tight py-2"
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #e879f9 50%, #ec4899 75%, #4facfe 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  filter: 'drop-shadow(0 4px 12px rgba(147, 51, 234, 0.15))',
                  minHeight: '1.2em'
                }}
              >
                {typedText}
                {typedText.length < fullText.length && (
                  <span className="inline-block w-0.5 h-8 bg-current ml-1 animate-pulse" />
                )}
              </h1>
              <p 
                className="text-lg font-light max-w-2xl mx-auto"
                style={{
                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
                        button: 'linear-gradient(135deg, #C084FC, #A855F7)',
                        buttonHover: 'linear-gradient(135deg, #A855F7, #9333EA)'
                      },
                      turbotax: { 
                        bg: '#F8FAFC', 
                        icon: '#d62f28', 
                        button: 'linear-gradient(135deg, #C084FC, #A855F7)',
                        buttonHover: 'linear-gradient(135deg, #A855F7, #9333EA)'
                      },
                      xero: { 
                        bg: '#F8FAFC', 
                        icon: '#1ab4d7', 
                        button: 'linear-gradient(135deg, #C084FC, #A855F7)',
                        buttonHover: 'linear-gradient(135deg, #A855F7, #9333EA)'
                      },
                      ufile: { 
                        bg: '#F8FAFC', 
                        icon: '#ed4135', 
                        button: 'linear-gradient(135deg, #C084FC, #A855F7)',
                        buttonHover: 'linear-gradient(135deg, #A855F7, #9333EA)'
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
                                className="font-medium text-sm"
                                style={{ 
                                  color: '#1A1A1A',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                {software.name}
                              </h3>
                              <p 
                                className="text-xs mt-1"
                                style={{ 
                                  color: '#64748B',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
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
                                  className="text-xs font-medium"
                                  style={{ 
                                    color: '#64748B',
                                    fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                  }}
                                >
                                  {Math.round(progress)}% Complete
                                </div>
                              </div>
                            ) : (
                              <motion.button 
                                whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full py-3 px-4 text-white rounded-xl text-xs font-medium transition-all duration-200"
                                style={{
                                  background: colors.button,
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
                        className="text-lg font-bold"
                        style={{ 
                          color: '#10B981',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        479
                      </div>
                      <div 
                        className="text-xs"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Ready to Export
                      </div>
                    </div>
                    <div>
                      <div 
                        className="text-lg font-bold"
                        style={{ 
                          color: '#0EA5E9',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        $12,847
                      </div>
                      <div 
                        className="text-xs"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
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
                        className="text-xs"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Last Export
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Section - Approved Transactions */}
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
                    <div className="p-3 rounded-xl" style={{ backgroundColor: '#F0FDF4' }}>
                      <CheckCircle className="w-6 h-6" style={{ color: '#10B981' }} />
                    </div>
                    <h2 
                      className="text-xl font-light"
                      style={{ 
                        color: '#1A1A1A',
                        fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                    >
                      Approved Transactions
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

                {/* Approved Transactions Table */}
                <div 
                  className="overflow-hidden rounded-xl backdrop-blur-sm border"
                  style={{
                    backgroundColor: '#FAFBFC',
                    borderColor: '#E5E7EB'
                  }}
                >
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                        <tr>
                          <th 
                            className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                            style={{ 
                              color: '#64748B',
                              fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                            }}
                          >
                            Date
                          </th>
                          <th 
                            className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                            style={{ 
                              color: '#64748B',
                              fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                            }}
                          >
                            Description
                          </th>
                          <th 
                            className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider"
                            style={{ 
                              color: '#64748B',
                              fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                            }}
                          >
                            Amount
                          </th>
                          <th 
                            className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                            style={{ 
                              color: '#64748B',
                              fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                            }}
                          >
                            Charter
                          </th>
                          <th 
                            className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider"
                            style={{ 
                              color: '#64748B',
                              fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                            }}
                          >
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody style={{ borderTop: '1px solid #E5E7EB' }}>
                        <AnimatePresence mode="popLayout">
                          {approvedTransactions.map((transaction) => (
                            <motion.tr
                              key={transaction.id}
                              variants={animationVariants}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              layout
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="px-4 py-3">
                                <div 
                                  className="text-sm"
                                  style={{ 
                                    color: '#64748B',
                                    fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                  }}
                                >
                                  {new Date(transaction.date).toLocaleDateString('en-CA')}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-2 h-2 rounded-full flex-shrink-0"
                                    style={{ backgroundColor: '#10B981' }}
                                  ></div>
                                  <span 
                                    className="text-sm font-medium line-clamp-2"
                                    style={{ 
                                      color: 'rgb(26, 26, 26)',
                                      fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                    }}
                                  >
                                    {transaction.description}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div 
                                  className="text-sm font-semibold"
                                  style={{ 
                                    color: 'rgb(26, 26, 26)',
                                    fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                  }}
                                >
                                  {formatCurrency(transaction.amount)}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span 
                                  className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium"
                                  style={{
                                    backgroundColor: (() => {
                                      const charter = transaction.charter.toLowerCase();
                                      if (charter.includes('office') || charter.includes('expense')) return '#EEF2FF';
                                      if (charter.includes('software') || charter.includes('technology')) return '#F0F9FF';
                                      if (charter.includes('travel') || charter.includes('transportation')) return '#FEF3C7';
                                      if (charter.includes('meal') || charter.includes('entertainment')) return '#F0FDF4';
                                      if (charter.includes('marketing') || charter.includes('advertising')) return '#FAF5FF';
                                      return '#F8FAFC';
                                    })(),
                                    color: (() => {
                                      const charter = transaction.charter.toLowerCase();
                                      if (charter.includes('office') || charter.includes('expense')) return '#3730A3';
                                      if (charter.includes('software') || charter.includes('technology')) return '#0369A1';
                                      if (charter.includes('travel') || charter.includes('transportation')) return '#92400E';
                                      if (charter.includes('meal') || charter.includes('entertainment')) return '#047857';
                                      if (charter.includes('marketing') || charter.includes('advertising')) return '#7C3AED';
                                      return '#475569';
                                    })(),
                                    fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                    border: '1px solid',
                                    borderColor: (() => {
                                      const charter = transaction.charter.toLowerCase();
                                      if (charter.includes('office') || charter.includes('expense')) return '#C7D2FE';
                                      if (charter.includes('software') || charter.includes('technology')) return '#BAE6FD';
                                      if (charter.includes('travel') || charter.includes('transportation')) return '#FDE68A';
                                      if (charter.includes('meal') || charter.includes('entertainment')) return '#BBF7D0';
                                      if (charter.includes('marketing') || charter.includes('advertising')) return '#DDD6FE';
                                      return '#E2E8F0';
                                    })()
                                  }}
                                >
                                  {transaction.charter}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <motion.button
                                  onClick={() => handleUnapprove(transaction)}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  className="p-2 rounded-xl transition-all duration-200"
                                  style={{
                                    color: '#EF4444',
                                    backgroundColor: '#FEF2F2'
                                  }}
                                  title="Unapprove Transaction"
                                >
                                  <X className="w-4 h-4" />
                                </motion.button>
                              </td>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Empty state */}
                  {approvedTransactions.length === 0 && (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#9CA3AF' }} />
                      <p 
                        className="text-sm"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        No approved transactions
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="mt-6 pt-6 border-t" style={{ borderColor: '#E5E7EB' }}>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div 
                        className="text-lg font-bold"
                        style={{ 
                          color: '#10B981',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        {approvedTransactions.length}
                      </div>
                      <div 
                        className="text-xs"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Approved
                      </div>
                    </div>
                    <div>
                      <div 
                        className="text-lg font-bold"
                        style={{ 
                          color: '#0EA5E9',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        <motion.span
                          key={getTotalAmount(approvedTransactions)}
                          initial={{ scale: 1.1 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.3 }}
                        >
                          {formatCurrency(getTotalAmount(approvedTransactions))}
                        </motion.span>
                      </div>
                      <div 
                        className="text-xs"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Total Value
                      </div>
                    </div>
                    <div>
                      <div 
                        className="text-lg font-bold"
                        style={{ 
                          color: '#EA580C',
                          fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        {unapprovedTransactions.length}
                      </div>
                      <div 
                        className="text-xs"
                        style={{ 
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        Pending Review
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3 px-4 border rounded-xl transition-all duration-200 text-sm font-medium"
                    style={{ 
                      borderColor: '#E5E7EB',
                      color: 'rgb(26, 26, 26)',
                      backgroundColor: '#F8FAFC',
                      fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                  >
                    View All Approved Transactions
                  </motion.button>
                </div>
              </motion.div>
            </div>

            {/* Bottom Section - Client Query Table */}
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
                    <Users className="w-6 h-6" style={{ color: '#0EA5E9' }} />
                  </div>
                  <h2 
                    className="text-xl font-light"
                    style={{ 
                      color: 'rgb(26, 26, 26)',
                      fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                  >
                    Client Query Table
                  </h2>
                  {unapprovedTransactions.length > 0 && (
                    <span 
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: '#FEF3C7',
                        color: '#92400E',
                        fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                    >
                      {unapprovedTransactions.length} Pending Review
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: '#64748B' }} />
                    <input
                      type="text"
                      placeholder="Search queries..."
                      className="pl-10 pr-4 py-2 border rounded-xl bg-transparent text-sm"
                      style={{ 
                        borderColor: '#E5E7EB',
                        color: 'rgb(26, 26, 26)',
                        fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        backgroundColor: '#FAFBFC'
                      }}
                    />
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 rounded-xl border transition-all duration-200"
                    style={{ 
                      borderColor: '#E5E7EB',
                      backgroundColor: '#F8FAFC'
                    }}
                  >
                    <Filter className="w-4 h-4" style={{ color: '#64748B' }} />
                  </motion.button>
                </div>
              </div>

              {/* Client Query Table */}
              <div 
                className="overflow-hidden rounded-xl backdrop-blur-sm border"
                style={{
                  backgroundColor: '#FAFBFC',
                  borderColor: '#E5E7EB'
                }}
              >
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                      <tr>
                        <th 
                          className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                          style={{ 
                            color: '#64748B',
                            fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                          }}
                        >
                          Date
                        </th>
                        <th 
                          className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                          style={{ 
                            color: '#64748B',
                            fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                          }}
                        >
                          Transaction
                        </th>
                        <th 
                          className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider"
                          style={{ 
                            color: '#64748B',
                            fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                          }}
                        >
                          Amount
                        </th>
                        <th 
                          className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                          style={{ 
                            color: '#64748B',
                            fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                          }}
                        >
                          Charter
                        </th>
                        <th 
                          className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                          style={{ 
                            color: '#64748B',
                            fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                          }}
                        >
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody style={{ borderTop: '1px solid #E5E7EB' }}>
                      {/* Unapproved Transactions Rows */}
                      <AnimatePresence>
                        {unapprovedTransactions.map((transaction) => (
                          <motion.tr
                            key={`unapproved-${transaction.id}`}
                            initial={{ opacity: 0, y: -20, backgroundColor: 'rgba(255, 165, 0, 0.1)' }}
                            animate={{ opacity: 1, y: 0, backgroundColor: 'transparent' }}
                            exit={{ 
                              opacity: 0, 
                              y: -20,
                              transition: { duration: 0.3 }
                            }}
                            className="bg-orange-50/30 dark:bg-orange-900/10 hover:bg-orange-100/50 dark:hover:bg-orange-800/20 transition-colors"
                          >
                            <td className="px-4 py-3">
                              <div 
                                className="text-xs"
                                style={{ 
                                  color: '#64748B',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                {transaction.date}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div 
                                className="text-sm font-medium"
                                style={{ 
                                  color: 'rgb(26, 26, 26)',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                {transaction.description.split(' - ')[0]}
                              </div>
                              <div 
                                className="text-xs"
                                style={{ 
                                  color: '#64748B',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                {transaction.payee}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div 
                                className="text-sm font-semibold"
                                style={{ 
                                  color: transaction.amount >= 0 ? '#10B981' : '#EF4444',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                              >
                                {formatCurrency(transaction.amount)}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <SearchableDropdown
                                value={transaction.charter}
                                onChange={(value) => handleUncategorizedUpdate(transaction.id, 'charter', value)}
                                options={charterOptions}
                                placeholder="Search here"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <textarea
                                value=""
                                onChange={(e) => {/* Add handler if needed */}}
                                placeholder="Add notes..."
                                className="w-full px-3 py-2 text-sm border rounded-xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                style={{
                                  borderColor: '#E5E7EB',
                                  backgroundColor: '#FFFFFF',
                                  color: 'rgb(26, 26, 26)',
                                  fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                                }}
                                rows={2}
                              />
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                      
                      {/* Uncategorized Transactions Rows */}
                      {uncategorizedTransactions.map((transaction, index) => (
                        <tr 
                          key={transaction.id}
                          className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div 
                              className="text-xs"
                              style={{ 
                                color: '#64748B',
                                fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                              }}
                            >
                              {transaction.date}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div 
                              className="text-sm font-medium"
                              style={{ 
                                color: 'rgb(26, 26, 26)',
                                fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                              }}
                            >
                              {transaction.description}
                            </div>
                            <div 
                              className="text-xs"
                              style={{ 
                                color: '#64748B',
                                fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                              }}
                            >
                              {transaction.payee}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div 
                              className="text-sm font-semibold"
                              style={{ 
                                color: transaction.amount >= 0 ? '#10B981' : '#EF4444',
                                fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                              }}
                            >
                              {formatCurrency(transaction.amount)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <SearchableDropdown
                              value={transaction.charter}
                              onChange={(value) => handleUncategorizedUpdate(transaction.id, 'charter', value)}
                              options={charterOptions}
                              placeholder="Search here"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <textarea
                              value={transaction.notes}
                              onChange={(e) => handleUncategorizedUpdate(transaction.id, 'notes', e.target.value)}
                              placeholder="Add notes..."
                              className="w-full px-3 py-2 text-sm border rounded-xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              style={{
                                borderColor: '#E5E7EB',
                                backgroundColor: '#FFFFFF',
                                color: 'rgb(26, 26, 26)',
                                fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                              }}
                              rows={2}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Empty state */}
                {uncategorizedTransactions.length === 0 && unapprovedTransactions.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 mx-auto mb-4" style={{ color: '#9CA3AF' }} />
                    <p 
                      className="text-sm"
                      style={{ 
                        color: '#64748B',
                        fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                      }}
                    >
                      No uncategorized transactions to review
                    </p>
                  </div>
                )}
              </div>

              {/* Send Query Button */}
              <div className="mt-6 pt-6 border-t" style={{ borderColor: '#E5E7EB' }}>
                <div className="flex items-center justify-between">
                  <div 
                    className="text-sm"
                    style={{ 
                      color: '#64748B',
                      fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                  >
                    91 transactions ready for query
                  </div>
                  
                  {/* Demo Page Switcher */}
                  <div className="flex items-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-2 rounded-lg transition-all duration-200"
                      style={{ 
                        color: '#9CA3AF',
                        backgroundColor: '#F8FAFC'
                      }}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </motion.button>
                    
                    <div className="flex items-center gap-1">
                      <span 
                        className="px-2 py-1 rounded-md text-xs font-medium"
                        style={{
                          backgroundColor: '#EEF2FF',
                          color: '#3730A3',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        1
                      </span>
                      <span 
                        className="px-2 py-1 rounded-md text-xs font-medium"
                        style={{
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        2
                      </span>
                      <span 
                        className="px-2 py-1 rounded-md text-xs font-medium"
                        style={{
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        3
                      </span>
                      <span 
                        className="text-xs"
                        style={{
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        ...
                      </span>
                      <span 
                        className="px-2 py-1 rounded-md text-xs font-medium"
                        style={{
                          color: '#64748B',
                          fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        }}
                      >
                        23
                      </span>
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-2 rounded-lg transition-all duration-200"
                      style={{ 
                        color: '#64748B',
                        backgroundColor: '#F8FAFC'
                      }}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.button>
                  </div>
                  
                  <motion.button
                    onClick={handleSendQuery}
                    whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3 rounded-xl font-medium transition-all duration-200"
                    style={{
                      background: 'linear-gradient(135deg, #7C3AED, #8B5CF6)',
                      color: '#FFFFFF',
                      fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)'
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Send Query to Client
                    </div>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </>
  );
}