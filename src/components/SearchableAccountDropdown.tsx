'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';

interface Account {
  code: string;
  name: string;
}

interface SearchableAccountDropdownProps {
  currentValue: string;
  onSelect: (accountCode: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  forceOpen?: boolean;
  initialSearchTerm?: string;
  accounts: Account[];
  isLoadingAccounts: boolean;
  accountsInstance: any;
}

export default function SearchableAccountDropdown({ 
  currentValue, 
  onSelect, 
  placeholder = "Select account...", 
  autoFocus = false,
  forceOpen = false,
  initialSearchTerm = undefined,
  accounts,
  isLoadingAccounts,
  accountsInstance
}: SearchableAccountDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm !== undefined ? initialSearchTerm : '');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [hasUserTyped, setHasUserTyped] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter accounts based on search term
  const filteredAccounts = useMemo(() => {
    if (!searchTerm) return accounts;
    return accounts.filter(account => 
      account.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, accounts]);

  console.log('[Dropdown Debug] accounts:', accounts);
  console.log('[Dropdown Debug] filteredAccounts:', filteredAccounts, 'searchTerm:', searchTerm);
  console.log('[Dropdown Debug] isOpen:', isOpen);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
        setHasUserTyped(false); // Reset user typing flag when closing
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
  
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setHighlightedIndex(prev => 
            prev < filteredAccounts.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setHighlightedIndex(prev => 
            prev > 0 ? prev - 1 : filteredAccounts.length - 1
          );
          break;
        case 'Enter':
          event.preventDefault();
          if (filteredAccounts[highlightedIndex]) {
            handleSelect(filteredAccounts[highlightedIndex].code);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setIsOpen(false);
          setSearchTerm('');
          setHasUserTyped(false); // Reset user typing flag when escaping
          break;
      }
    };
  
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, highlightedIndex, filteredAccounts]);
  

  // Reset highlighted index when search changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchTerm]);

  // Reset search term when dropdown opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
    }
  }, [isOpen]);

  // Initialize search term when dropdown opens (only once)
  useEffect(() => {
    if (isOpen && currentValue && !searchTerm && !hasUserTyped) {
      const selectedAccount = accounts.find(acc => acc.code === currentValue);
      if (selectedAccount) {
        setSearchTerm(selectedAccount.name);
      }
    }
  }, [isOpen, currentValue, accounts, hasUserTyped]); // Added hasUserTyped to dependencies

  const handleSelect = (accountCode: string) => {
    onSelect(accountCode);
    setIsOpen(false);
    setSearchTerm('');
    setHighlightedIndex(0);
    setHasUserTyped(false); // Reset user typing flag when selecting
  };

  const handleInputClick = () => {
    if (!isOpen) {
      setIsOpen(true);
      setHasUserTyped(false); // Reset user typing flag when opening
      // Initialize search term with current value if it exists and dropdown is not already open
      if (currentValue && !searchTerm) {
        const selectedAccount = accounts.find(acc => acc.code === currentValue);
        if (selectedAccount) {
          setSearchTerm(selectedAccount.name);
        }
      }
      // Auto-focus the input when dropdown opens
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select(); // Select all text for easy replacement
        }
      }, 0);
    }
  };

  const selectedAccount = accounts.find(acc => acc.code === currentValue);

  useEffect(() => {
    if ((autoFocus || forceOpen) && isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus, forceOpen, isOpen]);

  // Open dropdown immediately if forceOpen is true
  useEffect(() => {
    if (forceOpen && !isOpen) setIsOpen(true);
  }, [forceOpen, isOpen]);

  // Prevent closing dropdown on input click or option click
  // (existing logic for closing on outside click is fine)
  if (isLoadingAccounts || !accountsInstance.isReady()) {
    return (
      <div className="flex items-center justify-center min-h-[200px] text-lg text-purple-600 font-semibold">
        Loading chart of accounts...
      </div>
    );
  }
  return (
    <div className="relative" ref={dropdownRef}>
      <div
        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus-within:ring-2 focus-within:ring-slate-500 focus-within:border-slate-500 cursor-pointer min-w-[200px] dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
        onClick={handleInputClick}
      >
        {isOpen ? (
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onFocus={() => setIsOpen(true)} // Open dropdown on focus
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setHasUserTyped(true);
              setIsOpen(true); // Open dropdown on change
            }}
            placeholder="Search accounts..."
            className="w-full outline-none bg-transparent dark:bg-gray-800 dark:text-gray-200"
            autoFocus={autoFocus}
          />
        ) : (
          <div className="flex items-center justify-between">
            <span 
              className={`${selectedAccount ? "text-slate-900 dark:text-gray-200" : "text-slate-500 dark:text-gray-400"} break-words flex-1 mr-2`}
              title={selectedAccount ? `${selectedAccount.code} - ${selectedAccount.name}` : placeholder}
            >
              {selectedAccount ? `${selectedAccount.code} - ${selectedAccount.name}` : placeholder}
            </span>
            <svg className="w-4 h-4 text-slate-400 dark:text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        )}
      </div>

      {isOpen && (
        <div 
          className="absolute z-[100] w-max min-w-[280px] mt-1 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          style={{ right: 0 }}
        >
          {filteredAccounts.length > 0 ? (
            filteredAccounts.map((account, index) => (
              <div
                key={account.code}
                className={`px-4 py-3 cursor-pointer transition-colors ${
                  index === highlightedIndex 
                    ? 'bg-blue-50 text-blue-900 dark:bg-blue-900/20 dark:text-blue-200' 
                    : 'text-slate-700 hover:bg-slate-50 dark:text-gray-200 dark:hover:bg-gray-700'
                }`}
                onClick={() => handleSelect(account.code)}
                onMouseEnter={() => setHighlightedIndex(index)}
                title={`${account.code} - ${account.name}`}
              >
                <div className="font-medium text-slate-900 dark:text-gray-200">
                  {account.name}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {account.code}
                </div>
              </div>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-slate-500 dark:text-gray-400">
              No accounts found for "{searchTerm}"
            </div>
          )}
        </div>
      )}
    </div>
  );
} 