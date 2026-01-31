'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { PROVINCES } from '../data/provinces';

interface ProvinceSelectorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function ProvinceSelector({ 
  value, 
  onChange, 
  placeholder = "Select province...",
  className = "",
  debug = false // Add debug prop for development
}: ProvinceSelectorProps & { debug?: boolean }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionsContainerRef = useRef<HTMLDivElement>(null);

  // Debug logging
  useEffect(() => {
    if (debug) {
      console.log('🔍 ProvinceSelector Debug:', {
        value,
        provincesCount: PROVINCES.length,
        selectedProvince: PROVINCES.find(province => province.code === value),
        isOpen,
        query,
        onChangeType: typeof onChange,
        valueType: typeof value
      });
    }
  }, [value, isOpen, query, onChange, debug]);

  // Validate props on mount
  useEffect(() => {
    if (!onChange || typeof onChange !== 'function') {
      console.error('❌ ProvinceSelector: Invalid onChange prop:', onChange);
    }
    
    if (!value || typeof value !== 'string') {
      console.error('❌ ProvinceSelector: Invalid value prop:', value);
    }
    
    // Validate that the current value exists in provinces
    const isValidValue = PROVINCES.some(province => province.code === value);
    if (!isValidValue && value) {
      console.warn('⚠️ ProvinceSelector: Current value not found in provinces list:', value);
    }
  }, [onChange, value]);

  const filteredProvinces = query === ''
    ? PROVINCES
    : PROVINCES.filter((province) =>
        province.name.toLowerCase().includes(query.toLowerCase()) ||
        province.code.toLowerCase().includes(query.toLowerCase())
      );

  const selectedProvince = PROVINCES.find(province => province.code === value);

  const handleOpen = () => {
    console.log('🔍 ProvinceSelector: Opening dropdown');
    setIsOpen(true);
    setFocusedIndex(-1);
    
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
        console.log('🔍 ProvinceSelector: Search input focused');
      }
    }, 100);
  };

  const handleClose = () => {
    console.log('🔍 ProvinceSelector: Closing dropdown');
    setIsOpen(false);
    setQuery('');
    setFocusedIndex(-1);
  };

  const handleSelect = (selectedValue: string, event?: React.MouseEvent) => {
    // Prevent event bubbling
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    console.log('🔍 ProvinceSelector: Selecting province:', selectedValue);
    console.log('🔍 ProvinceSelector: Previous value was:', value);
    
    // Validate the selected value
    const isValidProvince = PROVINCES.some(province => province.code === selectedValue);
    if (!isValidProvince) {
      console.error('❌ ProvinceSelector: Invalid province code:', selectedValue);
      return;
    }
    
    // Don't call onChange if the value hasn't actually changed
    if (selectedValue === value) {
      console.log('ℹ️ ProvinceSelector: Value unchanged, skipping onChange call');
      handleClose();
      return;
    }
    
    try {
      console.log('🔄 ProvinceSelector: Calling onChange with:', selectedValue);
      onChange(selectedValue);
      console.log('✅ ProvinceSelector: Province changed successfully to:', selectedValue);
    } catch (error) {
      console.error('❌ ProvinceSelector: Error calling onChange:', error);
    }
    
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
        break;
      case 'ArrowDown':
        event.preventDefault();
        setFocusedIndex(prev => 
          prev < filteredProvinces.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setFocusedIndex(prev => 
          prev > 0 ? prev - 1 : filteredProvinces.length - 1
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < filteredProvinces.length) {
          handleSelect(filteredProvinces[focusedIndex].code);
        }
        break;
    }
  };

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        buttonRef.current && 
        !buttonRef.current.contains(event.target as Node) &&
        optionsContainerRef.current &&
        !optionsContainerRef.current.contains(event.target as Node)
      ) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Validate props
  if (!onChange || typeof onChange !== 'function') {
    console.error('❌ ProvinceSelector: Invalid onChange prop:', onChange);
    return (
      <div className={`relative w-full ${className}`}>
        <div className="flex items-center justify-between w-full p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
          <span className="text-red-700 dark:text-red-300">Error: Invalid onChange prop</span>
        </div>
      </div>
    );
  }

  if (!value || typeof value !== 'string') {
    console.error('❌ ProvinceSelector: Invalid value prop:', value);
    return (
      <div className={`relative w-full ${className}`}>
        <div className="flex items-center justify-between w-full p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
          <span className="text-red-700 dark:text-red-300">Error: Invalid value prop</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${className}`}>
      <button
        type="button"
        ref={buttonRef}
        className="flex items-center justify-between w-full p-3 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-lg shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-purple-500"
        onClick={() => (isOpen ? handleClose() : handleOpen())}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="block truncate text-slate-800 dark:text-gray-200">
          {selectedProvince ? selectedProvince.name : placeholder}
        </span>
        <ChevronDown className={`ml-2 h-5 w-5 text-slate-400 dark:text-gray-500 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute mt-1 w-full bg-white dark:bg-gray-800 rounded-lg border border-slate-200 dark:border-gray-700 shadow-lg z-50 overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-gray-700">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                ref={searchInputRef}
                className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                placeholder="Search provinces..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          </div>

          <div
            ref={optionsContainerRef}
            className="max-h-60 overflow-y-auto"
            role="listbox"
          >
            {filteredProvinces.length === 0 ? (
              <div className="px-4 py-2 text-sm text-slate-500 dark:text-gray-400">
                No provinces found
              </div>
            ) : (
              filteredProvinces.map((province, index) => (
                <button
                  key={province.code}
                  data-index={index}
                  className={`flex items-center w-full px-4 py-2 text-left hover:bg-slate-50 dark:hover:bg-gray-700 ${
                    focusedIndex === index ? 'bg-slate-50 dark:bg-gray-700' : ''
                  } ${
                    province.code === value ? 'text-purple-600 dark:text-purple-400 font-medium' : 'text-slate-800 dark:text-gray-200'
                  }`}
                  onClick={(e) => handleSelect(province.code, e)}
                  onMouseDown={(e) => e.preventDefault()} // Prevent focus issues
                  role="option"
                  aria-selected={province.code === value}
                >
                  <span className="flex items-center space-x-2 flex-1">
                    <span className="w-6 h-6 flex items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/50">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                        {province.code}
                      </span>
                    </span>
                    <span className="truncate">{province.name}</span>
                  </span>
                  {province.code === value && (
                    <Check className="h-4 w-4 text-purple-600 dark:text-purple-400 ml-2" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
} 