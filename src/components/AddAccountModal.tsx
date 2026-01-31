'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info, Check, AlertCircle, ChevronDown, Globe, Building2, CreditCard, PiggyBank, TrendingUp, TrendingDown, Scale, DollarSign } from 'lucide-react';

interface AccountType {
  value: string;
  label: string;
  icon: React.ReactNode;
  subTypes?: string[];
}

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (accountData: AccountFormData) => Promise<void>;
  clientId?: string;
}

interface AccountFormData {
  name: string;
  type: string;
  subType: string;
  isActive: boolean;
  currency: string;
  bankName?: string;
  accountNumber?: string;
  institutionCode?: string;
  transitNumber?: string;
  connectedForSync?: boolean;
  openingBalance?: number;
  asOfDate?: string;
  lastReconciledDate?: string;
  currentBalance?: number;
  notes?: string;
  tags?: string[];
  accountCode?: string;
}

const accountTypes: AccountType[] = [
  {
    value: 'bank',
    label: 'Bank Account',
    icon: <Building2 className="w-4 h-4" />,
    subTypes: ['Checking', 'Savings', 'Money Market', 'Certificate of Deposit']
  },
  {
    value: 'credit_card',
    label: 'Credit Card',
    icon: <CreditCard className="w-4 h-4" />,
    subTypes: ['Personal', 'Business', 'Rewards', 'Travel']
  },
  {
    value: 'loan',
    label: 'Loan',
    icon: <PiggyBank className="w-4 h-4" />,
    subTypes: ['Personal Loan', 'Business Loan', 'Mortgage', 'Line of Credit']
  },
  {
    value: 'asset',
    label: 'Asset',
    icon: <TrendingUp className="w-4 h-4" />,
    subTypes: ['Equipment', 'Vehicle', 'Property', 'Investment']
  },
  {
    value: 'liability',
    label: 'Liability',
    icon: <TrendingDown className="w-4 h-4" />,
    subTypes: ['Accounts Payable', 'Tax Payable', 'Loan Payable', 'Credit Card Payable']
  },
  {
    value: 'income',
    label: 'Income',
    icon: <DollarSign className="w-4 h-4" />,
    subTypes: ['Sales Revenue', 'Service Revenue', 'Interest Income', 'Other Income']
  },
  {
    value: 'expense',
    label: 'Expense',
    icon: <Scale className="w-4 h-4" />,
    subTypes: ['Cost of Goods Sold', 'Operating Expenses', 'Payroll', 'Taxes']
  },
  {
    value: 'equity',
    label: 'Equity',
    icon: <Globe className="w-4 h-4" />,
    subTypes: ['Owner Investment', 'Retained Earnings', 'Common Stock', 'Preferred Stock']
  }
];

const currencies = [
  { value: 'CAD', label: 'Canadian Dollar (CAD)' },
  { value: 'USD', label: 'US Dollar (USD)' },
  { value: 'EUR', label: 'Euro (EUR)' },
  { value: 'GBP', label: 'British Pound (GBP)' },
  { value: 'AUD', label: 'Australian Dollar (AUD)' }
];

export default function AddAccountModal({ isOpen, onClose, onSubmit, clientId }: AddAccountModalProps) {
  const [formData, setFormData] = useState<AccountFormData>({
    name: '',
    type: '',
    subType: '',
    isActive: true,
    currency: 'CAD',
    bankName: '',
    accountNumber: '',
    institutionCode: '',
    transitNumber: '',
    connectedForSync: false,
    openingBalance: 0,
    asOfDate: new Date().toISOString().split('T')[0],
    lastReconciledDate: '',
    currentBalance: 0,
    notes: '',
    tags: [],
    accountCode: ''
  });

  const [errors, setErrors] = useState<Partial<AccountFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showSubTypeDropdown, setShowSubTypeDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  const selectedAccountType = accountTypes.find(type => type.value === formData.type);

  const validateField = (name: keyof AccountFormData, value: any): string => {
    switch (name) {
      case 'name':
        return value.trim() ? '' : 'Account name is required';
      case 'type':
        return value ? '' : 'Account type is required';
      case 'subType':
        return value ? '' : 'Sub-type is required';
      case 'accountNumber':
        if (formData.type === 'bank' || formData.type === 'credit_card') {
          return value && /^\d+$/.test(value) ? '' : 'Account number must be numeric';
        }
        return '';
      case 'openingBalance':
        if (value && isNaN(Number(value))) {
          return 'Opening balance must be a valid number';
        }
        return '';
      default:
        return '';
    }
  };

  const handleInputChange = (name: keyof AccountFormData, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear sub-type when account type changes
    if (name === 'type') {
      setFormData(prev => ({ ...prev, subType: '' }));
    }
    
    // Validate field
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors: Partial<AccountFormData> = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key as keyof AccountFormData, formData[key as keyof AccountFormData]);
      if (error) newErrors[key as keyof AccountFormData] = error as any;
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
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: formData.currency
    }).format(value);
  };

  const isBankRelated = ['bank', 'credit_card', 'loan'].includes(formData.type);
  const isIncomeExpense = ['income', 'expense'].includes(formData.type);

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
            className="bg-white dark:bg-black rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Add New Account
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Create a new account for your chart of accounts
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-8">
              {/* Section 1: Account Basics */}
              <Section title="Account Basics">
                <div className="space-y-4">
                  {/* Account Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        errors.name 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="e.g., RBC Business Checking"
                    />
                    {errors.name && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Account Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Type *
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors flex items-center justify-between ${
                          errors.type 
                            ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                        } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      >
                        <div className="flex items-center">
                          {selectedAccountType?.icon}
                          <span className="ml-3 text-gray-900 dark:text-white">
                            {selectedAccountType?.label || 'Select account type'}
                          </span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                          showTypeDropdown ? 'rotate-180' : ''
                        }`} />
                      </button>
                      
                      <AnimatePresence>
                        {showTypeDropdown && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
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
                                {type.icon}
                                <span className="ml-3 text-gray-900 dark:text-white">{type.label}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    {errors.type && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.type}
                      </p>
                    )}
                  </div>

                  {/* Sub-Type */}
                  {selectedAccountType?.subTypes && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sub-Type *
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowSubTypeDropdown(!showSubTypeDropdown)}
                          className={`w-full px-4 py-3 rounded-xl border transition-colors flex items-center justify-between ${
                            errors.subType 
                              ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                          } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        >
                          <span className="text-gray-900 dark:text-white">
                            {formData.subType || 'Select sub-type'}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                            showSubTypeDropdown ? 'rotate-180' : ''
                          }`} />
                        </button>
                        
                        <AnimatePresence>
                          {showSubTypeDropdown && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
                            >
                              {selectedAccountType.subTypes.map((subType) => (
                                <button
                                  key={subType}
                                  type="button"
                                  onClick={() => {
                                    handleInputChange('subType', subType);
                                    setShowSubTypeDropdown(false);
                                  }}
                                  className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-900 dark:text-white"
                                >
                                  {subType}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      {errors.subType && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {errors.subType}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Is Active Toggle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Status
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => handleInputChange('isActive', !formData.isActive)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          formData.isActive ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            formData.isActive ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className="ml-3 text-sm text-gray-600 dark:text-gray-400">
                        {formData.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Currency
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors flex items-center justify-between focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <span className="text-gray-900 dark:text-white">
                          {currencies.find(c => c.value === formData.currency)?.label}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                          showCurrencyDropdown ? 'rotate-180' : ''
                        }`} />
                      </button>
                      
                      <AnimatePresence>
                        {showCurrencyDropdown && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
                          >
                            {currencies.map((currency) => (
                              <button
                                key={currency.value}
                                type="button"
                                onClick={() => {
                                  handleInputChange('currency', currency.value);
                                  setShowCurrencyDropdown(false);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-900 dark:text-white"
                              >
                                {currency.label}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </Section>

              {/* Section 2: Bank/Financial Details */}
              <AnimatePresence>
                {isBankRelated && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Section title="Bank & Financial Details">
                      <div className="space-y-4">
                        {/* Bank Name */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Bank Name
                          </label>
                          <input
                            type="text"
                            value={formData.bankName}
                            onChange={(e) => handleInputChange('bankName', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Royal Bank of Canada"
                          />
                        </div>

                        {/* Account Number */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Account Number
                          </label>
                          <input
                            type="text"
                            value={formData.accountNumber}
                            onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                            className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                              errors.accountNumber 
                                ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                            } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                            placeholder="e.g., 1234567890"
                          />
                          {errors.accountNumber && (
                            <p className="text-red-500 text-sm mt-1 flex items-center">
                              <AlertCircle className="w-4 h-4 mr-1" />
                              {errors.accountNumber}
                            </p>
                          )}
                        </div>

                        {/* Institution Code */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                            Institution Code
                            <Info className="w-4 h-4 ml-1 text-gray-400" />
                          </label>
                          <input
                            type="text"
                            value={formData.institutionCode}
                            onChange={(e) => handleInputChange('institutionCode', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 003"
                          />
                        </div>

                        {/* Transit Number */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                            Transit Number
                            <Info className="w-4 h-4 ml-1 text-gray-400" />
                          </label>
                          <input
                            type="text"
                            value={formData.transitNumber}
                            onChange={(e) => handleInputChange('transitNumber', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 12345"
                          />
                        </div>

                        {/* Connected for Sync */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Connected for Sync
                          </label>
                          <div className="flex items-center">
                            <button
                              type="button"
                              onClick={() => handleInputChange('connectedForSync', !formData.connectedForSync)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                formData.connectedForSync ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  formData.connectedForSync ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                            <span className="ml-3 text-sm text-gray-600 dark:text-gray-400">
                              {formData.connectedForSync ? 'Connected' : 'Not Connected'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Section>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Section 3: Financial Data */}
              <Section title="Financial Data">
                <div className="space-y-4">
                  {/* Opening Balance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Opening Balance
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.openingBalance}
                      onChange={(e) => handleInputChange('openingBalance', parseFloat(e.target.value) || 0)}
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        errors.openingBalance 
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      placeholder="0.00"
                    />
                    {formData.openingBalance !== 0 && (
                      <p className="text-sm text-gray-500 mt-1">
                        {formatCurrency(formData.openingBalance || 0)}
                      </p>
                    )}
                    {errors.openingBalance && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.openingBalance}
                      </p>
                    )}
                  </div>

                  {/* As of Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      As of Date
                    </label>
                    <input
                      type="date"
                      value={formData.asOfDate}
                      onChange={(e) => handleInputChange('asOfDate', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Last Reconciled Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Last Reconciled Date
                    </label>
                    <input
                      type="date"
                      value={formData.lastReconciledDate}
                      onChange={(e) => handleInputChange('lastReconciledDate', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Current Balance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Current Balance (Optional)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.currentBalance}
                      onChange={(e) => handleInputChange('currentBalance', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                    {formData.currentBalance !== 0 && (
                      <p className="text-sm text-gray-500 mt-1">
                        {formatCurrency(formData.currentBalance || 0)}
                      </p>
                    )}
                  </div>
                </div>
              </Section>

              {/* Section 4: Meta / Control */}
              <Section title="Additional Information">
                <div className="space-y-4">
                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="Add any additional notes about this account..."
                    />
                  </div>

                  {/* Account Code */}
                  <AnimatePresence>
                    {isIncomeExpense && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                            Account Code
                            <Info className="w-4 h-4 ml-1 text-gray-400" />
                          </label>
                          <input
                            type="text"
                            value={formData.accountCode}
                            onChange={(e) => handleInputChange('accountCode', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 1000, 2000, 3000"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Section>
            </form>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={isSubmitting || Object.keys(errors).length > 0}
                className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium transition-colors flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Add Account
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

// Section component for better organization
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
      {children}
    </div>
  );
} 