'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Upload, 
  Download, 
  Settings, 
  BarChart3, 
  FileText, 
  DollarSign,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Users,
  Building,
  CreditCard,
  PiggyBank,
  Edit,
  Share2,
  MoreVertical,
  ArrowRight,
  Plus,
  Eye,
  EyeOff,
  Tag,
  ExternalLink,
  Filter,
  PieChart,
  Activity,
  Zap,
  Target,
  Award,
  Lightbulb,
  Star,
  ChevronRight,
  ChevronDown,
  Minus,
  RefreshCw,
  Lock,
  Unlock,
  Mail,
  Phone,
  MapPin,
  Globe,
  Briefcase,
  Shield,
  Database,
  Cpu,
  HardDrive,
  Cloud,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Heart,
  HeartOff,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  MessageSquare,
  Send,
  Paperclip,
  Image,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  Trash2,
  Archive,
  Copy,
  Scissors,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  Move,
  Grid,
  List,
  Layout,
  Sidebar,
  SidebarClose,
  Menu,
  Search,
  SearchX,
  FilterX,
  SortAsc,
  SortDesc,
  Hash,
  Percent,
  DollarSign as DollarSignIcon,
  Euro,
  // Pound, // Invalid import
  // Yen, // Invalid import
  Bitcoin,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  BarChart,
  LineChart,
  ScatterChart,
  PieChart as PieChartIcon,
  // DonutChart, // Invalid import
  AreaChart,
  // CandlestickChart, // Invalid import
  // RadarChart, // Invalid import
  // PolarAreaChart, // Invalid import
  // BubbleChart, // Invalid import
  // DoughnutChart, // Invalid import
  // FunnelChart, // Invalid import
  // GaugeChart, // Invalid import
  // HeatmapChart, // Invalid import
  // HistogramChart, // Invalid import
  // BoxPlotChart, // Invalid import
  // ViolinChart, // Invalid import
  // TreeMapChart, // Invalid import
  // SunburstChart, // Invalid import
  // SankeyChart, // Invalid import
  // ChordChart, // Invalid import
  // ForceChart, // Invalid import
  // PackChart, // Invalid import
  // PartitionChart, // Invalid import
  // StackChart, // Invalid import
  // TreemapChart, // Invalid import
  // VoronoiChart, // Invalid import
  // ZoomChart, // Invalid import
  // BrushChart, // Invalid import
  // CrosshairChart, // Invalid import
  // TooltipChart, // Invalid import
  // LegendChart, // Invalid import
  // AxisChart, // Invalid import
  // GridChart, // Invalid import
  // ReferenceLineChart, // Invalid import
  // AnnotationChart, // Invalid import
  // LabelChart, // Invalid import
  // MarkerChart, // Invalid import
  // PointChart, // Invalid import
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon,
  BarChart as BarChartIcon,
  ScatterChart as ScatterChartIcon,
  PieChart as PieChartIcon2,
  // DonutChart as DonutChartIcon, // Invalid import
  // CandlestickChart as CandlestickChartIcon, // Invalid import
  // RadarChart as RadarChartIcon, // Invalid import
  // PolarAreaChart as PolarAreaChartIcon, // Invalid import
  // BubbleChart as BubbleChartIcon, // Invalid import
  // DoughnutChart as DoughnutChartIcon, // Invalid import
  // FunnelChart as FunnelChartIcon, // Invalid import
  // GaugeChart as GaugeChartIcon, // Invalid import
  // HeatmapChart as HeatmapChartIcon, // Invalid import
  // HistogramChart as HistogramChartIcon, // Invalid import
  // BoxPlotChart as BoxPlotChartIcon, // Invalid import
  // ViolinChart as ViolinChartIcon, // Invalid import
  // TreeMapChart as TreeMapChartIcon, // Invalid import
  // SunburstChart as SunburstChartIcon, // Invalid import
  // SankeyChart as SankeyChartIcon, // Invalid import
  // ChordChart as ChordChartIcon, // Invalid import
  // ForceChart as ForceChartIcon, // Invalid import
  // PackChart as PackChartIcon, // Invalid import
  // PartitionChart as PartitionChartIcon, // Invalid import
  // StackChart as StackChartIcon, // Invalid import
  // TreemapChart as TreemapChartIcon, // Invalid import
  // VoronoiChart as VoronoiChartIcon, // Invalid import
  // ZoomChart as ZoomChartIcon, // Invalid import
  // BrushChart as BrushChartIcon, // Invalid import
  // CrosshairChart as CrosshairChartIcon, // Invalid import
  // TooltipChart as TooltipChartIcon, // Invalid import
  // LegendChart as LegendChartIcon, // Invalid import
  // AxisChart as AxisChartIcon, // Invalid import
  // GridChart as GridChartIcon, // Invalid import
  // ReferenceLineChart as ReferenceLineChartIcon, // Invalid import
  // AnnotationChart as AnnotationChartIcon, // Invalid import
  // LabelChart as LabelChartIcon, // Invalid import
  // MarkerChart as MarkerChartIcon, // Invalid import
  // PointChart as PointChartIcon // Invalid import
} from 'lucide-react';
import { Client, LedgerFile, Transaction } from '../lib/types';

interface ClientDetailDrawerProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onUploadClick?: () => void;
  onEditClick?: () => void;
  onAnalyticsClick?: () => void;
  onSwitchClient?: (clientId: string) => void;
  onViewFullLedger?: () => void;
  onJumpToReconciliation?: () => void;
  onJumpToFullPage?: () => void;
}

export default function ClientDetailDrawer({ 
  client, 
  isOpen, 
  onClose, 
  onUploadClick, 
  onEditClick, 
  onAnalyticsClick,
  onSwitchClient,
  onViewFullLedger,
  onJumpToReconciliation,
  onJumpToFullPage
}: ClientDetailDrawerProps) {
  const [activeSection, setActiveSection] = useState<'info' | 'ledger' | 'files' | 'transactions' | 'insights'>('info');
  const [showReconciledOnly, setShowReconciledOnly] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  if (!client) return null;

  // Calculate client stats
  const getClientStats = () => {
    const totalFiles = client.ledgers.length;
    const totalTransactions = client.ledgers.reduce((sum, l) => sum + l.transactions.length, 0);
    const reconciledTransactions = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.filter(t => t.isReconciled).length, 0);
    const totalSpend = client.ledgers.reduce((sum, l) => 
      sum + l.transactions.reduce((s, t) => s + (t.amount < 0 ? Math.abs(t.amount) : 0), 0), 0);
    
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
      totalFiles,
      totalTransactions,
      reconciledTransactions,
      unreconciledTransactions: totalTransactions - reconciledTransactions,
      totalSpend,
      overdueTransactions,
      lastActivity,
      reconciliationRate: totalTransactions > 0 ? (reconciledTransactions / totalTransactions) * 100 : 0
    };
  };

  const stats = getClientStats();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getClientTags = () => {
    const tags = [];
    if (stats.reconciliationRate >= 90) tags.push({ label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' });
    if (stats.overdueTransactions > 0) tags.push({ label: 'Needs Review', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' });
    if (stats.unreconciledTransactions > 0) tags.push({ label: 'Needs Reconciliation', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' });
    if (stats.totalFiles === 0) tags.push({ label: 'No Files', color: 'bg-gray-100 text-gray-800 dark:bg-black/30 dark:text-gray-400' });
    if (stats.reconciliationRate >= 95) tags.push({ label: 'High Priority', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' });
    return tags;
  };

  const getAIInsights = () => {
    const insights = [];
    
    if (stats.totalFiles === 0) {
      insights.push({
        type: 'warning',
        icon: <FileText className="w-4 h-4" />,
        title: 'No files uploaded',
        description: 'Upload bank statements to get started with reconciliation'
      });
    }
    
    if (stats.overdueTransactions > 0) {
      insights.push({
        type: 'alert',
        icon: <AlertCircle className="w-4 h-4" />,
        title: `${stats.overdueTransactions} overdue transactions`,
        description: 'Transactions older than 30 days need attention'
      });
    }
    
    if (stats.unreconciledTransactions > 0) {
      insights.push({
        type: 'info',
        icon: <RefreshCw className="w-4 h-4" />,
        title: `${stats.unreconciledTransactions} unreconciled transactions`,
        description: 'Complete reconciliation to improve accuracy'
      });
    }
    
    if (stats.reconciliationRate >= 90) {
      insights.push({
        type: 'success',
        icon: <CheckCircle className="w-4 h-4" />,
        title: 'Excellent reconciliation rate',
        description: `${stats.reconciliationRate.toFixed(1)}% of transactions are reconciled`
      });
    }
    
    return insights;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setIsUploading(true);
      // Simulate upload
      setTimeout(() => {
        setIsUploading(false);
        if (onUploadClick) onUploadClick();
      }, 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white dark:bg-black shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white truncate max-w-xs">
                    {client.name}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                    {client.email}
                  </p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-8">
                
                {/* (1) Client Info Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-purple-600" />
                      Client Information
                    </h3>
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Name</span>
                      <span className="font-medium text-gray-900 dark:text-white">{client.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Email</span>
                      <span className="font-medium text-gray-900 dark:text-white">{client.email}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Created</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatDate(new Date(client.createdAt))}
                      </span>
                    </div>
                    
                    {/* Tags */}
                    <div className="pt-2">
                      <span className="text-gray-600 dark:text-gray-400 text-sm">Tags</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {getClientTags().map((tag, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${tag.color}`}
                          >
                            {tag.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => onSwitchClient?.(client.id)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Switch to this Client
                  </button>
                </section>

                {/* (2) Ledger Access Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <FileText className="w-5 h-5 text-blue-600" />
                      Ledger Access
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowReconciledOnly(!showReconciledOnly)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                          showReconciledOnly 
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {showReconciledOnly ? 'Reconciled' : 'All'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 space-y-4">
                    {client.ledgers.length > 0 ? (
                      <>
                        <div className="space-y-3">
                          {client.ledgers.slice(0, 3).map(ledger => (
                            <div key={ledger.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-xl">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                                  <Building className="w-4 h-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                                    {ledger.account.name}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {ledger.transactions.length} transactions
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {formatDate(new Date(ledger.uploadedAt))}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <button
                          onClick={onViewFullLedger}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Full Ledger
                        </button>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">No ledger files uploaded yet</p>
                      </div>
                    )}
                  </div>
                </section>

                {/* (3) File Upload + Docs Section */}
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Upload className="w-5 h-5 text-green-600" />
                    File Upload & Documents
                  </h3>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 space-y-4">
                    {/* Drag & Drop Zone */}
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-purple-400 dark:hover:border-purple-500 transition-colors">
                      <input
                        type="file"
                        multiple
                        accept=".csv,.pdf,.xlsx,.xls"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                      />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                          {isUploading ? 'Uploading...' : 'Drag & drop files here or click to browse'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          Supports CSV, PDF, Excel files
                        </p>
                      </label>
                    </div>
                    
                    {/* File List */}
                    {client.ledgers.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-900 dark:text-white">Uploaded Files</h4>
                        {client.ledgers.map(ledger => (
                          <div key={ledger.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                                <FileText className="w-4 h-4 text-green-600" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white text-sm">
                                  {ledger.fileName || 'Bank Statement'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {formatDate(new Date(ledger.uploadedAt))} • {ledger.transactions.length} transactions
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={onJumpToReconciliation}
                              className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
                              title="Jump to reconciliation"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* (4) Transactions Summary Section */}
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Transactions Summary
                  </h3>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 space-y-6">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white dark:bg-gray-700 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                          {stats.totalFiles}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Total Files</div>
                      </div>
                      <div className="bg-white dark:bg-gray-700 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                          {stats.totalTransactions}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Total Transactions</div>
                      </div>
                      <div className="bg-white dark:bg-gray-700 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {stats.reconciledTransactions}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Reconciled</div>
                      </div>
                      <div className="bg-white dark:bg-gray-700 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {stats.unreconciledTransactions}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Unreconciled</div>
                      </div>
                    </div>
                    
                    {/* Pie Chart Visualization */}
                    <div className="bg-white dark:bg-gray-700 rounded-xl p-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-4 text-center">
                        Reconciliation Status
                      </h4>
                      <div className="flex items-center justify-center">
                        <div className="relative w-32 h-32">
                          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 32 32">
                            <circle
                              cx="16"
                              cy="16"
                              r="14"
                              fill="none"
                              stroke="#e5e7eb"
                              strokeWidth="2"
                            />
                            <circle
                              cx="16"
                              cy="16"
                              r="14"
                              fill="none"
                              stroke="#10b981"
                              strokeWidth="2"
                              strokeDasharray={`${(stats.reconciliationRate / 100) * 88} 88`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {stats.reconciliationRate.toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-center gap-4 mt-4">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Reconciled</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Unreconciled</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* (5) AI Insights Section */}
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    AI Insights
                  </h3>
                  
                  <div className="space-y-3">
                    {getAIInsights().map((insight, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-xl border-l-4 ${
                          insight.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-400' :
                          insight.type === 'alert' ? 'bg-red-50 dark:bg-red-900/20 border-red-400' :
                          insight.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border-green-400' :
                          'bg-blue-50 dark:bg-blue-900/20 border-blue-400'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${
                            insight.type === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                            insight.type === 'alert' ? 'bg-red-100 dark:bg-red-900/30' :
                            insight.type === 'success' ? 'bg-green-100 dark:bg-green-900/30' :
                            'bg-blue-100 dark:bg-blue-900/30'
                          }`}>
                            {insight.icon}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                              {insight.title}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {insight.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>

            {/* (6) Action Buttons (always visible at bottom) */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-black">
              <div className="flex gap-3">
                <button
                  onClick={onUploadClick}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload New File
                </button>
                
                <button
                  onClick={onJumpToFullPage}
                  className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Full Client Page
                </button>
                
                <button
                  onClick={onClose}
                  className="px-4 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
} 