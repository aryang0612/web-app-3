'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown, Building, CreditCard, PiggyBank, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSupabaseClient } from '../lib/supabase';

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

interface AccountDisplayHeaderProps {
  currentAccountId: string;
  currentAccountName: string;
  onAccountChange: (accountId: string, accountName: string) => void;
  fileName: string;
  transactionCount: number;
}

export default function AccountDisplayHeader({
  currentAccountId,
  currentAccountName,
  onAccountChange,
  fileName,
  transactionCount
}: AccountDisplayHeaderProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountType, setNewAccountType] = useState<'checking' | 'savings' | 'credit_card' | 'investment' | 'other'>('checking');
  const [newBankName, setNewBankName] = useState('');
  const [newAccountNumber, setNewAccountNumber] = useState('');

  // Load accounts on component mount
  useEffect(() => {
    if (user) {
      loadAccounts();
    }
  }, [user]);

  const loadAccounts = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      // Get user's organization and client context
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('Supabase client not available');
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

      // Get all accounts for all clients
      const allAccounts: Account[] = [];
      
      for (const client of clients || []) {
        const { data: clientAccounts, error: accountsError } = await supabase
          .from('client_accounts')
          .select('*')
          .eq('client_id', client.id)
          .eq('is_active', true)
          .order('name');

        if (accountsError) {
          console.error(`Error loading accounts for client ${client.id}:`, accountsError);
          continue;
        }

        // Transform database accounts to match Account interface
        const transformedAccounts: Account[] = (clientAccounts || []).map(dbAccount => ({
          id: dbAccount.id,
          name: dbAccount.name,
          type: dbAccount.type,
          bankName: dbAccount.bank_name,
          accountNumber: dbAccount.account_number,
          description: dbAccount.description || `${dbAccount.type} account`,
          isActive: dbAccount.is_active,
          createdAt: dbAccount.created_at,
          updatedAt: dbAccount.updated_at
        }));

        allAccounts.push(...transformedAccounts);
      }
      
      setAccounts(allAccounts);
      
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
      onAccountChange(transformedAccount.id, transformedAccount.name);
      setShowCreateAccount(false);
      setNewAccountName('');
      setNewBankName('');
      setNewAccountNumber('');
      setIsOpen(false);
      
    } catch (error) {
      console.error('Error creating account:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountSelect = (accountId: string, accountName: string) => {
    onAccountChange(accountId, accountName);
    setIsOpen(false);
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking': return <Building className="w-4 h-4" />;
      case 'savings': return <PiggyBank className="w-4 h-4" />;
      case 'credit_card': return <CreditCard className="w-4 h-4" />;
      default: return <Building className="w-4 h-4" />;
    }
  };

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'checking': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'savings': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'credit_card': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-black/30 dark:text-gray-300';
    }
  };

  return (
    <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* File Info */}
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-slate-600 dark:text-slate-400">
              {fileName} • {transactionCount} transactions
            </span>
          </div>
        </div>

        {/* Account Selector */}
        <div className="relative">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Account:
            </span>
            
            <div className="relative">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-3 px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  {currentAccountName}
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown */}
              {isOpen && (
                <div className="absolute right-0 top-full mt-4 w-80 bg-white/95 dark:bg-black/95 backdrop-blur-sm border border-slate-200/60 dark:border-gray-700/60 rounded-2xl shadow-xl shadow-slate-500/10 dark:shadow-black/20 z-50">
                  <div className="p-6 border-b border-slate-200/60 dark:border-gray-700/60">
                    <h3 className="text-sm font-medium text-slate-900 dark:text-white mb-4">
                      Select Account
                    </h3>
                    
                    {/* Account List */}
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {accounts.map((account) => (
                        <button
                          key={account.id}
                          onClick={() => handleAccountSelect(account.id, account.name)}
                          className={`w-full text-left p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                            account.id === currentAccountId ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200/60 dark:border-blue-800/60' : ''
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            {getAccountIcon(account.type)}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {account.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {account.bankName && `${account.bankName} • `}
                                {account.accountNumber && `#${account.accountNumber}`}
                              </div>
                            </div>
                            <span className={`px-2.5 py-1 text-xs font-medium rounded-xl ${getAccountTypeColor(account.type)}`}>
                              {account.type.replace('_', ' ')}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Create New Account */}
                    <button
                      onClick={() => setShowCreateAccount(true)}
                      className="w-full mt-4 p-3 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create New Account</span>
                    </button>
                  </div>

                  {/* Create Account Form */}
                  {showCreateAccount && (
                    <div className="p-6 border-t border-slate-200/60 dark:border-gray-700/60">
                      <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-4">
                        Create New Account
                      </h4>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Account Name
                          </label>
                          <input
                            type="text"
                            value={newAccountName}
                            onChange={(e) => setNewAccountName(e.target.value)}
                            placeholder="e.g., RBC Checking 1024"
                            className="w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-slate-900 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Account Type
                          </label>
                          <select
                            value={newAccountType}
                            onChange={(e) => setNewAccountType(e.target.value as any)}
                            className="w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-slate-900 dark:text-white"
                          >
                            <option value="checking">Checking</option>
                            <option value="savings">Savings</option>
                            <option value="credit_card">Credit Card</option>
                            <option value="investment">Investment</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Bank Name
                            </label>
                            <input
                              type="text"
                              value={newBankName}
                              onChange={(e) => setNewBankName(e.target.value)}
                              placeholder="e.g., RBC"
                              className="w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Account #
                            </label>
                            <input
                              type="text"
                              value={newAccountNumber}
                              onChange={(e) => setNewAccountNumber(e.target.value)}
                              placeholder="e.g., 1024"
                              className="w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="flex space-x-3 pt-2">
                          <button
                            onClick={handleCreateAccount}
                            disabled={!newAccountName.trim() || isLoading}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 disabled:bg-slate-400 disabled:cursor-not-allowed rounded-xl transition-colors"
                          >
                            {isLoading ? 'Creating...' : 'Create Account'}
                          </button>
                          <button
                            onClick={() => setShowCreateAccount(false)}
                            className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 