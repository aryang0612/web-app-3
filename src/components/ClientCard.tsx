'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  Eye, 
  Settings, 
  BarChart3, 
  Users, 
  FileText, 
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  MoreHorizontal,
  Calendar,
  TrendingUp,
  TrendingDown,
  Building,
  CreditCard,
  PiggyBank,
  Sparkles,
  Activity,
  Zap
} from 'lucide-react';
import { Client } from '../lib/types';

interface ClientCardProps {
  client: Client;
  onClick?: () => void;
  onUploadClick?: () => void;
  onViewClick?: () => void;
  onSettingsClick?: () => void;
  onAnalyticsClick?: () => void;
  className?: string;
}

interface ClientStats {
  files: number;
  transactions: number;
  overdue: number;
  reconciled: number;
  totalSpend: number;
  lastActivity: string;
  status: 'active' | 'needs_review' | 'inactive';
}

export default function ClientCard({ 
  client, 
  onClick, 
  onUploadClick, 
  onViewClick, 
  onSettingsClick, 
  onAnalyticsClick,
  className = ''
}: ClientCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Calculate client stats
  const getClientStats = (): ClientStats => {
    const totalFiles = client.ledgers.length;
    const totalTransactions = client.ledgers.reduce((sum, l) => sum + l.transactions.length, 0);
    const reconciledTransactions = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.filter(t => t.isReconciled).length, 0);
    const totalSpend = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.reduce((s, t) => s + (t.amount < 0 ? Math.abs(t.amount) : 0), 0), 0);
    
    // Calculate overdue items (transactions older than 30 days without reconciliation)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const overdueTransactions = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.filter(t => 
        !t.isReconciled && new Date(t.date) < thirtyDaysAgo
      ).length, 0);

    // Determine status based on activity
    const lastActivity = client.ledgers.length > 0 
      ? new Date(Math.max(...client.ledgers.map(l => new Date(l.uploadedAt).getTime())))
      : new Date(client.createdAt);
    
    const daysSinceActivity = Math.floor((Date.now() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    let status: 'active' | 'needs_review' | 'inactive' = 'active';
    if (daysSinceActivity > 90) status = 'inactive';
    else if (overdueTransactions > 0 || daysSinceActivity > 30) status = 'needs_review';

    return {
      files: totalFiles,
      transactions: totalTransactions,
      overdue: overdueTransactions,
      reconciled: reconciledTransactions,
      totalSpend,
      lastActivity: lastActivity.toLocaleDateString(),
      status
    };
  };

  const stats = getClientStats();

  // Generate client tags based on data
  const getClientTags = () => {
    const tags = [];
    
    // Business type based on transaction patterns
    if (stats.totalSpend > 100000) tags.push('Enterprise');
    else if (stats.totalSpend > 50000) tags.push('SMB');
    else tags.push('Startup');
    
    // Activity level
    if (stats.status === 'active') tags.push('Active');
    if (stats.files > 5) tags.push('High Volume');
    if (stats.reconciled / stats.transactions > 0.8) tags.push('Well Organized');
    
    return tags;
  };

  const tags = getClientTags();

  // Get account type icons
  const getAccountTypeIcon = (type: string) => {
    switch (type) {
      case 'checking': return <Building className="w-4 h-4" />;
      case 'savings': return <PiggyBank className="w-4 h-4" />;
      case 'credit card': return <CreditCard className="w-4 h-4" />;
      default: return <Building className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'needs_review': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'inactive': return 'bg-slate-100 text-slate-700 dark:bg-black/30 dark:text-slate-400 border-slate-200 dark:border-slate-800';
      default: return 'bg-slate-100 text-slate-700 dark:bg-black/30 dark:text-slate-400 border-slate-200 dark:border-slate-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'needs_review': return <AlertCircle className="w-4 h-4" />;
      case 'inactive': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{ 
        scale: 1.02,
        y: -4,
        transition: { duration: 0.2, ease: "easeOut" }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`relative group bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-3xl p-6 shadow-lg border border-white/20 dark:border-gray-800/50 hover:shadow-2xl hover:border-purple-200/50 dark:hover:border-purple-800/50 transition-all duration-300 cursor-pointer ${className}`}
      onClick={onClick}
      style={{
        boxShadow: isHovered 
          ? '0 20px 40px rgba(139, 92, 246, 0.15), 0 8px 16px rgba(0, 0, 0, 0.1)' 
          : '0 4px 20px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.06)'
      }}
    >
      {/* Animated background gradient */}
      <div className={`absolute inset-0 rounded-3xl transition-opacity duration-500 ${
        isHovered 
          ? 'opacity-100 bg-gradient-to-br from-purple-50/30 via-blue-50/20 to-indigo-50/30 dark:from-purple-900/10 dark:via-blue-900/5 dark:to-indigo-900/10' 
          : 'opacity-0'
      }`} />

      {/* Subtle border glow on hover */}
      <div className={`absolute inset-0 rounded-3xl transition-opacity duration-300 ${
        isHovered 
          ? 'opacity-100 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-indigo-500/20' 
          : 'opacity-0'
      }`} />

      {/* Client Header */}
      <div className="relative flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-3">
            <motion.div 
              className="w-14 h-14 bg-gradient-to-br from-purple-500 via-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              {client.name.charAt(0).toUpperCase()}
            </motion.div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mb-1">
                {client.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                {client.email}
              </p>
            </div>
          </div>
          
          {/* Status Badge */}
          <motion.div 
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold border ${getStatusColor(stats.status)}`}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            {getStatusIcon(stats.status)}
            {stats.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </motion.div>
        </div>

        {/* Quick Actions Menu */}
        <div className="relative">
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              setShowQuickActions(!showQuickActions);
            }}
            className="p-2 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-800/80 transition-colors backdrop-blur-sm"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <MoreHorizontal className="w-5 h-5 text-gray-400" />
          </motion.button>

          <AnimatePresence>
            {showQuickActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-52 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 z-10"
              >
                <div className="p-2 space-y-1">
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUploadClick?.();
                      setShowQuickActions(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-xl transition-colors"
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Upload className="w-4 h-4 text-purple-600" />
                    Upload File
                  </motion.button>
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewClick?.();
                      setShowQuickActions(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors"
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Eye className="w-4 h-4 text-blue-600" />
                    View Details
                  </motion.button>
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAnalyticsClick?.();
                      setShowQuickActions(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-xl transition-colors"
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <BarChart3 className="w-4 h-4 text-green-600" />
                    Analytics
                  </motion.button>
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSettingsClick?.();
                      setShowQuickActions(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors"
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Settings className="w-4 h-4 text-gray-600" />
                    Settings
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Client Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag, index) => (
            <motion.span
              key={index}
              className="px-3 py-1 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-full font-semibold border border-purple-200/50 dark:border-purple-800/50"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              {tag}
            </motion.span>
          ))}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div 
          className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-200/50 dark:border-blue-800/50"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">{stats.files}</span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Files</div>
        </motion.div>
        
        <motion.div 
          className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-200/50 dark:border-green-800/50"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">{stats.transactions}</span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Transactions</div>
        </motion.div>
        
        <motion.div 
          className="text-center p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-2xl border border-emerald-200/50 dark:border-emerald-800/50"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">{stats.reconciled}</span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Reconciled</div>
        </motion.div>
        
        <motion.div 
          className="text-center p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl border border-amber-200/50 dark:border-amber-800/50"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">{stats.overdue}</span>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Overdue</div>
        </motion.div>
      </div>

      {/* Financial Summary */}
      <motion.div 
        className="mb-6 p-4 bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 dark:from-purple-900/20 dark:via-blue-900/10 dark:to-indigo-900/20 rounded-2xl border border-purple-200/50 dark:border-purple-800/50"
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Spend</span>
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {formatCurrency(stats.totalSpend)}
          </span>
        </div>
      </motion.div>

      {/* Account Types Preview */}
      {client.ledgers.length > 0 && (
        <div className="mb-6">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">Account Types</div>
          <div className="flex gap-2">
            {Array.from(new Set(client.ledgers.map(l => l.account.type))).slice(0, 3).map((type, index) => (
              <motion.div 
                key={index} 
                className="flex items-center gap-2 px-3 py-2 bg-gray-100/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                {getAccountTypeIcon(type)}
                <span className="text-xs text-gray-600 dark:text-gray-400 capitalize font-medium">
                  {type.replace('_', ' ')}
                </span>
              </motion.div>
            ))}
            {client.ledgers.length > 3 && (
              <motion.div 
                className="flex items-center px-3 py-2 bg-gray-100/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                  +{client.ledgers.length - 3} more
                </span>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Last Activity */}
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span className="font-medium">Last activity: {stats.lastActivity}</span>
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>{Math.floor((Date.now() - new Date(client.lastUpdated).getTime()) / (1000 * 60 * 60 * 24))}d ago</span>
        </div>
      </div>

      {/* Hover Actions Overlay */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/5 dark:bg-white/5 rounded-3xl flex items-center justify-center backdrop-blur-sm"
          >
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onUploadClick?.();
                }}
                className="p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                title="Upload File"
              >
                <Upload className="w-6 h-6 text-purple-600" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onViewClick?.();
                }}
                className="p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                title="View Details"
              >
                <Eye className="w-6 h-6 text-blue-600" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onAnalyticsClick?.();
                }}
                className="p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                title="Analytics"
              >
                <BarChart3 className="w-6 h-6 text-green-600" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
} 