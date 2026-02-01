'use client';

import React, { useState, useEffect } from 'react';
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
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  Banknote,
  Wallet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppIcons, IconSizes } from '../lib/iconSystem';
import { getSupabaseClient } from '../lib/supabase';

// ============================================================================
// TYPES
// ============================================================================

interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card' | 'investment' | 'other';
  bankName?: string;
  accountNumber?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface FileAccountAssignmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  fileSize: number;
  transactionCount: number;
  onAccountAssigned: (accountId: string, accountName: string) => void;
  detectedBank?: string;
  fileNumber?: number;
  totalFiles?: number;
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function FileAccountAssignmentDialog({
  isOpen,
  onClose,
  fileName,
  fileSize,
  transactionCount,
  onAccountAssigned,
  detectedBank,
  fileNumber,
  totalFiles
}: FileAccountAssignmentDialogProps) {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountType, setNewAccountType] = useState<'checking' | 'savings' | 'credit_card' | 'investment' | 'other'>('checking');
  const [newBankName, setNewBankName] = useState('');
  const [newAccountNumber, setNewAccountNumber] = useState('');

  // Load accounts on mount
  useEffect(() => {
    if (isOpen) {
      loadAccounts();
    } else {
      // Reset state when dialog closes
      setSelectedAccountId('');
      setSearchTerm('');
    }
  }, [isOpen]);

  // Auto-suggest account based on detected bank
  useEffect(() => {
    if (detectedBank && accounts.length > 0) {
      const suggestedAccount = accounts.find(account => 
        account.bankName?.toLowerCase().includes(detectedBank.toLowerCase()) ||
        account.name.toLowerCase().includes(detectedBank.toLowerCase())
      );
      if (suggestedAccount) {
        setSelectedAccountId(suggestedAccount.id);
      }
    }
  }, [detectedBank, accounts]);

  const loadAccounts = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('Supabase client not available');
        return;
      }
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.error('No session found');
        return;
      }

      // Get user's organization
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('organization_id, org_id')
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        console.error('Error loading user profile:', profileError);
        return;
      }

      const organizationId = profile?.organization_id || profile?.org_id;
      console.log('🔍 FileAccountAssignmentDialog: Organization ID:', organizationId);
      console.log('🔍 FileAccountAssignmentDialog: Profile organization_id:', profile?.organization_id);
      console.log('🔍 FileAccountAssignmentDialog: Profile org_id:', profile?.org_id);
      
      if (!organizationId) {
        console.error('User not assigned to organization');
        return;
      }

      // Get all clients for the user's organization
      const { data: clients, error: clientsError } = await supabase
        .from('clients')
        .select('id, name')
        .eq('organization_id', organizationId)
        .eq('status', 'active');

      if (clientsError) {
        console.error('Error loading clients:', clientsError);
        return;
      }

      // Use the same 4 accounts as the dashboard
      const defaultAccounts: Account[] = [
        {
          id: 'acc-rbc-001',
          name: 'Business Chequing',
          type: 'checking',
          bankName: 'RBC',
          accountNumber: '1234',
          description: 'Business chequing account',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'acc-td-001',
          name: 'Business Savings',
          type: 'savings',
          bankName: 'TD Canada Trust',
          accountNumber: '5678',
          description: 'Business savings account',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'acc-cc-001',
          name: 'Business Credit Card',
          type: 'credit_card',
          bankName: 'RBC',
          accountNumber: '9012',
          description: 'RBC business credit card',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'acc-cc-002',
          name: 'Business Credit Card',
          type: 'credit_card',
          bankName: 'TD Canada Trust',
          accountNumber: '3456',
          description: 'TD business credit card',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];

      setAccounts(defaultAccounts);
      
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async () => {
    if (!user || !newAccountName.trim()) return;

    try {
      setIsLoading(true);
      
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('Supabase client not available');
        return;
      }
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.error('No session found');
        return;
      }

      // Get user's organization
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('organization_id, org_id')
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        console.error('Error loading user profile:', profileError);
        return;
      }

      const organizationId = profile?.organization_id || profile?.org_id;
      if (!organizationId) {
        console.error('User not assigned to organization');
        return;
      }

      // Get the first active client for the user's organization
      const { data: client, error: clientError } = await supabase
        .from('clients')
        .select('id, name')
        .eq('organization_id', organizationId)
        .eq('status', 'active')
        .limit(1)
        .single();

      if (clientError || !client) {
        console.error('No active client found for organization');
        return;
      }

      // Create the account in the client_accounts table
      const { data: newAccount, error: createError } = await supabase
        .from('client_accounts')
        .insert({
          client_id: client.id,
          name: newAccountName.trim(),
          type: newAccountType,
          bank_name: newBankName.trim() || null,
          account_number: newAccountNumber.trim() || null,
          description: `${newAccountType} account${newBankName ? ` at ${newBankName}` : ''}`,
          is_active: true
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating account:', createError);
        return;
      }

      // Transform the new account to match Account interface
      const transformedAccount: Account = {
        id: newAccount.id,
        name: newAccount.name,
        type: newAccount.type,
        bankName: newAccount.bank_name,
        accountNumber: newAccount.account_number,
        description: newAccount.description || `${newAccount.type} account`,
        isActive: newAccount.is_active,
        createdAt: newAccount.created_at,
        updatedAt: newAccount.updated_at
      };
      
      // Add new account to list and select it
      setAccounts(prev => [...prev, transformedAccount]);
      setSelectedAccountId(transformedAccount.id);
      setShowCreateAccount(false);
      setNewAccountName('');
      setNewBankName('');
      setNewAccountNumber('');
      
    } catch (error) {
      console.error('Error creating account:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssignAccount = () => {
    if (!selectedAccountId) return;
    
    const selectedAccount = accounts.find(acc => acc.id === selectedAccountId);
    if (selectedAccount) {
      onAccountAssigned(selectedAccountId, selectedAccount.name);
      onClose();
    }
  };

  const filteredAccounts = accounts.filter(account =>
    account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.bankName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.accountNumber?.includes(searchTerm)
  );

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking': return <Building className="w-5 h-5" />;
      case 'savings': return <PiggyBank className="w-5 h-5" />;
      case 'credit_card': return <CreditCard className="w-5 h-5" />;
      case 'investment': return <TrendingUp className="w-5 h-5" />;
      default: return <Wallet className="w-5 h-5" />;
    }
  };

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'checking': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'savings': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'credit_card': return 'bg-teal-100 text-green-800 dark:bg-teal-900/30 dark:text-green-300';
      case 'investment': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-black/30 dark:text-gray-300';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      className="relative z-[9999]"
    >
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" />

      {/* Dialog */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-2xl bg-white dark:bg-black rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg">
                <Banknote className="w-6 h-6 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <Dialog.Title className="text-xl font-light text-gray-900 dark:text-white">
                  Assign Account to File
                  {fileNumber && totalFiles && totalFiles > 1 && (
                    <span className="ml-2 text-sm font-light text-teal-600 dark:text-teal-400">
                      ({fileNumber} of {totalFiles})
                    </span>
                  )}
                </Dialog.Title>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  All transactions in this file will be assigned to the selected account
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* File Info */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-teal-50 dark:from-blue-900/20 dark:to-teal-900/20">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{fileName}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    {formatFileSize(fileSize)}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
            
            {detectedBank && (
              <div className="flex items-center gap-2 p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  Bank detected: <span className="font-semibold">{detectedBank}</span>
                </span>
              </div>
            )}
          </div>

          {/* Account Selection */}
          <div className="p-6">
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Choose Account for This File
                </label>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Select the account that matches this file. All {transactionCount} transaction{transactionCount !== 1 ? 's' : ''} will be assigned to this account.
              </p>
              
              {/* Search */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search accounts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              {/* Account List */}
              <div className="max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg">
                {isLoading ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    <Clock className="w-5 h-5 mx-auto mb-2 animate-spin" />
                    Loading accounts...
                  </div>
                ) : filteredAccounts.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    <AlertCircle className="w-5 h-5 mx-auto mb-2" />
                    No accounts found
                  </div>
                ) : (
                  filteredAccounts.map((account) => (
                    <button
                      key={account.id}
                      onClick={() => setSelectedAccountId(account.id)}
                      className={`w-full p-4 text-left border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 ${
                        selectedAccountId === account.id 
                          ? 'bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 border-l-4 border-l-teal-500 shadow-sm' 
                          : 'hover:border-l-4 hover:border-l-gray-300 dark:hover:border-l-gray-600'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${getAccountTypeColor(account.type)}`}>
                          {getAccountIcon(account.type)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">{account.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {account.bankName && `${account.bankName} • `}
                            {account.type.replace('_', ' ')}
                            {account.accountNumber && ` • ${account.accountNumber}`}
                          </div>
                        </div>
                        {selectedAccountId === account.id && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
                            <Check className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                          </div>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Create New Account */}
            <div className="mb-6">
              <button
                onClick={() => setShowCreateAccount(!showCreateAccount)}
                className="flex items-center gap-2 text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create new account</span>
              </button>

              {showCreateAccount && (
                <div className="mt-4 p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Account Name *
                      </label>
                      <input
                        type="text"
                        value={newAccountName}
                        onChange={(e) => setNewAccountName(e.target.value)}
                        placeholder="e.g., RBC Card 1024"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Account Type
                      </label>
                      <select
                        value={newAccountType}
                        onChange={(e) => setNewAccountType(e.target.value as any)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="checking">Checking</option>
                        <option value="savings">Savings</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="investment">Investment</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Bank Name
                      </label>
                      <input
                        type="text"
                        value={newBankName}
                        onChange={(e) => setNewBankName(e.target.value)}
                        placeholder="e.g., RBC, TD Bank"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Account Number
                      </label>
                      <input
                        type="text"
                        value={newAccountNumber}
                        onChange={(e) => setNewAccountNumber(e.target.value)}
                        placeholder="e.g., 1024, 9988"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={handleCreateAccount}
                      disabled={!newAccountName.trim() || isLoading}
                      className="px-4 py-2 bg-teal-600 text-green-800 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-light"
                    >
                      {isLoading ? 'Creating...' : 'Create Account'}
                    </button>
                    <button
                      onClick={() => setShowCreateAccount(false)}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-teal-50 dark:from-gray-800/50 dark:to-teal-900/20">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {selectedAccountId ? (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">Ready to assign {transactionCount} transaction{transactionCount !== 1 ? 's' : ''} to account</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-orange-500" />
                  <span>Please select an account to continue</span>
                </div>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignAccount}
                disabled={!selectedAccountId || isLoading}
                className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-green-800 dark:text-green-800 rounded-lg hover:from-teal-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shadow-lg shadow-teal-500/25 font-light"
              >
                <ArrowRight className="w-4 h-4" />
                Assign {transactionCount} Transaction{transactionCount !== 1 ? 's' : ''} to Account
              </button>
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
} 