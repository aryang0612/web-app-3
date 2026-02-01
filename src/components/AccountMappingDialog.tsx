'use client';

import React, { useState, useEffect, Fragment, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Dialog } from '@headlessui/react';
import { 
  X, 
  Plus, 
  Building, 
  CreditCard, 
  PiggyBank, 
  TrendingUp, 
  ChevronDown,
  Check,
  Search,
  FileText,
  Zap,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { InternalAccount, createTransferMatchingEngine } from '../lib/transferMatchingEngine';
import { useAuth } from '../context/AuthContext';
import { AppIcons, IconSizes } from '../lib/iconSystem';
import { getSupabaseClient } from '../lib/supabase';

// ============================================================================
// CUSTOM STYLES
// ============================================================================

// Add global styles for custom scrollbars and smooth interactions
const scrollbarStyles = `
  /* Custom scrollbar styles */
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(100, 116, 139, 0.3);
    border-radius: 3px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(100, 116, 139, 0.5);
  }
  
  /* Dark mode styles */
  .dark .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(148, 163, 184, 0.3);
  }
  
  .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(148, 163, 184, 0.5);
  }
  
  /* Hide scrollbar but keep functionality */
  .hide-scrollbar {
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;     /* Firefox */
  }
  
  .hide-scrollbar::-webkit-scrollbar {
    display: none;             /* Chrome, Safari, Opera */
  }
  
  /* Fade mask for scrollable containers */
  .fade-mask-bottom::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 30px;
    background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.9));
    pointer-events: none;
  }
  
  .fade-mask-top::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 20px;
    background: linear-gradient(to top, transparent, rgba(255, 255, 255, 0.9));
    pointer-events: none;
    z-index: 10;
  }
  
  /* Dark mode fade masks */
  .dark .fade-mask-bottom::after {
    background: linear-gradient(to bottom, transparent, rgba(17, 24, 39, 0.9));
  }
  
  .dark .fade-mask-top::before {
    background: linear-gradient(to top, transparent, rgba(17, 24, 39, 0.9));
  }
  
  /* Animations */
  .animate-fade-in {
    animation: fadeIn 0.15s ease-in-out;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

// Add styles to document head
if (typeof document !== "undefined") {
  const styleElement = document.createElement("style");
  styleElement.textContent = scrollbarStyles;
  document.head.appendChild(styleElement);
}

// ============================================================================
// INTERFACES
// ============================================================================

interface FileAccountMapping {
  fileName: string;
  fileSize: number;
  bankFormat: string;
  accountId: string | null;
  accountName: string;
  transactionCount?: number;
  dateRange?: {
    start: string;
    end: string;
  };
}

interface AccountMappingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  files: FileAccountMapping[];
  onMappingComplete: (mappings: FileAccountMapping[]) => void;
  onAccountsUpdated?: () => void;
}

// Custom Search Dropdown Component with Portal and Enhanced UX
interface SearchableDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; account: InternalAccount }[];
  placeholder: string;
  className?: string;
}

function SearchableDropdown({ value, onChange, options, placeholder, className, disabled = false }: SearchableDropdownProps & { disabled?: boolean }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionsContainerRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  // Setup portal container on mount
  useEffect(() => {
    if (typeof document !== 'undefined') {
      let container = document.getElementById('dropdown-portal-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'dropdown-portal-container';
        container.style.position = 'fixed';
        container.style.zIndex = '999';
        container.style.top = '0';
        container.style.left = '0';
        container.style.width = '100%';
        container.style.height = '100%';
        container.style.pointerEvents = 'none'; // Let clicks pass through
        document.body.appendChild(container);
      }
      setPortalContainer(container);
    }
  }, []);

  const filteredOptions = query === ''
    ? options
    : options.filter((option) =>
        option.label.toLowerCase().includes(query.toLowerCase())
      );

  const selectedOption = options.find(option => option.value === value);

  // Auto-scroll button into view when dropdown opens
  const handleOpen = () => {
    setIsOpen(true);
    setFocusedIndex(-1);
    
    // Auto-scroll the button into view if it's near the bottom
    setTimeout(() => {
      if (buttonRef.current) {
        // Find the closest parent modal or scroll container
        modalRef.current = buttonRef.current.closest('.modal-container');
        
        buttonRef.current.scrollIntoView({ 
          block: 'nearest', 
          behavior: 'smooth' 
        });
        
        // If dropdown is at the bottom of the modal, scroll to ensure visibility
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const bottomSpace = viewportHeight - buttonRect.bottom;
        
        // If there's limited space at the bottom, scroll to make more room
        if (bottomSpace < 300 && modalRef.current) {
          modalRef.current.scrollBy({
            top: 150,
            behavior: 'smooth'
          });
        }
      }
      
      // Focus search input
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, 100);
  };

  const handleClose = () => {
    setIsOpen(false);
    setQuery('');
    setFocusedIndex(-1);
  };

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    handleClose();
  };

  // Enhanced keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!isOpen) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        handleOpen();
      }
      return;
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        handleClose();
        buttonRef.current?.focus();
        break;
      case 'ArrowDown':
        event.preventDefault();
        setFocusedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        // Auto-scroll the focused item into view
        if (optionsContainerRef.current) {
          const focusedElement = optionsContainerRef.current.querySelector(`[data-index="${focusedIndex + 1}"]`);
          if (focusedElement) {
            focusedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        setFocusedIndex(prev => 
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        // Auto-scroll the focused item into view
        if (optionsContainerRef.current) {
          const focusedElement = optionsContainerRef.current.querySelector(`[data-index="${focusedIndex - 1 < 0 ? filteredOptions.length - 1 : focusedIndex - 1}"]`);
          if (focusedElement) {
            focusedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }
        break;
      case 'Enter':
        event.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
          handleSelect(filteredOptions[focusedIndex].value);
        } else if (filteredOptions.length > 0) {
          handleSelect(filteredOptions[0].value);
        }
        break;
      case 'Tab':
        handleClose();
        break;
    }
  };

  // Calculate dropdown position
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      
      // Determine if dropdown should open upward or downward
      const openUpward = spaceBelow < 300 && spaceAbove > spaceBelow;
      
      // Mobile-specific adjustments
      const isMobile = window.innerWidth < 768;
      const maxHeight = isMobile ? 300 : 320; // Increased for mobile
      
      setDropdownStyle({
        position: 'fixed' as const,
        left: buttonRect.left,
        top: openUpward ? buttonRect.top - maxHeight - 8 : buttonRect.bottom + 8,
        width: buttonRect.width,
        maxHeight: Math.min(maxHeight, openUpward ? spaceAbove - 16 : spaceBelow - 16),
        zIndex: 50, // Set to 50 to work with other UI elements
        overflow: 'visible' // Ensure content isn't clipped
      });
    }
  }, [isOpen]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (isOpen && buttonRef.current) {
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const spaceBelow = viewportHeight - buttonRect.bottom;
        const spaceAbove = buttonRect.top;
        
        const openUpward = spaceBelow < 300 && spaceAbove > spaceBelow;
        const isMobile = window.innerWidth < 768;
        const maxHeight = isMobile ? 300 : 320;
        
        setDropdownStyle({
          position: 'fixed' as const,
          left: buttonRect.left,
          top: openUpward ? buttonRect.top - maxHeight - 8 : buttonRect.bottom + 8,
          width: buttonRect.width,
          maxHeight: Math.min(maxHeight, openUpward ? spaceAbove - 16 : spaceBelow - 16),
          zIndex: 50,
          overflow: 'visible'
        });
      }
    };

    if (isOpen) {
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node) &&
          optionsContainerRef.current && !optionsContainerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className={`relative ${className || ''}`}>
      <button
        type="button"
        ref={buttonRef}
        className={`flex items-center justify-between w-full px-3 py-2 rounded-xl border border-slate-400 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-150 min-h-[44px] max-h-[44px] h-[44px] select-none ${
          disabled ? 'cursor-not-allowed bg-gray-900/40 dark:bg-gray-700/40 text-slate-400 dark:text-gray-500 opacity-70' : 'cursor-pointer text-slate-900 dark:text-gray-200 hover:border-purple-500'
        }`}
        onClick={() => !disabled && (isOpen ? handleClose() : handleOpen())}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        disabled={disabled}
        style={{ minWidth: 220, maxWidth: 280 }}
      >
        <span className="block truncate flex-1 text-left">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`ml-2 h-5 w-5 flex-shrink-0 text-slate-400 dark:text-gray-500 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {isOpen && portalContainer && createPortal(
        <div 
          className="dropdown-options-container overflow-visible"
          style={{ ...dropdownStyle, pointerEvents: 'auto' }} // Enable pointer events for the dropdown
          onMouseDown={(e) => e.preventDefault()} // Prevent blur on button
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-slate-200 dark:border-gray-700 shadow-lg overflow-visible z-50 animate-fade-in" style={{ minWidth: 340, maxWidth: 500 }}>
            <div className="p-2 sticky top-0 bg-white dark:bg-gray-800 border-b border-slate-100 dark:border-gray-700 z-10">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  ref={searchInputRef}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  placeholder="Search accounts..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
            </div>

            <div
              ref={optionsContainerRef}
              className="py-1 max-h-[420px] overflow-y-auto custom-scrollbar"
              role="listbox"
            >
              {filteredOptions.length === 0 ? (
                <div className="px-4 py-2 text-sm text-slate-500 dark:text-gray-400">
                  No accounts found
                </div>
              ) : (
                filteredOptions.map((option, index) => (
                  <button
                    key={option.value}
                    data-index={index}
                    className={`flex items-center w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-gray-700 ${
                      focusedIndex === index ? 'bg-slate-50 dark:bg-gray-700' : ''
                    } ${
                      option.value === value ? 'text-purple-600 dark:text-purple-400 font-medium' : 'text-slate-800 dark:text-gray-200'
                    }`}
                    onClick={() => handleSelect(option.value)}
                    role="option"
                    aria-selected={option.value === value}
                  >
                    <span className="flex items-center space-x-2 flex-1">
                      {/* Removed icon: <span className={`w-6 h-6 flex items-center justify-center rounded-md ${getAccountTypeColor(option.account.accountType || 'other')}`}>{getAccountIcon(option.account.accountType || 'other')}</span> */}
                      <span className="truncate">{option.label}</span>
                    </span>
                    {option.value === value && (
                      <Check className="h-4 w-4 text-purple-600 dark:text-purple-400 ml-2" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>,
        portalContainer
      )}
    </div>
  );
}

// Progress Ring Component
function ProgressRing({ progress, size = 40 }: { progress: number; size?: number }) {
  const radius = (size - 4) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="text-slate-200 dark:text-gray-700"
          strokeWidth="3"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="text-purple-500 transition-all duration-300 ease-in-out"
          strokeWidth="3"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold text-slate-700 dark:text-gray-300">
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT
// ============================================================================

export { SearchableDropdown };
export default function AccountMappingDialog({
  isOpen,
  onClose,
  files,
  onMappingComplete,
  onAccountsUpdated
}: AccountMappingDialogProps) {
  const [fileMappings, setFileMappings] = useState<FileAccountMapping[]>(files);
  const [internalAccounts, setInternalAccounts] = useState<InternalAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showNewAccountForm, setShowNewAccountForm] = useState(false);
  const [autoMappingSuggestions, setAutoMappingSuggestions] = useState<Record<string, string>>({});
  const [newAccount, setNewAccount] = useState({
    accountName: '',
    accountType: 'checking' as 'checking' | 'savings' | 'credit_card' | 'investment' | 'other',
    bankName: '',
    accountNumberLast4: '',
    chartAccountCode: '101'
  });
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [setupProgress, setSetupProgress] = useState<string | null>(null);
  const { user } = useAuth();
  
  // Calculate mapping progress
  const mappingProgress = (fileMappings.filter(f => f.accountId).length / fileMappings.length) * 100;

  // Load accounts when dialog opens or user changes
  useEffect(() => {
    if (isOpen && user?.id) {
      (async () => {
        try {
          setIsLoading(true);
          setError(null);
          
          // First, check if database is set up properly
          await checkAndSetupDatabase();
          
          // Then load accounts
          await loadInternalAccounts();
        } catch (error) {
          console.error('Error initializing accounts:', error);
          setError('Failed to load accounts');
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [isOpen, user?.id]);

  // Generate auto-mapping suggestions once accounts are loaded
  useEffect(() => {
    if (internalAccounts.length > 0) {
      generateAutoMappingSuggestions();
    }
  }, [internalAccounts]);

  // Clear success message after a delay
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // ============================================================================
  // DATABASE SETUP
  // ============================================================================

  const checkAndSetupDatabase = async () => {
    if (!user?.id) return;

    try {
      // First, check if internal_accounts table exists
      const response = await fetch(`/api/db-check?userId=${encodeURIComponent(user.id)}`);
      const data = await response.json();
      
      console.log('Database check result:', data);
      
      // If internal_accounts table doesn't exist or user has no accounts, set up the database
      if (
        data.database?.tables?.internal_accounts === false ||
        (data.database?.userAccountsCount === 0 && data.auth?.authenticated)
      ) {
        console.log('Setting up database - internal_accounts table needed');
        setSetupNeeded(true);
        setSetupProgress('Setting up database...');
        
        // Call setup API to create tables and default account
        const setupResponse = await fetch('/api/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id })
        });
        
        const setupResult = await setupResponse.json();
        console.log('Setup result:', setupResult);
        
        if (setupResult.success) {
          setSetupProgress('Database setup complete!');
          setTimeout(() => setSetupProgress(null), 2000);
        } else {
          console.error('Database setup failed:', setupResult.error);
          setSetupProgress(null);
          setError('Database setup failed');
        }
      } else {
        console.log('Database tables already exist');
        setSetupNeeded(false);
      }
    } catch (error) {
      console.error('Error checking/setting up database:', error);
      setError('Database connection failed');
    }
  };

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  const loadInternalAccounts = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      
      // Use the same 4 accounts as the dashboard
      const defaultAccounts: InternalAccount[] = [
        {
          id: 'acc-rbc-001',
          userId: user.id,
          accountName: 'Business Chequing',
          accountType: 'checking',
          bankName: 'RBC',
          accountNumberLast4: '1234',
          chartAccountCode: '101',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          displayName: 'Business Chequing - RBC (****1234)',
          name: 'Business Chequing'
        },
        {
          id: 'acc-td-001',
          userId: user.id,
          accountName: 'Business Savings',
          accountType: 'savings',
          bankName: 'TD Canada Trust',
          accountNumberLast4: '5678',
          chartAccountCode: '102',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          displayName: 'Business Savings - TD Canada Trust (****5678)',
          name: 'Business Savings'
        },
        {
          id: 'acc-cc-001',
          userId: user.id,
          accountName: 'Business Credit Card',
          accountType: 'credit_card',
          bankName: 'RBC',
          accountNumberLast4: '9012',
          chartAccountCode: '201',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          displayName: 'Business Credit Card - RBC (****9012)',
          name: 'Business Credit Card'
        },
        {
          id: 'acc-cc-002',
          userId: user.id,
          accountName: 'Business Credit Card',
          accountType: 'credit_card',
          bankName: 'TD Canada Trust',
          accountNumberLast4: '3456',
          chartAccountCode: '201',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          displayName: 'Business Credit Card - TD Canada Trust (****3456)',
          name: 'Business Credit Card'
        }
      ];
      
      setInternalAccounts(defaultAccounts);
    } catch (error) {
      console.error('Error loading internal accounts:', error);
      setError('Failed to load accounts. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate auto-mapping suggestions based on filename patterns
  const generateAutoMappingSuggestions = () => {
    if (internalAccounts.length === 0 || fileMappings.length === 0) return;

    const suggestions: Record<string, string> = {};
    
    fileMappings.forEach(file => {
      // Safety check for fileName
      if (!file.fileName) return;
      const fileName = file.fileName.toLowerCase();
      
      // Smart matching patterns
      for (const account of internalAccounts) {
        // Safety checks for account properties
        if (!account.accountName) continue;
        const accountName = account.accountName.toLowerCase();
        const bankName = account.bankName?.toLowerCase() || '';
        
        // Ensure accountName is not empty before splitting
        const accountFirstWord = accountName.trim() ? accountName.split(' ')[0] : '';
        const bankFirstWord = bankName.trim() ? bankName.split(' ')[0] : '';
        
        // Direct name matches
        if ((accountFirstWord && fileName.includes(accountFirstWord)) || 
            (bankFirstWord && fileName.includes(bankFirstWord))) {
          suggestions[file.fileName] = account.id;
          break;
        }
        
        // Bank pattern matches
        const bankPatterns = {
          'rbc': ['rbc', 'royal bank'],
          'td': ['td', 'dominion'],
          'bmo': ['bmo', 'montreal'],
          'scotia': ['scotia', 'scotiabank'],
          'cibc': ['cibc'],
        };
        
        for (const [pattern, variants] of Object.entries(bankPatterns)) {
          if (variants.some(variant => fileName.includes(variant)) && 
              accountName.includes(pattern)) {
            suggestions[file.fileName] = account.id;
            break;
          }
        }
      }
    });

    setAutoMappingSuggestions(suggestions);
  };

  // Apply auto-mapping suggestions
  const applyAutoMapping = () => {
    setFileMappings(prev => 
      prev.map(file => {
        if (autoMappingSuggestions[file.fileName] && !file.accountId) {
          const account = internalAccounts.find(a => a.id === autoMappingSuggestions[file.fileName]);
          if (account) {
            return { ...file, accountId: account.id, accountName: account.accountName };
          }
        }
        return file;
      })
    );
    setSuccessMessage('Auto-mapping suggestions applied!');
  };

  // ============================================================================
  // ACCOUNT MANAGEMENT
  // ============================================================================

  const handleCreateAccount = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      setError(null);

      // Validate required fields
      if (!newAccount.accountName.trim()) {
        setError('Account name is required');
        return;
      }

      const engine = createTransferMatchingEngine(user.id);
      await engine.initialize();

      const createdAccount = await engine.createInternalAccount({
        accountName: newAccount.accountName,
        accountType: newAccount.accountType,
        bankName: newAccount.bankName || undefined,
        accountNumberLast4: newAccount.accountNumberLast4 || undefined,
        chartAccountCode: newAccount.chartAccountCode,
        isActive: true
      });

      if (createdAccount) {
        setInternalAccounts(prev => [...prev, createdAccount]);
        setShowNewAccountForm(false);
        setNewAccount({
          accountName: '',
          accountType: 'checking',
          bankName: '',
          accountNumberLast4: '',
          chartAccountCode: '101'
        });
        setSuccessMessage(`Account "${newAccount.accountName}" created successfully!`);
        onAccountsUpdated?.();
      } else {
        setError('Failed to create account');
      }
    } catch (error) {
      console.error('Error creating account:', error);
      setError('Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const createQuickAccount = async (accountName: string, accountType: 'checking' | 'savings' | 'credit_card' | 'investment' | 'other', bankName: string) => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      setError(null);

      const engine = createTransferMatchingEngine(user.id);
      await engine.initialize();

      const createdAccount = await engine.createInternalAccount({
        accountName,
        accountType,
        bankName,
        chartAccountCode: accountType === 'checking' ? '101' : accountType === 'savings' ? '102' : '101',
        isActive: true
      });

      if (createdAccount) {
        setInternalAccounts(prev => [...prev, createdAccount]);
        setSuccessMessage(`Quick account "${accountName}" created successfully!`);
        onAccountsUpdated?.();
      } else {
        setError(`Failed to create ${accountName} account`);
      }
    } catch (error) {
      console.error('Error creating quick account:', error);
      setError(`Failed to create ${accountName} account`);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // FILE MAPPING
  // ============================================================================

  const handleFileMapping = (fileName: string, accountId: string) => {
    const account = internalAccounts.find(a => a.id === accountId);
    if (!account) return;

    setFileMappings(prev => 
      prev.map(file => 
        file.fileName === fileName 
          ? { ...file, accountId, accountName: account.accountName }
          : file
      )
    );
  };

  const handleMappingComplete = async () => {
    // Validate that all files are mapped
    const unmappedFiles = fileMappings.filter(file => !file.accountId);
    if (unmappedFiles.length > 0) {
      setError(`Please map all files to accounts. ${unmappedFiles.length} file(s) remaining.`);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccessMessage('Processing your files...');
      
      // Determine if we need to use the local storage fallback
      let useLocalStorageFallback = false;
      let fileMappingCheckResponse: Response;
      
      try {
        fileMappingCheckResponse = await fetch('/api/db-check');
        const checkData = await fileMappingCheckResponse.json();
        useLocalStorageFallback = !checkData.database?.tables?.file_to_account_mapping;
      } catch (checkError) {
        console.warn('Unable to check database tables, using local storage fallback:', checkError);
        useLocalStorageFallback = true;
      }
      
      if (useLocalStorageFallback) {
        console.log('⚠️ Database table not available, using local storage fallback');
        
        // Store mappings in local storage as a temporary solution
        const mappings = fileMappings
          .filter(mapping => mapping.accountId !== null)
          .map(mapping => ({
            fileId: mapping.fileName,
            fileName: mapping.fileName,
            accountId: mapping.accountId,
            accountName: mapping.accountName,
            userId: user?.id || 'unknown',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }));
          
        try {
          localStorage.setItem('accrued_file_mappings', JSON.stringify(mappings));
          setSuccessMessage('Mappings saved to local storage (offline mode)');
          
          // Call the completion handler with the mapped files
          setTimeout(() => {
            onMappingComplete(fileMappings.filter(m => m.accountId !== null));
          }, 1500);
          return;
        } catch (storageError) {
          console.error('Failed to save to local storage:', storageError);
          // Continue with API attempt as fallback
        }
      }

      // Limit concurrent requests to avoid overwhelming the server
      const batchSize = 3;
      let completedCount = 0;
      let failedCount = 0;
      
      // Group mappings into batches
      const batches = [];
      for (let i = 0; i < fileMappings.length; i += batchSize) {
        batches.push(fileMappings.slice(i, i + batchSize));
      }

      // Process each batch sequentially
      for (const batch of batches) {
        const batchPromises = batch.map(async (mapping) => {
          let attempt = 1;
          const maxRetries = 2;
          let lastError: any = null;
          
          while (attempt <= maxRetries) {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
              
              const response = await fetch('/api/settings/accounts', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  fileName: mapping.fileName,
                  accountId: mapping.accountId,
                  accountName: mapping.accountName,
                  userId: user?.id
                }),
                signal: controller.signal
              });
              
              clearTimeout(timeoutId);
              
              if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
              }
              
              const result = await response.json();
              
              if (result.success) {
                completedCount++;
                console.log(`✅ Successfully mapped ${mapping.fileName} to account ${mapping.accountName}`);
                return result;
              } else {
                throw new Error(result.error || 'Unknown error from server');
              }
              
            } catch (fetchError: any) {
              lastError = fetchError;
              attempt++;
              
              // Handle specific error types
              if (fetchError instanceof DOMException && fetchError.name === 'AbortError') {
                console.warn(`Request timeout for ${mapping.fileName} (attempt ${attempt}/${maxRetries + 1})`);
              } else if (fetchError instanceof TypeError && fetchError.message === 'Failed to fetch') {
                console.warn(`Network error when mapping file ${mapping.fileName} (attempt ${attempt}/${maxRetries + 1})`, fetchError);
              } else {
                console.error(`Error mapping file ${mapping.fileName} (attempt ${attempt}/${maxRetries + 1}):`, fetchError);
              }
              
              // If we haven't exhausted retries, wait before trying again
              if (attempt <= maxRetries) {
                const delayMs = 1000 * Math.pow(2, attempt - 1); // Exponential backoff: 1s, 2s, 4s
                await new Promise(resolve => setTimeout(resolve, delayMs));
                continue;
              }
              
              // We've exhausted retries, throw the last error
              failedCount++;
              throw new Error(`Failed to map file ${mapping.fileName} after ${maxRetries + 1} attempts: ${lastError?.message || 'Unknown error'}`);
            }
          }
        });

        try {
          // Wait for each batch to complete before proceeding to the next
          await Promise.all(batchPromises);
          
          // Add a small delay between batches to avoid rate limiting - reduced from 800ms to 200ms
          if (batches.indexOf(batch) < batches.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 200));
          }
        } catch (batchError) {
          console.error('❌ Error processing batch:', batchError);
          // Don't throw here - continue with other batches
        }
      }

      // Show appropriate success or partial success message
      if (failedCount === 0) {
        console.log('✅ All file mappings saved successfully!');
        setSuccessMessage('All file mappings saved successfully!');
      } else {
        const successCount = completedCount;
        console.warn(`✓ Partially successful: ${successCount} succeeded, ${failedCount} failed`);
        setSuccessMessage(`Processed ${successCount} of ${fileMappings.length} files successfully. ${failedCount} file(s) had issues but you can continue.`);
      }

      // Wait a moment before closing the dialog to show success message
      setTimeout(() => {
        // Call the completion handler even if some files failed - the UI can handle partial success
        onMappingComplete(fileMappings.filter(m => m.accountId !== null));
      }, 1500);
    } catch (error) {
      console.error('❌ Error saving file mappings:', error);
      
      // Fallback to local storage if API fails
      try {
        console.log('⚠️ API failed, falling back to local storage...');
        
        const mappings = fileMappings
          .filter(mapping => mapping.accountId !== null)
          .map(mapping => ({
            fileId: mapping.fileName,
            fileName: mapping.fileName,
            accountId: mapping.accountId,
            accountName: mapping.accountName,
            userId: user?.id || 'unknown',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }));
          
        localStorage.setItem('accrued_file_mappings', JSON.stringify(mappings));
        
        setSuccessMessage('Mappings saved locally (offline mode)');
        
        // Call the completion handler with the mapped files
        setTimeout(() => {
          onMappingComplete(fileMappings.filter(m => m.accountId !== null));
        }, 1500);
        return;
      } catch (storageError) {
        console.error('Local storage fallback failed:', storageError);
      }
      
      // If all else fails, show helpful error message
      if (error instanceof TypeError && error.message.includes('fetch')) {
        setError('Network connection error. Please check your internet connection and try again.');
      } else if (error instanceof DOMException && error.name === 'AbortError') {
        setError('The request took too long to complete. Please try again or check your internet connection.');
      } else if (error instanceof Error && error.message.includes('Account not found')) {
        setError('Account verification failed. Please try refreshing the page and signing in again.');
      } else {
        setError(error instanceof Error ? error.message : 'Failed to save file mappings');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // UI HELPERS
  // ============================================================================

  const getAccountIcon = (accountType: string) => {
    switch (accountType) {
      case 'checking':
        return <Building className="w-4 h-4" />;
      case 'savings':
        return <PiggyBank className="w-4 h-4" />;
      case 'credit_card':
        return <CreditCard className="w-4 h-4" />;
      case 'investment':
        return <TrendingUp className="w-4 h-4" />;
      default:
        return <Building className="w-4 h-4" />;
    }
  };

  const getAccountTypeColor = (accountType: string) => {
    switch (accountType) {
      case 'checking':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
      case 'savings':
        return 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/20';
      case 'credit_card':
        return 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20';
      case 'investment':
        return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Prepare dropdown options
  const dropdownOptions = internalAccounts.map(account => ({
    value: account.id,
    label: account.displayName || `${account.accountName || 'Unnamed Account'} (${account.accountType?.replace('_', ' ') || 'Unknown'})`,
    account
  }));

  if (!isOpen) return null;

  const autoSuggestionCount = Object.keys(autoMappingSuggestions).length;

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="modal-container w-full max-w-4xl transform overflow-visible rounded-2xl bg-white dark:bg-black p-6 text-left align-middle shadow-xl transition-all relative">
          {/* Setup Progress Indicator */}
          {setupProgress && (
            <div className="absolute inset-0 bg-white/90 dark:bg-black/90 backdrop-blur-sm flex items-center justify-center z-10 rounded-2xl">
              <div className="text-center p-8">
                <div className="mb-4">
                  <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full inline-block"></div>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {setupProgress}
                </h3>
                <p className="text-slate-600 dark:text-gray-400">
                  This will only happen once when the app is first used.
                </p>
              </div>
            </div>
          )}
          
          {/* Loading Indicator */}
          {isLoading && !setupProgress && (
            <div className="absolute inset-0 bg-white/90 dark:bg-black/90 backdrop-blur-sm flex items-center justify-center z-10 rounded-2xl">
              <div className="text-center p-8">
                <div className="mb-4">
                  <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full inline-block"></div>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Loading...
                </h3>
              </div>
            </div>
          )}
          
          {/* Content with Custom Scrollbar */}
          <div className="p-6 overflow-visible">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Left Column: File Mapping */}
              <div className="space-y-6 overflow-visible">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span>Uploaded Files ({fileMappings.length})</span>
                  </h3>
                </div>

                <div className="files-list-container rounded-2xl overflow-hidden relative fade-mask-bottom">
                  <div className="space-y-4 py-1 px-3 max-h-[460px] overflow-y-auto overflow-x-hidden scroll-smooth custom-scrollbar">
                    {fileMappings.map((file, index) => (
                      <div
                        key={file.fileName}
                        className={`group relative overflow-visible rounded-2xl border transition-all duration-300 hover:shadow-xl hover:scale-[1.01] ${
                          file.accountId
                            ? 'border-emerald-200/60 dark:border-emerald-800/40 bg-gradient-to-br from-emerald-50/80 to-green-50/80 dark:from-emerald-900/20 dark:to-green-900/20 shadow-lg shadow-emerald-500/10'
                            : 'border-slate-200/60 dark:border-gray-700/40 bg-gradient-to-br from-white/80 to-slate-50/80 dark:from-gray-800/80 dark:to-black/80 shadow-lg hover:border-purple-300/60 dark:hover:border-purple-600/40'
                        }`}
                        style={{ position: 'relative' }}
                      >
                        {/* File Card Header */}
                        <div className="p-5">
                          <div className="flex justify-between items-start gap-4 mb-4">
                            <div className="flex-1 min-w-0">
                              <div className="group/filename relative">
                                <h4 
                                  className="font-semibold text-slate-900 dark:text-white truncate cursor-help text-lg"
                                  title={file.fileName}
                                >
                                  {file.fileName}
                                </h4>
                                {/* Enhanced Tooltip */}
                                <div className="invisible group-hover/filename:visible absolute z-20 w-auto p-3 mt-2 text-sm text-white bg-slate-900/95 dark:bg-gray-800/95 rounded-xl shadow-xl backdrop-blur-sm whitespace-nowrap border border-slate-700/50">
                                  <div className="font-medium">{file.fileName}</div>
                                  <div className="text-xs text-slate-300 dark:text-gray-400 mt-1">
                                    {formatFileSize(file.fileSize)}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center mt-1 text-sm text-slate-500 dark:text-gray-400">
                                <span className="mr-2">{formatFileSize(file.fileSize)}</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Transaction count if available */}
                          {file.transactionCount !== undefined && (
                            <div className="flex items-center justify-between mb-3">
                                                              <div className="text-sm text-slate-600 dark:text-gray-400 flex items-center">
                                  <span className="mr-1.5">
                                    <FileText className="w-3 h-3" />
                                  </span>
                                  <span>{file.transactionCount} transactions</span>
                                </div>
                              {file.dateRange && (
                                <div className="text-xs text-slate-500 dark:text-gray-500">
                                  <Clock className="inline-block mr-1 h-3 w-3" />
                                  {new Date(file.dateRange.start).toLocaleDateString('en-US', { month: 'short' })} 
                                  <ArrowRight className="inline-block mx-1 h-3 w-3" />
                                  {new Date(file.dateRange.end).toLocaleDateString('en-US', { month: 'short' })}
                                </div>
                              )}
                            </div>
                          )}
                          
                          {/* Account Dropdown */}
                          <div className="mt-4">
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">
                                Map to Account
                              </label>
                              {file.accountId && (
                                <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Mapped
                                </div>
                              )}
                            </div>
                            <SearchableDropdown
                              value={file.accountId || ''}
                              onChange={(accountId) => handleFileMapping(file.fileName, accountId)}
                              options={dropdownOptions}
                              placeholder="Select account..."
                              className="z-30"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Right Column: Account Management */}
              <div className="space-y-6 overflow-visible">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
                    <Building className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span>Your Accounts ({internalAccounts.length})</span>
                  </h3>
                  <button
                    onClick={() => setShowNewAccountForm(true)}
                    className="flex items-center space-x-1 px-3 py-1 text-sm bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>New</span>
                  </button>
                </div>
                
                {/* Auto-mapping suggestions */}
                {autoSuggestionCount > 0 && (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200/60 dark:border-amber-800/40">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Zap className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                        <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-300">Smart Mapping Suggestions</h4>
                      </div>
                      <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full">
                        {autoSuggestionCount} suggestions
                      </span>
                    </div>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mb-3">
                      We found potential account matches based on file names.
                    </p>
                    <button
                      onClick={applyAutoMapping}
                      className="w-full py-2 text-sm font-medium text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-lg shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30 transition-all flex items-center justify-center space-x-2"
                    >
                      <Zap className="h-4 w-4" />
                      <span>Apply Auto-Mapping</span>
                    </button>
                  </div>
                )}

                {/* Account list */}
                <div className="account-list-container rounded-2xl overflow-hidden relative fade-mask-bottom">
                  <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar py-1 px-2">
                    {isLoading ? (
                      <div className="flex items-center justify-center p-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div>
                      </div>
                    ) : internalAccounts.length === 0 ? (
                      <div className="p-6 text-center border border-dashed border-slate-200 dark:border-gray-700 rounded-2xl">
                        <Building className="mx-auto h-8 w-8 text-slate-400 dark:text-gray-600 mb-2" />
                        <h3 className="text-sm font-medium text-slate-900 dark:text-white mb-1">No Accounts</h3>
                        <p className="text-xs text-slate-500 dark:text-gray-400 mb-4">
                          Create your first account to get started
                        </p>
                        <button
                          onClick={() => setShowNewAccountForm(true)}
                          className="inline-flex items-center space-x-1 px-3 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Create Account</span>
                        </button>
                      </div>
                    ) : (
                      internalAccounts.map((account) => (
                        <div
                          key={account.id}
                          className="p-4 rounded-xl border border-slate-200/60 dark:border-gray-700/40 bg-gradient-to-br from-white/80 to-slate-50/80 dark:from-gray-800/80 dark:to-black/80 shadow-lg"
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`p-2 rounded-lg ${getAccountTypeColor(account.accountType || 'checking')}`}>
                              {getAccountIcon(account.accountType || 'checking')}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-slate-900 dark:text-white truncate">{account.displayName || account.accountName || 'Unnamed Account'}</h4>
                              <div className="flex items-center text-xs text-slate-500 dark:text-gray-400 mt-0.5 space-x-2">
                                <span className="capitalize">{(account.accountType || 'account').replace('_', ' ')}</span>
                                {account.bankName && (
                                  <>
                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-gray-600"></span>
                                    <span>{account.bankName}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Glassmorphic Footer */}
          <div className="relative px-6 py-6 bg-gradient-to-r from-slate-50/90 to-white/90 dark:from-gray-800/90 dark:to-black/90 backdrop-blur-sm border-t border-slate-200/60 dark:border-gray-700/60">
            {/* Toast Messages */}
            {(!!error || !!successMessage) && (
              <div className="mb-4">
                {error && (
                  <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200/60 dark:border-red-800/40 rounded-xl backdrop-blur-sm shadow-lg">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0" />
                      <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
                    </div>
                  </div>
                )}
                {successMessage && (
                  <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-xl backdrop-blur-sm shadow-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
                      <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{successMessage}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-sm font-medium text-slate-600 dark:text-gray-400">
                  Progress: {fileMappings.filter(f => f.accountId).length}/{fileMappings.length} files
                </div>
                {mappingProgress === 100 && (
                  <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm font-medium">All files mapped</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 text-slate-700 dark:text-gray-300 hover:bg-slate-100/80 dark:hover:bg-gray-700/80 rounded-xl transition-all duration-200 font-medium backdrop-blur-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMappingComplete}
                  disabled={fileMappings.some(f => !f.accountId) || isLoading}
                  className="relative overflow-hidden px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg shadow-purple-500/25 hover:shadow-xl hover:scale-105 disabled:hover:scale-100"
                >
                  <span className="relative z-10 flex items-center space-x-2">
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue with Mapping</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Add custom scrollbar styles to the bottom of the component */}
          <style jsx global>{`
            .account-list-scroll, .files-list-scroll {
              scrollbar-width: none; /* Firefox */
              -ms-overflow-style: none; /* IE/Edge */
              scroll-behavior: smooth;
            }
            
            .account-list-scroll::-webkit-scrollbar, .files-list-scroll::-webkit-scrollbar {
              width: 0;
              height: 0;
              display: none;
            }
            
            .account-list-container, .files-list-container {
              mask-image: linear-gradient(to bottom, transparent, black 10px, black calc(100% - 10px), transparent);
              -webkit-mask-image: linear-gradient(to bottom, transparent, black 10px, black calc(100% - 10px), transparent);
            }
          `}</style>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

// Custom Scrollbar Styles (add to globals.css)
const customScrollbarStyles = `
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(148, 163, 184, 0.1);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #8b5cf6, #a855f7);
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(139, 92, 246, 0.3);
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #7c3aed, #9333ea);
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.4);
}

.dark .custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(75, 85, 99, 0.2);
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  box-shadow: 0 2px 4px rgba(99, 102, 241, 0.3);
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.4);
}
`;

// Helper functions (kept the same)
function getAccountIcon(accountType: string) {
  switch (accountType) {
    case 'checking':
      return <Building className="w-4 h-4" />;
    case 'savings':
      return <PiggyBank className="w-4 h-4" />;
    case 'credit_card':
      return <CreditCard className="w-4 h-4" />;
    case 'investment':
      return <TrendingUp className="w-4 h-4" />;
    default:
      return <Building className="w-4 h-4" />;
  }
}

function getAccountTypeColor(accountType: string) {
  switch (accountType) {
    case 'checking':
      return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
    case 'savings':
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/20';
    case 'credit_card':
      return 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20';
    case 'investment':
      return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20';
    default:
      return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';
  }
} 