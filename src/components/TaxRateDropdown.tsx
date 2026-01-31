'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';

interface TaxRateDropdownProps {
  currentTaxCode?: string;
  currentTaxRate?: number;
  onSelect: (taxCode: string) => void;
  availableTaxCodes: string[];
  className?: string;
}

export default function TaxRateDropdown({ 
  currentTaxCode,
  currentTaxRate,
  onSelect, 
  availableTaxCodes,
  className = ""
}: TaxRateDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter tax codes based on search term
  const filteredTaxCodes = useMemo(() => {
    // Filter out "Tax Exempt (0%)" since we add it manually at the top
    const taxCodesWithoutExempt = availableTaxCodes.filter(taxCode => 
      taxCode !== 'Tax Exempt (0%)'
    );
    
    if (!searchTerm) return taxCodesWithoutExempt;
    return taxCodesWithoutExempt.filter(taxCode => 
      taxCode.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, availableTaxCodes]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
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
            prev < filteredTaxCodes.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setHighlightedIndex(prev => 
            prev > 0 ? prev - 1 : filteredTaxCodes.length - 1
          );
          break;
        case 'Enter':
          event.preventDefault();
          if (filteredTaxCodes[highlightedIndex]) {
            handleSelect(filteredTaxCodes[highlightedIndex]);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          setSearchTerm('');
          break;
      }
    };
  
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, highlightedIndex, filteredTaxCodes]);

  // Reset highlighted index when search changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchTerm]);

  // Reset search term when dropdown closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
    }
  }, [isOpen]);

  const handleSelect = (taxCode: string) => {
    onSelect(taxCode);
    setIsOpen(false);
    setSearchTerm('');
    setHighlightedIndex(0);
  };

  const handleInputClick = () => {
    if (!isOpen) {
      setIsOpen(true);
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  // Extract rate from tax code for display
  const extractRateFromTaxCode = (taxCode: string): string => {
    const match = taxCode.match(/\((\d+(?:\.\d+)?)%\)/);
    return match ? match[1] : '0';
  };

  // Get display value
  const getDisplayValue = (): string => {
    if (currentTaxCode) {
      return currentTaxCode;
    }
    if (currentTaxRate !== undefined) {
      return `${currentTaxRate}%`;
    }
    return '';
  };

  const displayValue = getDisplayValue();

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className="w-full px-2 py-1 rounded border border-slate-300 bg-white text-slate-900 text-xs focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 cursor-pointer dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
        onClick={handleInputClick}
      >
        {isOpen ? (
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsOpen(true);
            }}
            placeholder="Search tax rates..."
            className="w-full outline-none bg-transparent dark:bg-gray-700 dark:text-gray-200 text-xs"
            autoFocus
          />
        ) : (
          <div className="flex items-center justify-between">
            <span 
              className={`${displayValue ? "text-slate-900 dark:text-gray-200" : "text-slate-400 dark:text-gray-500"} truncate flex-1 mr-1 text-xs`}
              title={displayValue || "Select tax rate..."}
            >
              {displayValue || "—"}
            </span>
            <svg className="w-3 h-3 text-slate-400 dark:text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        )}
      </div>

      {isOpen && (
        <div 
          className="absolute z-[100] w-max min-w-[200px] mt-1 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto"
          style={{ right: 0 }}
        >
          {/* Add "No Tax" option */}
          <div
            className={`px-3 py-2 cursor-pointer text-xs transition-colors ${
              highlightedIndex === -1 
                ? 'bg-slate-100 text-slate-900 dark:bg-gray-700 dark:text-gray-200' 
                : 'text-slate-700 hover:bg-slate-50 dark:text-gray-200 dark:hover:bg-gray-700'
            }`}
            onClick={() => handleSelect('Tax Exempt (0%)')}
            onMouseEnter={() => setHighlightedIndex(-1)}
          >
            <div className="font-medium">Tax Exempt (0%)</div>
          </div>
          
          {filteredTaxCodes.length > 0 ? (
            filteredTaxCodes.map((taxCode, index) => (
              <div
                key={taxCode}
                className={`px-3 py-2 cursor-pointer text-xs transition-colors ${
                  index === highlightedIndex 
                    ? 'bg-slate-100 text-slate-900 dark:bg-gray-700 dark:text-gray-200' 
                    : 'text-slate-700 hover:bg-slate-50 dark:text-gray-200 dark:hover:bg-gray-700'
                }`}
                onClick={() => handleSelect(taxCode)}
                onMouseEnter={() => setHighlightedIndex(index)}
                title={taxCode}
              >
                <div className="font-medium break-words">{taxCode}</div>
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-xs text-slate-500 dark:text-gray-400">
              No tax rates found for "{searchTerm}"
            </div>
          )}
        </div>
      )}
    </div>
  );
} 