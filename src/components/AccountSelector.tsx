'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, CreditCard, Building2, Banknote } from 'lucide-react';
import { Account } from '../interfaces/Account';
import { useAuth } from '../context/AuthContext';

interface AccountSelectorProps {
  clientId: string;
  selectedAccountId?: string;
  onSelect: (account: Account) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

interface DatabaseAccount {
  id: string;
  name: string;
  type: string;
  bank_name?: string;
  account_number?: string;
  balance: number;
  currency: string;
  is_active: boolean;
  last_reconciled?: string;
  created_at: string;
  updated_at: string;
}

export default function AccountSelector({
  clientId,
  selectedAccountId,
  onSelect,
  placeholder = "Select Account",
  className = "",
  disabled = false
}: AccountSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { session } = useAuth();
  
  const selectedAccount = accounts.find(account => account.id === selectedAccountId);

  // Load accounts from database
  useEffect(() => {
    const loadAccounts = async () => {
      if (!clientId || !session?.access_token) return;

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/clients/${clientId}/accounts`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const dbAccounts: DatabaseAccount[] = data.accounts || [];
          
          // Transform database accounts to match Account interface
          const transformedAccounts: Account[] = dbAccounts.map((dbAccount: DatabaseAccount) => ({
            id: dbAccount.id,
            clientId: clientId,
            name: dbAccount.name,
            type: dbAccount.type as "bank" | "credit" | "loan",
            lastFour: dbAccount.account_number ? dbAccount.account_number.slice(-4) : undefined,
            createdAt: new Date(dbAccount.created_at)
          }));

          setAccounts(transformedAccounts);
        } else {
          console.error('Failed to load accounts:', response.status);
          setError('Failed to load accounts');
        }
      } catch (error) {
        console.error('Error loading accounts:', error);
        setError('Error loading accounts');
      } finally {
        setLoading(false);
      }
    };

    loadAccounts();
  }, [clientId, session?.access_token]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown when pressing Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleAccountSelect = (account: Account) => {
    onSelect(account);
    setIsOpen(false);
  };

  const handleToggle = () => {
    if (!disabled && !loading) {
      setIsOpen(!isOpen);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if ((event.key === 'Enter' || event.key === ' ') && !disabled && !loading) {
      event.preventDefault();
      handleToggle();
    }
  };

  // Get icon for account type
  const getAccountTypeIcon = (type: string) => {
    switch (type) {
      case 'credit_card':
      case 'credit':
        return <CreditCard className="w-4 h-4" />;
      case 'loan':
        return <Banknote className="w-4 h-4" />;
      case 'bank':
      case 'savings':
      case 'investment':
      default:
        return <Building2 className="w-4 h-4" />;
    }
  };

  // Get account type label
  const getAccountTypeLabel = (type: string) => {
    switch (type) {
      case 'credit_card':
      case 'credit':
        return 'Credit';
      case 'loan':
        return 'Loan';
      case 'savings':
        return 'Savings';
      case 'investment':
        return 'Investment';
      case 'bank':
      default:
        return 'Bank';
    }
  };

  // Get account type color classes
  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'credit_card':
      case 'credit':
        return 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/20';
      case 'loan':
        return 'text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-900/20';
      case 'savings':
        return 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20';
      case 'investment':
        return 'text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/20';
      case 'bank':
      default:
        return 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20';
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        disabled={disabled || loading}
        className={`w-full px-3 py-2 text-left bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed ${
          isOpen ? 'ring-2 ring-blue-500 border-blue-500' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {loading ? (
              <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
            ) : selectedAccount ? (
              <>
                {getAccountTypeIcon(selectedAccount.type)}
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {selectedAccount.name}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${getAccountTypeColor(selectedAccount.type)}`}>
                  {getAccountTypeLabel(selectedAccount.type)}
                </span>
              </>
            ) : (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {error ? 'Error loading accounts' : placeholder}
              </span>
            )}
          </div>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-auto">
          {loading ? (
            <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
              Loading accounts...
            </div>
          ) : error ? (
            <div className="px-3 py-2 text-sm text-red-500 dark:text-red-400">
              {error}
            </div>
          ) : accounts.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
              No accounts found. Create an account first.
            </div>
          ) : (
            <div className="py-1">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => handleAccountSelect(account)}
                  className={`w-full px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-700 ${
                    selectedAccountId === account.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getAccountTypeIcon(account.type)}
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {account.name}
                        </span>
                        {account.lastFour && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            **** {account.lastFour}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${getAccountTypeColor(account.type)}`}>
                      {getAccountTypeLabel(account.type)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
} 