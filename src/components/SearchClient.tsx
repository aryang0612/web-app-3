'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, Clock, AlertCircle, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { Client } from '../lib/types';

interface SearchClientProps {
  clients: Client[];
  onSearch: (query: string, filters: string[]) => void;
  placeholder?: string;
  className?: string;
}

interface SearchSuggestion {
  type: 'recent' | 'missing_files' | 'unreconciled' | 'overdue' | 'client';
  title: string;
  subtitle: string;
  clientId?: string;
  action?: string;
  icon: React.ReactNode;
}

export default function SearchClient({ 
  clients, 
  onSearch, 
  placeholder = "Search by name, email, tag...",
  className = ''
}: SearchClientProps) {
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const availableFilters = [
    { id: 'active', label: 'Active', icon: <CheckCircle className="w-4 h-4" /> },
    { id: 'needs_review', label: 'Needs Review', icon: <AlertCircle className="w-4 h-4" /> },
    { id: 'missing_files', label: 'Files Missing', icon: <Clock className="w-4 h-4" /> },
    { id: 'unreconciled', label: 'Unreconciled', icon: <TrendingDown className="w-4 h-4" /> },
    { id: 'overdue', label: 'Overdue', icon: <AlertCircle className="w-4 h-4" /> },
    { id: 'high_volume', label: 'High Volume', icon: <TrendingUp className="w-4 h-4" /> }
  ];

  // Generate search suggestions
  const generateSuggestions = (searchQuery: string): SearchSuggestion[] => {
    if (!searchQuery.trim()) {
      // Show recent activity and recommendations when search is empty
      const recentSuggestions: SearchSuggestion[] = [];
      
      // Recently accessed clients (last 7 days)
      const recentClients = clients
        .filter(client => {
          const lastActivity = new Date(client.lastUpdated);
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          return lastActivity > sevenDaysAgo;
        })
        .slice(0, 3);
      
      recentClients.forEach(client => {
        const stats = getClientStats(client);
        recentSuggestions.push({
          type: 'recent',
          title: client.name,
          subtitle: `Last active ${stats.lastActivity}`,
          clientId: client.id,
          action: 'View client',
          icon: <Clock className="w-4 h-4 text-blue-500" />
        });
      });

      // Clients with missing files
      const clientsWithMissingFiles = clients.filter(client => {
        const stats = getClientStats(client);
        return stats.files === 0;
      }).slice(0, 2);

      clientsWithMissingFiles.forEach(client => {
        recentSuggestions.push({
          type: 'missing_files',
          title: client.name,
          subtitle: 'No files uploaded',
          clientId: client.id,
          action: 'Upload files',
          icon: <AlertCircle className="w-4 h-4 text-yellow-500" />
        });
      });

      // Clients with unreconciled transactions
      const clientsWithUnreconciled = clients.filter(client => {
        const stats = getClientStats(client);
        return stats.transactions > 0 && stats.reconciled < stats.transactions;
      }).slice(0, 2);

      clientsWithUnreconciled.forEach(client => {
        const stats = getClientStats(client);
        recentSuggestions.push({
          type: 'unreconciled',
          title: client.name,
          subtitle: `${stats.transactions - stats.reconciled} unreconciled transactions`,
          clientId: client.id,
          action: 'Reconcile now',
          icon: <TrendingDown className="w-4 h-4 text-red-500" />
        });
      });

      return recentSuggestions;
    }

    // Filter clients based on search query
    const matchingClients = clients.filter(client => 
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return matchingClients.map(client => {
      const stats = getClientStats(client);
      let subtitle = `${stats.files} files, ${stats.transactions} transactions`;
      
      if (stats.files === 0) {
        subtitle = 'No files uploaded';
      } else if (stats.overdue > 0) {
        subtitle = `${stats.overdue} overdue items`;
      } else if (stats.reconciled < stats.transactions) {
        subtitle = `${stats.transactions - stats.reconciled} unreconciled transactions`;
      }

      return {
        type: 'client',
        title: client.name,
        subtitle,
        clientId: client.id,
        action: 'View details',
        icon: <CheckCircle className="w-4 h-4 text-green-500" />
      };
    });
  };

  // Calculate client stats (same as in ClientCard)
  const getClientStats = (client: Client) => {
    const totalFiles = client.ledgers.length;
    const totalTransactions = client.ledgers.reduce((sum, l) => sum + l.transactions.length, 0);
    const reconciledTransactions = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.filter(t => t.isReconciled).length, 0);
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const overdueTransactions = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.filter(t => 
        !t.isReconciled && new Date(t.date) < thirtyDaysAgo
      ).length, 0);

    const lastActivity = client.ledgers.length > 0 
      ? new Date(Math.max(...client.ledgers.map(l => new Date(l.uploadedAt).getTime())))
      : new Date(client.createdAt);

    return {
      files: totalFiles,
      transactions: totalTransactions,
      overdue: overdueTransactions,
      reconciled: reconciledTransactions,
      lastActivity: lastActivity.toLocaleDateString()
    };
  };

  // Update suggestions when query changes
  useEffect(() => {
    const newSuggestions = generateSuggestions(query);
    setSuggestions(newSuggestions);
    setShowSuggestions(newSuggestions.length > 0 && isFocused);
  }, [query, clients, isFocused]);

  // Handle search
  const handleSearch = (searchQuery: string, filters: string[]) => {
    onSearch(searchQuery, filters);
  };

  // Handle filter toggle
  const toggleFilter = (filterId: string) => {
    const newFilters = activeFilters.includes(filterId)
      ? activeFilters.filter(f => f !== filterId)
      : [...activeFilters, filterId];
    
    setActiveFilters(newFilters);
    handleSearch(query, newFilters);
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.clientId) {
      // Navigate to client or trigger action
      console.log('Navigate to client:', suggestion.clientId, suggestion.action);
    }
    setShowSuggestions(false);
    setQuery('');
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    handleSearch(value, activeFilters);
  };

  // Handle focus/blur
  const handleFocus = () => {
    setIsFocused(true);
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      setIsFocused(false);
      setShowSuggestions(false);
    }, 150);
  };

  // Clear search
  const clearSearch = () => {
    setQuery('');
    setActiveFilters([]);
    handleSearch('', []);
    inputRef.current?.focus();
  };

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
          <Search className="w-5 h-5" />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
        />
        
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2 mt-4">
        {availableFilters.map(filter => (
          <button
            key={filter.id}
            onClick={() => toggleFilter(filter.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              activeFilters.includes(filter.id)
                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-700'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {filter.icon}
            {filter.label}
          </button>
        ))}
      </div>

      {/* Search Suggestions */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 max-h-96 overflow-y-auto"
          >
            <div className="p-2">
              {suggestions.length === 0 ? (
                <div className="px-4 py-3 text-gray-500 dark:text-gray-400 text-sm">
                  No results found
                </div>
              ) : (
                suggestions.map((suggestion, index) => (
                  <motion.button
                    key={`${suggestion.type}-${suggestion.clientId || index}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="flex-shrink-0">
                      {suggestion.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 dark:text-white truncate">
                        {suggestion.title}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {suggestion.subtitle}
                      </div>
                    </div>
                    {suggestion.action && (
                      <div className="flex-shrink-0 text-xs text-purple-600 dark:text-purple-400 font-medium">
                        {suggestion.action}
                      </div>
                    )}
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 