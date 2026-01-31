'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Building2, 
  CreditCard, 
  DollarSign, 
  Settings,
  Check,
  AlertCircle,
  ChevronDown,
  Search,
  Info,
  Lock,
  Globe,
  TrendingUp,
  TrendingDown,
  Scale,
  PiggyBank
} from 'lucide-react';

// Types
interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (accountData: AccountFormData) => Promise<void>;
  clientId?: string;
}

interface AccountFormData {
  name: string;
  type: string;
  accountNumber: string;
  description: string;
  bankName: string;
  routingNumber: string;
  bankAccountNumber: string;
  swiftCode: string;
  startingBalance: number;
  creditLimit: number;
  interestRate: number;
  taxCategory: string;
  isActive: boolean;
  includeInReports: boolean;
  reconciliationRequired: boolean;
  autoCategorization: boolean;
}

interface ValidationErrors {
  [key: string]: string;
}

// Account types with icons
const accountTypes = [
  { value: 'asset', label: 'Assets', icon: <TrendingUp className="w-4 h-4" />, color: 'text-green-600' },
  { value: 'liability', label: 'Liabilities', icon: <TrendingDown className="w-4 h-4" />, color: 'text-red-600' },
  { value: 'equity', label: 'Equity', icon: <Globe className="w-4 h-4" />, color: 'text-blue-600' },
  { value: 'income', label: 'Income', icon: <DollarSign className="w-4 h-4" />, color: 'text-emerald-600' },
  { value: 'expense', label: 'Expenses', icon: <Scale className="w-4 h-4" />, color: 'text-orange-600' },
  { value: 'bank', label: 'Bank Account', icon: <Building2 className="w-4 h-4" />, color: 'text-purple-600' },
  { value: 'credit', label: 'Credit Card', icon: <CreditCard className="w-4 h-4" />, color: 'text-indigo-600' },
  { value: 'loan', label: 'Loan', icon: <PiggyBank className="w-4 h-4" />, color: 'text-amber-600' }
];

// Tax categories
const taxCategories = [
  'Business Income',
  'Investment Income', 
  'Capital Gains',
  'Interest Income',
  'Dividend Income',
  'Rental Income',
  'Other Income',
  'Cost of Goods Sold',
  'Operating Expenses',
  'Payroll Expenses',
  'Tax Expenses',
  'Interest Expense',
  'Depreciation',
  'Amortization'
];

// Bank suggestions
const bankSuggestions = [
  'Chase Bank',
  'Bank of America',
  'Wells Fargo',
  'Citibank',
  'US Bank',
  'PNC Bank',
  'Capital One',
  'TD Bank',
  'American Express',
  'Goldman Sachs'
];

export default function PremiumAddAccountModal({ isOpen, onClose, onSubmit, clientId }: AddAccountModalProps) {
  // Form state
  const [formData, setFormData] = useState<AccountFormData>({
    name: '',
    type: '',
    accountNumber: '',
    description: '',
    bankName: '',
    routingNumber: '',
    bankAccountNumber: '',
    swiftCode: '',
    startingBalance: 0,
    creditLimit: 0,
    interestRate: 0,
    taxCategory: '',
    isActive: true,
    includeInReports: true,
    reconciliationRequired: false,
    autoCategorization: true
  });

  // UI state
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showTaxDropdown, setShowTaxDropdown] = useState(false);
  const [showBankSuggestions, setShowBankSuggestions] = useState(false);
  const [focusedField, setFocusedField] = useState<string>('');

  // Validation
  const validateField = useCallback((name: keyof AccountFormData, value: any): string => {
    switch (name) {
      case 'name':
        if (!value) return 'Account name is required';
        if (value.length < 2) return 'Account name must be at least 2 characters';
        if (value.length > 50) return 'Account name must be less than 50 characters';
        return '';
      
      case 'type':
        if (!value) return 'Account type is required';
        return '';
      
      case 'bankName':
        if (formData.type === 'bank' && !value) return 'Bank name is required for bank accounts';
        return '';
      
      case 'routingNumber':
        if (value && !/^\d{9}$/.test(value)) return 'Routing number must be 9 digits';
        return '';
      
      case 'startingBalance':
        if (isNaN(value)) return 'Starting balance must be a valid number';
        return '';
      
      case 'interestRate':
        if (value && (value < 0 || value > 100)) return 'Interest rate must be between 0 and 100';
        return '';
      
      default:
        return '';
    }
  }, [formData.type]);

  // Form handlers
  const handleInputChange = useCallback((name: keyof AccountFormData, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors: ValidationErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key as keyof AccountFormData, formData[key as keyof AccountFormData]);
      if (error) newErrors[key] = error;
    });
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Error creating account:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, validateField, onSubmit, onClose]);

  // Format currency
  const formatCurrency = useCallback((value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }, []);

  // Parse currency
  const parseCurrency = useCallback((value: string): number => {
    return parseFloat(value.replace(/[$,]/g, '')) || 0;
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSubmit(e as any);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleSubmit]);

  // Auto-save form data
  useEffect(() => {
    if (Object.keys(formData).some(key => formData[key as keyof AccountFormData])) {
      localStorage.setItem('addAccountFormData', JSON.stringify(formData));
    }
  }, [formData]);

  // Load saved form data
  useEffect(() => {
    const saved = localStorage.getItem('addAccountFormData');
    if (saved && isOpen) {
      try {
        const parsed = JSON.parse(saved);
        setFormData(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Error loading saved form data:', error);
      }
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-white dark:bg-black rounded-2xl drop-shadow-xl w-full max-w-[620px] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-10 border-b-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
              <div className="space-y-2">
                <div className="flex items-center space-x-4">
                  <div className="w-3 h-12 bg-gradient-to-b from-emerald-400 via-teal-500 to-cyan-600 rounded-full shadow-lg"></div>
                  <h2 className="text-4xl font-black bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent tracking-tight">
                    NEW ACCOUNT
                  </h2>
                </div>
                <p className="text-base font-medium text-emerald-700 dark:text-emerald-300 ml-7 tracking-wide">
                  Set up your financial foundation
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-4 rounded-full bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg hover:shadow-xl"
              >
                <X className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              
              {/* Section 1: Account Basics */}
              <Section title="Account Basics" icon={<Settings className="w-5 h-5" />}>
                <div className="space-y-4">
                  {/* Account Name */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 peer ${
                        errors.name 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : focusedField === 'name'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder=" "
                    />
                                         <label className="absolute left-5 top-5 text-emerald-600 dark:text-emerald-400 transition-all duration-300 peer-focus:-top-3 peer-focus:left-4 peer-focus:text-xs peer-focus:text-emerald-700 peer-focus:font-black peer-[-webkit-autofill]:-top-3 peer-[-webkit-autofill]:left-4 peer-[-webkit-autofill]:text-xs peer-[-webkit-autofill]:text-emerald-700 peer-[-webkit-autofill]:font-black peer-placeholder-shown:top-5 peer-placeholder-shown:left-5 peer-placeholder-shown:text-base">
                       ACCOUNT NAME *
                     </label>
                    {formData.name && !errors.name && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Check className="w-4 h-4 text-green-500" />
                      </div>
                    )}
                    {errors.name && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Account Type */}
                  <div className="relative">
                                         <label className="block text-sm font-black text-emerald-700 dark:text-emerald-300 mb-4 tracking-widest uppercase">
                       ACCOUNT TYPE *
                     </label>
                    <button
                      type="button"
                      onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                                             className={`w-full px-6 py-5 rounded-3xl border-2 transition-all duration-300 flex items-center justify-between ${
                         errors.type 
                           ? 'border-red-400 bg-red-50 dark:bg-red-900/20' 
                           : 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800'
                       } focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:shadow-lg`}
                    >
                      <div className="flex items-center">
                        {formData.type ? (
                          <>
                            {accountTypes.find(t => t.value === formData.type)?.icon}
                            <span className="ml-3 text-gray-900 dark:text-white">
                              {accountTypes.find(t => t.value === formData.type)?.label}
                            </span>
                          </>
                        ) : (
                          <span className="text-gray-500">Select account type</span>
                        )}
                      </div>
                      <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                        showTypeDropdown ? 'rotate-180' : ''
                      }`} />
                    </button>
                    
                    <AnimatePresence>
                      {showTypeDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
                        >
                          {accountTypes.map((type) => (
                            <button
                              key={type.value}
                              type="button"
                              onClick={() => {
                                handleInputChange('type', type.value);
                                setShowTypeDropdown(false);
                              }}
                              className="w-full px-4 py-3 flex items-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                              <span className={type.color}>{type.icon}</span>
                              <span className="ml-3 text-gray-900 dark:text-white">{type.label}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {errors.type && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.type}
                      </p>
                    )}
                  </div>

                  {/* Account Number */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.accountNumber}
                      onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                      onFocus={() => setFocusedField('accountNumber')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-6 py-5 rounded-3xl border-2 transition-all duration-300 ${
                        focusedField === 'accountNumber'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 shadow-lg'
                          : 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800'
                      } focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:shadow-md`}
                      placeholder="Account number (optional)"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Account Number
                    </label>
                  </div>

                  {/* Description */}
                  <div className="relative">
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      onFocus={() => setFocusedField('description')}
                      onBlur={() => setFocusedField('')}
                      rows={3}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 resize-none ${
                        focusedField === 'description'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="Account description (optional)"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Description
                    </label>
                  </div>
                </div>
              </Section>

              {/* Section 2: Bank Information */}
              <Section title="Bank Information" icon={<Building2 className="w-5 h-5" />}>
                <div className="space-y-4">
                  {/* Bank Name */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => {
                        handleInputChange('bankName', e.target.value);
                        setShowBankSuggestions(e.target.value.length > 2);
                      }}
                      onFocus={() => setFocusedField('bankName')}
                      onBlur={() => {
                        setFocusedField('');
                        setTimeout(() => setShowBankSuggestions(false), 200);
                      }}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        errors.bankName 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : focusedField === 'bankName'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="Bank name"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Bank Name
                    </label>
                    {formData.bankName && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Search className="w-4 h-4 text-gray-400" />
                      </div>
                    )}
                    
                    {/* Bank suggestions */}
                    <AnimatePresence>
                      {showBankSuggestions && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
                        >
                          {bankSuggestions
                            .filter(bank => bank.toLowerCase().includes(formData.bankName.toLowerCase()))
                            .map((bank, index) => (
                              <button
                                key={index}
                                type="button"
                                onClick={() => {
                                  handleInputChange('bankName', bank);
                                  setShowBankSuggestions(false);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                              >
                                {bank}
                              </button>
                            ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {errors.bankName && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.bankName}
                      </p>
                    )}
                  </div>

                  {/* Routing Number */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.routingNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 9);
                        handleInputChange('routingNumber', value);
                      }}
                      onFocus={() => setFocusedField('routingNumber')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        errors.routingNumber 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : focusedField === 'routingNumber'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="000000000"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Routing Number
                    </label>
                    {errors.routingNumber && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.routingNumber}
                      </p>
                    )}
                  </div>

                  {/* Account Number */}
                  <div className="relative">
                    <input
                      type="password"
                      value={formData.bankAccountNumber}
                      onChange={(e) => handleInputChange('bankAccountNumber', e.target.value)}
                      onFocus={() => setFocusedField('bankAccountNumber')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        focusedField === 'bankAccountNumber'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="••••••••••••••••"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Account Number
                    </label>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>

                  {/* SWIFT Code */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.swiftCode}
                      onChange={(e) => handleInputChange('swiftCode', e.target.value.toUpperCase())}
                      onFocus={() => setFocusedField('swiftCode')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        focusedField === 'swiftCode'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="SWIFT code (optional)"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      SWIFT Code
                    </label>
                  </div>
                </div>
              </Section>

              {/* Section 3: Financial Configuration */}
              <Section title="Financial Configuration" icon={<DollarSign className="w-5 h-5" />}>
                <div className="space-y-4">
                  {/* Starting Balance */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.startingBalance === 0 ? '' : formatCurrency(formData.startingBalance)}
                      onChange={(e) => {
                        const value = parseCurrency(e.target.value);
                        handleInputChange('startingBalance', value);
                      }}
                      onFocus={() => setFocusedField('startingBalance')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        errors.startingBalance 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : focusedField === 'startingBalance'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="$0.00"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Starting Balance
                    </label>
                    {errors.startingBalance && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.startingBalance}
                      </p>
                    )}
                  </div>

                  {/* Credit Limit */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.creditLimit === 0 ? '' : formatCurrency(formData.creditLimit)}
                      onChange={(e) => {
                        const value = parseCurrency(e.target.value);
                        handleInputChange('creditLimit', value);
                      }}
                      onFocus={() => setFocusedField('creditLimit')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        focusedField === 'creditLimit'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="$0.00"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Credit Limit (optional)
                    </label>
                  </div>

                  {/* Interest Rate */}
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.interestRate === 0 ? '' : `${formData.interestRate}%`}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value.replace('%', '')) || 0;
                        handleInputChange('interestRate', value);
                      }}
                      onFocus={() => setFocusedField('interestRate')}
                      onBlur={() => setFocusedField('')}
                      className={`w-full px-4 py-4 rounded-xl border transition-all duration-200 ${
                        errors.interestRate 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : focusedField === 'interestRate'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="0%"
                    />
                    <label className="absolute left-4 top-4 text-gray-500 dark:text-gray-400 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-500 peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 peer-placeholder-shown:text-base">
                      Interest Rate
                    </label>
                    {errors.interestRate && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.interestRate}
                      </p>
                    )}
                  </div>

                  {/* Tax Category */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                      Tax Category
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowTaxDropdown(!showTaxDropdown)}
                      className="w-full px-4 py-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-all duration-200 flex items-center justify-between focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <span className={formData.taxCategory ? 'text-gray-900 dark:text-white' : 'text-gray-500'}>
                        {formData.taxCategory || 'Select tax category'}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                        showTaxDropdown ? 'rotate-180' : ''
                      }`} />
                    </button>
                    
                    <AnimatePresence>
                      {showTaxDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
                        >
                          {taxCategories.map((category) => (
                            <button
                              key={category}
                              type="button"
                              onClick={() => {
                                handleInputChange('taxCategory', category);
                                setShowTaxDropdown(false);
                              }}
                              className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                              {category}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </Section>

              {/* Section 4: Settings & Preferences */}
              <Section title="Settings & Preferences" icon={<Settings className="w-5 h-5" />}>
                <div className="space-y-4">
                  {/* Active Status */}
                  <div className="flex items-center justify-between">
                    <div>
                                             <label className="text-sm font-black text-emerald-700 dark:text-emerald-300 tracking-wide uppercase">
                         ACTIVE STATUS
                       </label>
                       <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
                         Enable this account for transactions
                       </p>
                    </div>
                                         <button
                       type="button"
                       onClick={() => handleInputChange('isActive', !formData.isActive)}
                       className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300 ${
                         formData.isActive 
                           ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 shadow-xl' 
                           : 'bg-emerald-200 dark:bg-emerald-800'
                       } hover:scale-110`}
                     >
                       <span
                         className={`inline-block h-6 w-6 transform rounded-full bg-white transition-all duration-300 shadow-lg ${
                           formData.isActive ? 'translate-x-7' : 'translate-x-1'
                         }`}
                       />
                     </button>
                  </div>

                  {/* Include in Reports */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        Include in Reports
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Show this account in financial reports
                      </p>
                    </div>
                                         <button
                       type="button"
                       onClick={() => handleInputChange('includeInReports', !formData.includeInReports)}
                       className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 ${
                         formData.includeInReports 
                           ? 'bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg' 
                           : 'bg-gray-200 dark:bg-gray-700'
                       } hover:scale-110`}
                     >
                       <span
                         className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-md ${
                           formData.includeInReports ? 'translate-x-6' : 'translate-x-1'
                         }`}
                       />
                     </button>
                  </div>

                  {/* Reconciliation Required */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        Reconciliation Required
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Require monthly reconciliation
                      </p>
                    </div>
                                         <button
                       type="button"
                       onClick={() => handleInputChange('reconciliationRequired', !formData.reconciliationRequired)}
                       className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 ${
                         formData.reconciliationRequired 
                           ? 'bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg' 
                           : 'bg-gray-200 dark:bg-gray-700'
                       } hover:scale-110`}
                     >
                       <span
                         className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-md ${
                           formData.reconciliationRequired ? 'translate-x-6' : 'translate-x-1'
                         }`}
                       />
                     </button>
                  </div>

                  {/* Auto-categorization */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        Auto-categorization
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Use AI to categorize transactions
                      </p>
                    </div>
                                         <button
                       type="button"
                       onClick={() => handleInputChange('autoCategorization', !formData.autoCategorization)}
                       className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 ${
                         formData.autoCategorization 
                           ? 'bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg' 
                           : 'bg-gray-200 dark:bg-gray-700'
                       } hover:scale-110`}
                     >
                       <span
                         className={`inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-md ${
                           formData.autoCategorization ? 'translate-x-6' : 'translate-x-1'
                         }`}
                       />
                     </button>
                  </div>
                </div>
              </Section>
            </form>

            {/* Footer */}
                         <div className="flex items-center justify-end gap-6 p-10 border-t-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-r from-emerald-50/90 via-teal-50/90 to-cyan-50/90 dark:from-slate-800/90 dark:via-slate-700/90 dark:to-slate-800/90">
               <button
                 type="button"
                 onClick={onClose}
                 className="px-10 py-5 rounded-3xl text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all duration-300 font-black tracking-wide hover:scale-105 active:scale-95 hover:shadow-lg"
               >
                 CANCEL
               </button>
               <button
                 type="submit"
                 onClick={handleSubmit}
                 disabled={isSubmitting || Object.keys(errors).length > 0}
                 className="px-10 py-5 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-black tracking-wide transition-all duration-300 flex items-center shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95"
               >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Create Account
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Section component
function Section({ title, children, icon }: { title: string; children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/90 to-cyan-50/90 dark:from-slate-800/90 dark:via-slate-700/90 dark:to-slate-800/90 rounded-3xl border-2 border-emerald-200/50 dark:border-emerald-800/50 p-10 space-y-8 shadow-lg hover:shadow-xl transition-all duration-500">
      <div className="flex items-center space-x-6 pb-6 border-b-2 border-emerald-200/50 dark:border-emerald-800/50">
        <div className="p-4 bg-gradient-to-br from-emerald-400/20 via-teal-400/20 to-cyan-400/20 rounded-2xl">
          {icon}
        </div>
        <h3 className="text-2xl font-black bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 dark:from-emerald-300 dark:via-teal-300 dark:to-cyan-300 bg-clip-text text-transparent tracking-wide uppercase">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
} 