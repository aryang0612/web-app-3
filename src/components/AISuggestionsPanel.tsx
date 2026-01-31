'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  AlertCircle, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  CheckCircle,
  ArrowRight,
  Zap,
  Target,
  Award,
  Lightbulb,
  Calendar,
  DollarSign,
  Users,
  BarChart3,
  Brain,
  Activity,
  Star
} from 'lucide-react';
import { Client } from '../lib/types';

interface AISuggestionsPanelProps {
  clients: Client[];
  className?: string;
}

interface Suggestion {
  id: string;
  type: 'action' | 'insight' | 'warning' | 'opportunity';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action?: string;
  clientId?: string;
  icon: React.ReactNode;
  impact?: string;
  estimatedTime?: string;
  color: string;
  gradient: string;
}

export default function AISuggestionsPanel({ clients, className = '' }: AISuggestionsPanelProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);

  // Generate AI suggestions based on client data
  const generateSuggestions = (): Suggestion[] => {
    const allSuggestions: Suggestion[] = [];

    // Calculate overall stats
    const totalClients = clients.length;
    const totalFiles = clients.reduce((sum, c) => sum + c.ledgers.length, 0);
    const totalTransactions = clients.reduce((sum, c) => 
      sum + c.ledgers.reduce((s, l) => s + l.transactions.length, 0), 0);
    
    // Clients with missing files
    const clientsWithNoFiles = clients.filter(c => c.ledgers.length === 0);
    if (clientsWithNoFiles.length > 0) {
      allSuggestions.push({
        id: 'missing-files',
        type: 'action',
        title: `Upload files for ${clientsWithNoFiles.length} client${clientsWithNoFiles.length > 1 ? 's' : ''}`,
        description: `${clientsWithNoFiles.slice(0, 3).map(c => c.name).join(', ')}${clientsWithNoFiles.length > 3 ? ' and others' : ''} have no files uploaded`,
        priority: 'high',
        action: 'Upload files',
        icon: <FileText className="w-5 h-5 text-blue-600" />,
        impact: 'High',
        estimatedTime: '5-10 min per client',
        color: 'blue',
        gradient: 'from-blue-500 to-cyan-500'
      });
    }

    // Clients with unreconciled transactions
    const clientsWithUnreconciled = clients.filter(client => {
      const stats = getClientStats(client);
      return stats.transactions > 0 && stats.reconciled < stats.transactions;
    });

    if (clientsWithUnreconciled.length > 0) {
      const totalUnreconciled = clientsWithUnreconciled.reduce((sum, c) => {
        const stats = getClientStats(c);
        return sum + (stats.transactions - stats.reconciled);
      }, 0);

      allSuggestions.push({
        id: 'unreconciled-transactions',
        type: 'action',
        title: `${totalUnreconciled} unreconciled transactions`,
        description: `${clientsWithUnreconciled.length} client${clientsWithUnreconciled.length > 1 ? 's' : ''} need reconciliation`,
        priority: 'high',
        action: 'Reconcile now',
        icon: <TrendingDown className="w-5 h-5 text-red-600" />,
        impact: 'High',
        estimatedTime: '15-30 min',
        color: 'red',
        gradient: 'from-red-500 to-pink-500'
      });
    }

    // Overdue items
    const clientsWithOverdue = clients.filter(client => {
      const stats = getClientStats(client);
      return stats.overdue > 0;
    });

    if (clientsWithOverdue.length > 0) {
      const totalOverdue = clientsWithOverdue.reduce((sum, c) => {
        const stats = getClientStats(c);
        return sum + stats.overdue;
      }, 0);

      allSuggestions.push({
        id: 'overdue-items',
        type: 'warning',
        title: `${totalOverdue} overdue items`,
        description: `${clientsWithOverdue.length} client${clientsWithOverdue.length > 1 ? 's' : ''} have overdue transactions`,
        priority: 'high',
        action: 'Review overdue',
        icon: <AlertCircle className="w-5 h-5 text-amber-600" />,
        impact: 'High',
        estimatedTime: '10-20 min',
        color: 'amber',
        gradient: 'from-amber-500 to-orange-500'
      });
    }

    // Inactive clients
    const inactiveClients = clients.filter(client => {
      const lastActivity = new Date(client.lastUpdated);
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      return lastActivity < ninetyDaysAgo;
    });

    if (inactiveClients.length > 0) {
      allSuggestions.push({
        id: 'inactive-clients',
        type: 'insight',
        title: `${inactiveClients.length} inactive client${inactiveClients.length > 1 ? 's' : ''}`,
        description: 'Consider reaching out to re-engage',
        priority: 'medium',
        action: 'Contact clients',
        icon: <Users className="w-5 h-5 text-slate-600" />,
        impact: 'Medium',
        estimatedTime: '30-60 min',
        color: 'slate',
        gradient: 'from-slate-500 to-gray-500'
      });
    }

    // Performance insights
    if (totalClients > 0) {
      const avgFilesPerClient = totalFiles / totalClients;
      const avgTransactionsPerClient = totalTransactions / totalClients;

      if (avgFilesPerClient < 2) {
        allSuggestions.push({
          id: 'low-file-count',
          type: 'insight',
          title: 'Low file upload rate',
          description: `Average of ${avgFilesPerClient.toFixed(1)} files per client`,
          priority: 'medium',
          action: 'Encourage uploads',
          icon: <TrendingUp className="w-5 h-5 text-emerald-600" />,
          impact: 'Medium',
          estimatedTime: '5 min',
          color: 'emerald',
          gradient: 'from-emerald-500 to-teal-500'
        });
      }

      if (avgTransactionsPerClient > 100) {
        allSuggestions.push({
          id: 'high-volume',
          type: 'opportunity',
          title: 'High transaction volume',
          description: `Average of ${avgTransactionsPerClient.toFixed(0)} transactions per client`,
          priority: 'low',
          action: 'Review efficiency',
          icon: <BarChart3 className="w-5 h-5 text-purple-600" />,
          impact: 'Low',
          estimatedTime: '15 min',
          color: 'purple',
          gradient: 'from-purple-500 to-indigo-500'
        });
      }
    }

    // Time-based suggestions
    const now = new Date();
    const dayOfWeek = now.getDay();
    const hour = now.getHours();

    if (dayOfWeek === 1 && hour < 12) { // Monday morning
      allSuggestions.push({
        id: 'weekly-review',
        type: 'action',
        title: 'Weekly client review',
        description: 'Start your week with a comprehensive client review',
        priority: 'medium',
        action: 'Start review',
        icon: <Calendar className="w-5 h-5 text-indigo-600" />,
        impact: 'Medium',
        estimatedTime: '45-60 min',
        color: 'indigo',
        gradient: 'from-indigo-500 to-blue-500'
      });
    }

    if (dayOfWeek === 5 && hour > 14) { // Friday afternoon
      allSuggestions.push({
        id: 'weekend-prep',
        type: 'insight',
        title: 'Weekend preparation',
        description: 'Prepare for next week by reviewing pending items',
        priority: 'medium',
        action: 'Prepare',
        icon: <Target className="w-5 h-5 text-orange-600" />,
        impact: 'Medium',
        estimatedTime: '20-30 min',
        color: 'orange',
        gradient: 'from-orange-500 to-red-500'
      });
    }

    // Sort by priority and return top suggestions
    return allSuggestions
      .sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      })
      .slice(0, 6);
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

    return {
      files: totalFiles,
      transactions: totalTransactions,
      overdue: overdueTransactions,
      reconciled: reconciledTransactions
    };
  };

  // Update suggestions when clients change
  useEffect(() => {
    const newSuggestions = generateSuggestions();
    setSuggestions(newSuggestions);
  }, [clients]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20';
      case 'medium': return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20';
      case 'low': return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800';
    }
  };

  const handleSuggestionClick = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion);
    // Here you would implement the actual action
    console.log('Executing suggestion:', suggestion);
  };

  if (suggestions.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl border border-white/20 dark:border-gray-700/50 shadow-lg p-6 ${className}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            All caught up!
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            No AI suggestions at the moment. Your clients are well managed.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl border border-white/20 dark:border-gray-700/50 shadow-lg ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/20 dark:border-gray-700/50">
        <div className="flex items-center gap-4">
          <motion.div 
            className="w-12 h-12 bg-gradient-to-br from-purple-500 via-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ duration: 0.2 }}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI Insights</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Smart recommendations for your workflow</p>
          </div>
        </div>
        
        <motion.button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-2 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-700/80 transition-colors backdrop-blur-sm"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowRight className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
        </motion.button>
      </div>

      {/* Suggestions List */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-6 space-y-4">
              {suggestions.map((suggestion, index) => (
                <motion.div
                  key={suggestion.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                  className={`group relative p-4 rounded-2xl border border-white/30 dark:border-gray-600/30 cursor-pointer hover:shadow-xl transition-all duration-300 backdrop-blur-sm ${
                    suggestion.type === 'action' ? 'bg-blue-50/80 dark:bg-blue-900/20' :
                    suggestion.type === 'warning' ? 'bg-amber-50/80 dark:bg-amber-900/20' :
                    suggestion.type === 'insight' ? 'bg-purple-50/80 dark:bg-purple-900/20' :
                    'bg-emerald-50/80 dark:bg-emerald-900/20'
                  }`}
                  onClick={() => handleSuggestionClick(suggestion)}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Gradient border effect */}
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${suggestion.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  
                  <div className="relative flex items-start gap-4">
                    <motion.div 
                      className={`flex-shrink-0 w-12 h-12 bg-gradient-to-br ${suggestion.gradient} rounded-xl flex items-center justify-center shadow-lg`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      {suggestion.icon}
                    </motion.div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                          {suggestion.title}
                        </h4>
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getPriorityColor(suggestion.priority)}`}>
                          {suggestion.priority.toUpperCase()}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
                        {suggestion.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        {suggestion.impact && (
                          <div className="flex items-center gap-2">
                            <Zap className="w-3 h-3 text-purple-500" />
                            <span className="font-medium">Impact: {suggestion.impact}</span>
                          </div>
                        )}
                        {suggestion.estimatedTime && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-blue-500" />
                            <span className="font-medium">{suggestion.estimatedTime}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {suggestion.action && (
                      <motion.div 
                        className="flex-shrink-0"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <button className={`px-4 py-2 bg-gradient-to-r ${suggestion.gradient} text-white text-xs font-semibold rounded-xl hover:shadow-lg transition-all duration-300`}>
                          {suggestion.action}
                        </button>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Suggestion Detail Modal */}
      <AnimatePresence>
        {selectedSuggestion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedSuggestion(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full shadow-2xl border border-white/20 dark:border-gray-700/50"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-6">
                <motion.div 
                  className={`w-16 h-16 bg-gradient-to-br ${selectedSuggestion.gradient} rounded-2xl flex items-center justify-center shadow-lg`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.2 }}
                >
                  {selectedSuggestion.icon}
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                    {selectedSuggestion.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedSuggestion.description}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between p-3 bg-gray-50/80 dark:bg-gray-700/50 rounded-xl">
                  <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Priority</span>
                  <span className={`text-sm font-bold ${getPriorityColor(selectedSuggestion.priority)}`}>
                    {selectedSuggestion.priority.toUpperCase()}
                  </span>
                </div>
                
                {selectedSuggestion.impact && (
                  <div className="flex items-center justify-between p-3 bg-gray-50/80 dark:bg-gray-700/50 rounded-xl">
                    <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Impact</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      {selectedSuggestion.impact}
                    </span>
                  </div>
                )}
                
                {selectedSuggestion.estimatedTime && (
                  <div className="flex items-center justify-between p-3 bg-gray-50/80 dark:bg-gray-700/50 rounded-xl">
                    <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Estimated Time</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      {selectedSuggestion.estimatedTime}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex gap-3">
                <motion.button
                  onClick={() => {
                    console.log('Execute suggestion:', selectedSuggestion);
                    setSelectedSuggestion(null);
                  }}
                  className={`flex-1 px-6 py-3 bg-gradient-to-r ${selectedSuggestion.gradient} text-white rounded-2xl font-semibold hover:shadow-lg transition-all duration-300`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Execute Action
                </motion.button>
                <motion.button
                  onClick={() => setSelectedSuggestion(null)}
                  className="px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Dismiss
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
} 