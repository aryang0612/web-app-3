'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Building2,
  CreditCard,
  PiggyBank,
  TrendingUp,
  Plus,
  CheckCircle,
  XCircle,
  Landmark,
  Wallet
} from 'lucide-react';

interface Account {
  id: string;
  name: string;
  type: string;
  bank_name?: string;
  account_number?: string;
  is_active: boolean;
  balance?: number;
}

interface AccountsOverviewProps {
  accounts: Account[];
  onAddAccount?: () => void;
  className?: string;
}

const AccountsOverview: React.FC<AccountsOverviewProps> = ({ 
  accounts, 
  onAddAccount,
  className = "" 
}) => {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'bank' | 'credit' | 'savings'>('all');

  const getBankLogo = (bankName?: string) => {
    if (!bankName) return null;
    const bankLower = bankName.toLowerCase();
    if (bankLower.includes('royal bank') || bankLower.includes('rbc')) {
      return { src: '/rbc-logo.svg', size: 'w-16 h-16' };
    }
    if (bankLower.includes('td') || bankLower.includes('canada trust')) {
      return { src: '/td-logo.png', size: 'w-14 h-14' };
    }
    return null;
  };

  const getAccountIcon = (type: string, bankName?: string) => {
    const bankLogo = getBankLogo(bankName);
    if (bankLogo) {
      return (
        <img 
          src={bankLogo.src} 
          alt={bankName || 'Bank logo'} 
          className={`${bankLogo.size} object-contain`}
        />
      );
    }
    
    switch (type.toLowerCase()) {
      case 'bank':
      case 'checking':
        return <Landmark className="w-5 h-5 text-blue-500" />;
      case 'credit_card':
      case 'credit':
        return <CreditCard className="w-5 h-5 text-teal-500" />;
      case 'savings':
        return <PiggyBank className="w-5 h-5 text-green-500" />;
      case 'investment':
        return <TrendingUp className="w-5 h-5 text-yellow-500" />;
      default:
        return <Wallet className="w-5 h-5 text-gray-500" />;
    }
  };

  const getAccountTypeLabel = (type: string) => {
    switch (type.toLowerCase()) {
      case 'credit_card':
      case 'credit':
        return 'Credit Card';
      case 'bank':
      case 'checking':
        return 'Bank Account';
      case 'savings':
        return 'Savings';
      case 'investment':
        return 'Investment';
      default:
        return type;
    }
  };

  const filteredAccounts = filter === 'all' 
    ? accounts 
    : accounts.filter(acc => {
        if (filter === 'bank') return acc.type.toLowerCase() === 'bank' || acc.type.toLowerCase() === 'checking';
        if (filter === 'credit') return acc.type.toLowerCase().includes('credit');
        if (filter === 'savings') return acc.type.toLowerCase() === 'savings';
        return true;
      });

  const formatCurrency = (amount?: number) => {
    if (amount === undefined) return '—';
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 
            className="text-2xl font-light text-gray-900 dark:text-white"
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            Linked Accounts
          </h2>
          <p 
            className="text-sm font-light text-gray-500 dark:text-gray-400 mt-1"
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            Manage your bank accounts and credit cards
          </p>
        </div>
        {onAddAccount && (
          <button
            onClick={onAddAccount}
            className="flex items-center gap-2 px-4 py-2 bg-teal-300 dark:bg-teal-200 text-green-800 dark:text-green-800 rounded-xl font-light hover:bg-teal-400 dark:hover:bg-teal-100 transition-colors shadow-sm"
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All Accounts' },
          { id: 'bank', label: 'Bank' },
          { id: 'credit', label: 'Credit Cards' },
          { id: 'savings', label: 'Savings' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-4 py-2 rounded-lg font-light text-sm transition-colors ${
              filter === tab.id
                ? 'bg-teal-100 dark:bg-teal-900/30 text-green-800 dark:text-green-300'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Accounts Grid */}
      {filteredAccounts.length === 0 ? (
        <div 
          className="backdrop-blur-xl rounded-2xl p-12 border shadow-lg text-center"
          style={{ 
            backgroundColor: 'var(--theme-bg-primary)',
            borderColor: 'var(--theme-border)'
          }}
        >
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-gray-400" />
          </div>
          <h3 
            className="text-lg font-light text-gray-900 dark:text-white mb-2"
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            No accounts found
          </h3>
          <p 
            className="font-light text-gray-500 dark:text-gray-400 mb-6"
            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
          >
            {filter === 'all' 
              ? 'Get started by linking your first bank account or credit card'
              : `No ${filter} accounts found`
            }
          </p>
          {onAddAccount && (
            <button
              onClick={onAddAccount}
              className="inline-flex items-center gap-2 px-4 py-2 bg-teal-300 dark:bg-teal-200 text-green-800 dark:text-green-800 rounded-xl font-light hover:bg-teal-400 dark:hover:bg-teal-100 transition-colors"
              style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
            >
              <Plus className="w-4 h-4" />
              <span>Add Account</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((account) => (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => {
                if (account.is_active) {
                  router.push(`/accounts/${account.id}`);
                }
              }}
              className={`
                backdrop-blur-xl rounded-xl p-5 border shadow-md hover:shadow-lg
                transition-all duration-300 cursor-pointer group
                ${account.is_active 
                  ? 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 hover:border-teal-300 dark:hover:border-teal-600' 
                  : 'bg-gray-50 dark:bg-zinc-900/50 border-gray-200 dark:border-zinc-800 opacity-75 cursor-not-allowed'
                }
              `}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg flex items-center justify-center ${
                    account.is_active 
                      ? 'bg-teal-100 dark:bg-teal-900/30' 
                      : 'bg-gray-100 dark:bg-gray-800'
                  }`}>
                    {getAccountIcon(account.type, account.bank_name)}
                  </div>
                  <div>
                    <h3 
                      className="font-light text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {account.name}
                    </h3>
                    <p 
                      className="text-xs font-light text-gray-500 dark:text-gray-400"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {getAccountTypeLabel(account.type)}
                    </p>
                  </div>
                </div>
                {account.is_active ? (
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                )}
              </div>

              <div className="space-y-2">
                {account.bank_name && (
                  <div 
                    className="flex items-center gap-2 text-sm font-light"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    <Building2 className="w-4 h-4 text-gray-400 dark:text-gray-300" />
                    <span className="text-gray-600 dark:text-gray-300">
                      {account.bank_name}
                    </span>
                  </div>
                )}
                {account.account_number && (
                  <div 
                    className="text-sm font-light text-gray-500 dark:text-gray-400"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    •••• {account.account_number.slice(-4)}
                  </div>
                )}
                {account.balance !== undefined && (
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <div 
                      className="text-xs font-light text-gray-500 dark:text-gray-400 mb-1"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      Balance
                    </div>
                    <div 
                      className="text-lg font-light text-gray-900 dark:text-white"
                      style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                    >
                      {formatCurrency(account.balance)}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AccountsOverview;
