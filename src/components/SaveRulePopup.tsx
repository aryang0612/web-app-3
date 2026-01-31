'use client';

import React, { useState, useEffect } from 'react';
import { ChartOfAccounts } from '../lib/chartOfAccounts';

interface SaveRulePopupProps {
  isOpen: boolean;
  transaction: {
    id: string;
    description: string;
    accountCode: string;
  };
  onSave: (keyword: string, accountCode: string, matchType: 'contains' | 'fuzzy' | 'regex' | 'exact') => Promise<void>;
  onCancel: () => void;
  chartOfAccounts: ChartOfAccounts;
  onRuleApplied?: (keyword: string, accountCode: string, matchType: 'contains' | 'fuzzy' | 'regex' | 'exact') => void;
}

export default function SaveRulePopup({ 
  isOpen, 
  transaction, 
  onSave, 
  onCancel,
  chartOfAccounts,
  onRuleApplied
}: SaveRulePopupProps) {
  const [keyword, setKeyword] = useState('');
  const [matchType, setMatchType] = useState<'contains' | 'fuzzy' | 'regex' | 'exact'>('contains');
  const [isSaving, setIsSaving] = useState(false);
  const [existingRule, setExistingRule] = useState<any>(null);
  const [isCheckingRule, setIsCheckingRule] = useState(false);

  // Auto-suggest keyword from transaction description
  React.useEffect(() => {
    if (isOpen && transaction) {
      // Extract merchant name using the same logic as the main table
      const extractMerchantName = (description: string): string => {
        // Convert to uppercase for consistent comparison
        let cleaned = description.toUpperCase().trim();
        
        // Extract merchant name from common patterns
        // Pattern: "DEBIT CARD PURCHASE, MERCHANT NAME" -> extract "MERCHANT NAME"
        if (cleaned.includes(', ')) {
          const parts = cleaned.split(', ');
          if (parts.length >= 2) {
            // Take everything after the first comma
            cleaned = parts.slice(1).join(', ');
          }
        }
        
        // Pattern: "CREDIT CARD PURCHASE, MERCHANT NAME" -> extract "MERCHANT NAME"
        if (cleaned.startsWith('CREDIT CARD PURCHASE, ')) {
          cleaned = cleaned.replace('CREDIT CARD PURCHASE, ', '');
        }
        
        // Pattern: "DEBIT CARD PURCHASE, MERCHANT NAME" -> extract "MERCHANT NAME"
        if (cleaned.startsWith('DEBIT CARD PURCHASE, ')) {
          cleaned = cleaned.replace('DEBIT CARD PURCHASE, ', '');
        }
        
        // Pattern: "ONLINE PURCHASE, MERCHANT NAME" -> extract "MERCHANT NAME"
        if (cleaned.startsWith('ONLINE PURCHASE, ')) {
          cleaned = cleaned.replace('ONLINE PURCHASE, ', '');
        }
        
        // Pattern: "POS PURCHASE, MERCHANT NAME" -> extract "MERCHANT NAME"
        if (cleaned.startsWith('POS PURCHASE, ')) {
          cleaned = cleaned.replace('POS PURCHASE, ', '');
        }
        
        // Remove common transaction metadata patterns
        cleaned = cleaned
          // Remove trailing numbers/codes (like "13824", "98765")
          .replace(/\s+\d{3,}$/g, '')
          // Remove common location codes (CA, ON, AB, etc.)
          .replace(/\s+(CA|ON|AB|BC|QC|MB|SK|NS|NB|PE|NL|YT|NT|NU)$/g, '')
          // Remove phone numbers and reference codes
          .replace(/\s+\d{3}-\d{3}-\d{4}/g, '')
          .replace(/\s+\d{10,}/g, '')
          // Remove common payment indicators
          .replace(/\s+(PAYMENT|PAY|BILL|BILLING)$/g, '')
          // Remove location/address patterns
          .replace(/\s+#\d+/g, '') // Remove location numbers like "#34"
          .replace(/\s+\d+\s+[A-Z\s]+$/g, '') // Remove addresses like "4617 BEECH HILL"
          // Remove trailing single letters/numbers
          .replace(/\s+[A-Z]$/g, '')
          .replace(/\s+\d$/g, '')
          .trim();
        
        return cleaned.toLowerCase();
      };
      
      const merchantName = extractMerchantName(transaction.description);
      
      // Use the merchant name as the keyword, or fall back to a cleaned version of the description
      const suggestedKeyword = merchantName || transaction.description
        .replace(/[0-9\-\*\#]+/g, '') // Remove numbers and special chars
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      
      setKeyword(suggestedKeyword);
      setExistingRule(null);
    }
  }, [isOpen, transaction]);

  // Check for existing rule when keyword changes
  useEffect(() => {
    const checkExistingRule = async () => {
      if (!keyword.trim() || !isOpen) return;
      
      setIsCheckingRule(true);
      try {
        const { getSupabaseClient } = await import('../lib/supabase');
        const supabase = getSupabaseClient();
        
        if (!supabase) {
          setExistingRule(null);
          return;
        }

        const { data: existingRules } = await supabase
          .from('user_categorization_rules')
          .select('*')
          .eq('keyword', keyword.toLowerCase())
          .eq('is_active', true);

        if (existingRules && existingRules.length > 0) {
          const exactMatch = existingRules.find((rule: any) => 
            rule.category_code === transaction.accountCode && rule.match_type === matchType
          );
          
          if (exactMatch) {
            setExistingRule({ ...exactMatch, action: 'exists' });
          } else {
            const conflictingRule = existingRules[0];
            setExistingRule({ ...conflictingRule, action: 'conflict' });
          }
        } else {
          setExistingRule(null);
        }
      } catch (error) {
        console.error('Error checking existing rule:', error);
        setExistingRule(null);
      } finally {
        setIsCheckingRule(false);
      }
    };

    const timeoutId = setTimeout(checkExistingRule, 500); // Debounce
    return () => clearTimeout(timeoutId);
  }, [keyword, matchType, transaction.accountCode, isOpen]);

  const handleSave = async () => {
    if (!keyword.trim()) return;
    
    setIsSaving(true);
    try {
      await onSave(keyword.trim(), transaction.accountCode, matchType);
      if (typeof onRuleApplied === 'function') {
        onRuleApplied(keyword.trim(), transaction.accountCode, matchType);
      }
      onCancel(); // Close popup on success
    } catch (error) {
      console.error('Failed to save rule:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getAccountName = (accountCode: string): string => {
    const account = chartOfAccounts.getAccount(accountCode);
    return account ? account.name : 'Unknown Account';
  };

  const getExistingRuleMessage = () => {
    if (!existingRule) return null;
    
    if (existingRule.action === 'exists') {
      return (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-blue-800">
              Rule already exists for "{keyword}" → {getAccountName(existingRule.category_code)}
            </span>
          </div>
          <p className="text-xs text-blue-600 mt-1">
            This will update the existing rule's usage count.
          </p>
        </div>
      );
    }
    
    if (existingRule.action === 'conflict') {
      return (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-sm text-yellow-800">
              Rule exists for "{keyword}" but with different category
            </span>
          </div>
          <p className="text-xs text-yellow-600 mt-1">
            Current: {getAccountName(existingRule.category_code)} | New: {getAccountName(transaction.accountCode)}
          </p>
          <p className="text-xs text-yellow-600">
            This will replace the existing rule.
          </p>
        </div>
      );
    }
    
    return null;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                💬 Save Categorization Rule?
              </h3>
              <p className="text-sm text-gray-600">
                Remember this for similar transactions in the future
              </p>
            </div>
          </div>

          <div className="mb-4">
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <div className="text-xs text-gray-500 mb-1">Transaction</div>
              <div className="text-sm font-medium text-gray-900 truncate">
                {transaction.description}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                → {transaction.accountCode} - {getAccountName(transaction.accountCode)}
              </div>
            </div>

            {/* Existing Rule Warning */}
            {getExistingRuleMessage()}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Keyword to match
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Modify the transaction description to create your keyword rule"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                  {isCheckingRule && (
                    <div className="absolute right-3 top-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Future transactions containing this keyword will be automatically categorized. Common prefixes like "Debit Card Purchase," are automatically removed. You can modify the description to make it more specific or general.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Matching type
                </label>
                <select
                  value={matchType}
                  onChange={(e) => setMatchType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  <option value="contains">Contains (recommended)</option>
                  <option value="exact">Exact match</option>
                  <option value="fuzzy">Fuzzy match</option>
                  <option value="regex">Regular expression</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {matchType === 'contains' && 'Matches if the transaction description contains your keyword'}
                  {matchType === 'exact' && 'Matches only if the description is exactly your keyword'}
                  {matchType === 'fuzzy' && 'Matches similar descriptions (70% word match)'}
                  {matchType === 'regex' && 'Advanced: Use regular expression patterns'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              No, thanks
            </button>
            <button
              onClick={handleSave}
              disabled={!keyword.trim() || isSaving}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving ? 'Saving...' : 
               existingRule?.action === 'conflict' ? 'Yes, replace rule' :
               existingRule?.action === 'exists' ? 'Yes, update rule' :
               'Yes, save rule'
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 