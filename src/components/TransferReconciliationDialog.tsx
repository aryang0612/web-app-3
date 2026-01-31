'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  CheckCircle, 
  AlertCircle, 
  ArrowRightLeft, 
  Eye, 
  Edit2,
  Trash2,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Clock,
  DollarSign,
  Calendar,
  Building,
  CreditCard,
  PiggyBank,
  TrendingUp
} from 'lucide-react';
import { Transaction } from '../lib/types';
import { 
  TransferMatch, 
  TransferMatchingResult, 
  InternalAccount 
} from '../lib/transferMatchingEngine';
import { formatCurrency, formatDate } from '../lib/formatUtils';

// ============================================================================
// INTERFACES
// ============================================================================

interface TransferReconciliationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  transferResults: TransferMatchingResult;
  transactions: Transaction[];
  internalAccounts: InternalAccount[];
  onTransferUpdated: (matches: TransferMatch[]) => void;
  onTransactionUpdated: (id: string, updates: Partial<Transaction>) => void;
}

interface FilterOptions {
  status: 'all' | 'matched' | 'potential' | 'unmatched';
  confidence: 'all' | 'high' | 'medium' | 'low';
  transferType: 'all' | 'account_transfer' | 'e_transfer' | 'wire_transfer' | 'credit_card_payment' | 'investment_transfer';
  dateRange: 'all' | 'today' | 'week' | 'month';
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function TransferReconciliationDialog({
  isOpen,
  onClose,
  transferResults,
  transactions,
  internalAccounts,
  onTransferUpdated,
  onTransactionUpdated
}: TransferReconciliationDialogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterOptions>({
    status: 'all',
    confidence: 'all',
    transferType: 'all',
    dateRange: 'all'
  });
  const [selectedTab, setSelectedTab] = useState<'matches' | 'potential' | 'unmatched'>('matches');
  const [expandedMatch, setExpandedMatch] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [showCreateManual, setShowCreateManual] = useState(false);

  // State for manual transfer creation
  const [manualTransfer, setManualTransfer] = useState({
    sourceTransactionId: '',
    destinationTransactionId: '',
    transferType: 'account_transfer' as const,
    notes: ''
  });

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const filteredData = useMemo(() => {
    let matches = transferResults.matches;
    let potentialMatches = transferResults.potentialMatches;
    let unmatchedTransfers = transferResults.unmatchedTransfers;

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      matches = matches.filter(match => 
        match.sourceTransaction.description.toLowerCase().includes(searchLower) ||
        match.destinationTransaction.description.toLowerCase().includes(searchLower)
      );
      potentialMatches = potentialMatches.filter(match => 
        match.sourceTransaction.description.toLowerCase().includes(searchLower) ||
        match.destinationTransaction.description.toLowerCase().includes(searchLower)
      );
      unmatchedTransfers = unmatchedTransfers.filter(tx => 
        tx.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply confidence filter
    if (filters.confidence !== 'all') {
      const confidenceFilter = (match: TransferMatch) => {
        switch (filters.confidence) {
          case 'high': return match.matchConfidence >= 85;
          case 'medium': return match.matchConfidence >= 60 && match.matchConfidence < 85;
          case 'low': return match.matchConfidence < 60;
          default: return true;
        }
      };
      matches = matches.filter(confidenceFilter);
      potentialMatches = potentialMatches.filter(confidenceFilter);
    }

    // Apply transfer type filter
    if (filters.transferType !== 'all') {
      matches = matches.filter(match => match.transferType === filters.transferType);
      potentialMatches = potentialMatches.filter(match => match.transferType === filters.transferType);
    }

    // Apply date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filters.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
      }

      const dateFilter = (match: TransferMatch) => 
        new Date(match.transferDate) >= filterDate;
      
      matches = matches.filter(dateFilter);
      potentialMatches = potentialMatches.filter(dateFilter);
      unmatchedTransfers = unmatchedTransfers.filter(tx => 
        new Date(tx.date) >= filterDate
      );
    }

    return { matches, potentialMatches, unmatchedTransfers };
  }, [transferResults, searchTerm, filters]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleApproveMatch = (match: TransferMatch) => {
    // Update the match status and confidence
    const updatedMatch = {
      ...match,
      matchConfidence: Math.max(match.matchConfidence, 85),
      matchMethod: 'manual' as const
    };

    // Update the transactions to mark them as approved transfers
    onTransactionUpdated(match.sourceTransaction.id, {
      accountCode: '877',
      category: `Transfer to ${getAccountName(match.destinationTransaction)}`,
      isApproved: true
    });

    onTransactionUpdated(match.destinationTransaction.id, {
      accountCode: '877',
      category: `Transfer from ${getAccountName(match.sourceTransaction)}`,
      isApproved: true
    });

    // Notify parent component
    onTransferUpdated([updatedMatch]);
  };

  const handleRejectMatch = (match: TransferMatch) => {
    // Remove the match and revert transactions
    onTransactionUpdated(match.sourceTransaction.id, {
      accountCode: '',
      category: '',
      isApproved: false
    });

    onTransactionUpdated(match.destinationTransaction.id, {
      accountCode: '',
      category: '',
      isApproved: false
    });
  };

  const handleCreateManualTransfer = () => {
    if (!manualTransfer.sourceTransactionId || !manualTransfer.destinationTransactionId) {
      return;
    }

    const sourceTransaction = transactions.find(t => t.id === manualTransfer.sourceTransactionId);
    const destinationTransaction = transactions.find(t => t.id === manualTransfer.destinationTransactionId);

    if (!sourceTransaction || !destinationTransaction) {
      return;
    }

    const manualMatch: TransferMatch = {
      id: `manual-${Date.now()}`,
      sourceTransaction,
      destinationTransaction,
      matchConfidence: 100,
      matchMethod: 'manual',
      transferType: manualTransfer.transferType,
      transferAmount: Math.abs(sourceTransaction.amount),
      transferDate: sourceTransaction.date,
      fees: [],
      metadata: {
        amountDifference: Math.abs(Math.abs(sourceTransaction.amount) - Math.abs(destinationTransaction.amount)),
        dateDifference: Math.abs(
          new Date(sourceTransaction.date).getTime() - new Date(destinationTransaction.date).getTime()
        ) / (1000 * 60 * 60 * 24),
        descriptionSimilarity: 0.5,
        matchingCriteria: ['manual_match'],
        flags: ['manual_creation']
      }
    };

    handleApproveMatch(manualMatch);
    setShowCreateManual(false);
    setManualTransfer({
      sourceTransactionId: '',
      destinationTransactionId: '',
      transferType: 'account_transfer',
      notes: ''
    });
  };

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================

  const getAccountName = (transaction: Transaction) => {
    // Use a property that exists in the Transaction type or fallback to a default
    return transaction.source || 'Unknown Account';
  };

  const getAccountIcon = (accountName: string) => {
    const account = internalAccounts.find(a => a.accountName === accountName);
    if (!account) return <Building className="w-4 h-4" />;

    switch (account.accountType) {
      case 'checking': return <Building className="w-4 h-4" />;
      case 'savings': return <PiggyBank className="w-4 h-4" />;
      case 'credit_card': return <CreditCard className="w-4 h-4" />;
      case 'investment': return <TrendingUp className="w-4 h-4" />;
      default: return <Building className="w-4 h-4" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600 bg-green-100';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getTransferTypeColor = (type: string) => {
    switch (type) {
      case 'e_transfer': return 'text-blue-600 bg-blue-100';
      case 'wire_transfer': return 'text-purple-600 bg-purple-100';
      case 'credit_card_payment': return 'text-red-600 bg-red-100';
      case 'investment_transfer': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTransferTypeName = (type: string) => {
    switch (type) {
      case 'e_transfer': return 'E-Transfer';
      case 'wire_transfer': return 'Wire Transfer';
      case 'credit_card_payment': return 'Credit Card Payment';
      case 'investment_transfer': return 'Investment Transfer';
      default: return 'Account Transfer';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-black rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <ArrowRightLeft className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Transfer Reconciliation
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Review and confirm inter-account transfer matches
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/50 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {transferResults.stats.totalTransfers}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Transfers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {transferResults.stats.matchedPairs}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Matched Pairs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {transferResults.stats.highConfidenceMatches}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">High Confidence</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {transferResults.stats.requireManualReview}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Needs Review</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {transferResults.unmatchedTransfers.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Unmatched</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search transfers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2">
              <select
                value={filters.confidence}
                onChange={(e) => setFilters(prev => ({ ...prev, confidence: e.target.value as any }))}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Confidence</option>
                <option value="high">High (85%+)</option>
                <option value="medium">Medium (60-84%)</option>
                <option value="low">Low (&lt;60%)</option>
              </select>

              <select
                value={filters.transferType}
                onChange={(e) => setFilters(prev => ({ ...prev, transferType: e.target.value as any }))}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Types</option>
                <option value="e_transfer">E-Transfer</option>
                <option value="wire_transfer">Wire Transfer</option>
                <option value="credit_card_payment">Credit Card</option>
                <option value="investment_transfer">Investment</option>
                <option value="account_transfer">Account Transfer</option>
              </select>

              <button
                onClick={() => setShowCreateManual(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Manual Match</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-2 border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-4">
            {[
              { id: 'matches', label: 'Matched Pairs', count: filteredData.matches.length },
              { id: 'potential', label: 'Potential Matches', count: filteredData.potentialMatches.length },
              { id: 'unmatched', label: 'Unmatched', count: filteredData.unmatchedTransfers.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedTab === tab.id
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-300px)]">
          {selectedTab === 'matches' && (
            <div className="space-y-4">
              {filteredData.matches.map((match, index) => (
                <TransferMatchCard
                  key={match.id}
                  match={match}
                  isExpanded={expandedMatch === match.id}
                  onToggleExpanded={() => setExpandedMatch(expandedMatch === match.id ? null : match.id)}
                  onApprove={() => handleApproveMatch(match)}
                  onReject={() => handleRejectMatch(match)}
                  getAccountName={getAccountName}
                  getAccountIcon={getAccountIcon}
                  getConfidenceColor={getConfidenceColor}
                  getTransferTypeColor={getTransferTypeColor}
                  getTransferTypeName={getTransferTypeName}
                />
              ))}
              
              {filteredData.matches.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <ArrowRightLeft className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No matched transfers found</p>
                  <p className="text-sm">Try adjusting your filters or search terms</p>
                </div>
              )}
            </div>
          )}

          {selectedTab === 'potential' && (
            <div className="space-y-4">
              {filteredData.potentialMatches.map((match, index) => (
                <TransferMatchCard
                  key={match.id}
                  match={match}
                  isExpanded={expandedMatch === match.id}
                  onToggleExpanded={() => setExpandedMatch(expandedMatch === match.id ? null : match.id)}
                  onApprove={() => handleApproveMatch(match)}
                  onReject={() => handleRejectMatch(match)}
                  getAccountName={getAccountName}
                  getAccountIcon={getAccountIcon}
                  getConfidenceColor={getConfidenceColor}
                  getTransferTypeColor={getTransferTypeColor}
                  getTransferTypeName={getTransferTypeName}
                  isPotential={true}
                />
              ))}
              
              {filteredData.potentialMatches.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No potential matches found</p>
                  <p className="text-sm">All transfers have been processed</p>
                </div>
              )}
            </div>
          )}

          {selectedTab === 'unmatched' && (
            <div className="space-y-4">
              {filteredData.unmatchedTransfers.map((transaction, index) => (
                <UnmatchedTransferCard
                  key={transaction.id}
                  transaction={transaction}
                  getAccountName={getAccountName}
                  getAccountIcon={getAccountIcon}
                />
              ))}
              
              {filteredData.unmatchedTransfers.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No unmatched transfers</p>
                  <p className="text-sm">All transfers have been matched successfully</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Processing time: {transferResults.stats.processingTime}ms
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-6 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Apply all approved matches
                  onClose();
                }}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Transfer Creation Modal */}
      {showCreateManual && (
        <ManualTransferModal
          isOpen={showCreateManual}
          onClose={() => setShowCreateManual(false)}
          transactions={transactions}
          manualTransfer={manualTransfer}
          setManualTransfer={setManualTransfer}
          onConfirm={handleCreateManualTransfer}
        />
      )}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface TransferMatchCardProps {
  match: TransferMatch;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onApprove: () => void;
  onReject: () => void;
  getAccountName: (transaction: Transaction) => string;
  getAccountIcon: (accountName: string) => React.ReactNode;
  getConfidenceColor: (confidence: number) => string;
  getTransferTypeColor: (type: string) => string;
  getTransferTypeName: (type: string) => string;
  isPotential?: boolean;
}

function TransferMatchCard({
  match,
  isExpanded,
  onToggleExpanded,
  onApprove,
  onReject,
  getAccountName,
  getAccountIcon,
  getConfidenceColor,
  getTransferTypeColor,
  getTransferTypeName,
  isPotential = false
}: TransferMatchCardProps) {
  return (
    <div className={`border rounded-xl p-4 transition-all ${
      isPotential 
        ? 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20'
        : 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-4 mb-3">
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getConfidenceColor(match.matchConfidence)}`}>
              {match.matchConfidence}% confidence
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getTransferTypeColor(match.transferType)}`}>
              {getTransferTypeName(match.transferType)}
            </div>
            <div className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
              {formatCurrency(match.transferAmount)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Source Transaction */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Upload className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Outgoing</span>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2 mb-2">
                  {getAccountIcon(getAccountName(match.sourceTransaction))}
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {getAccountName(match.sourceTransaction)}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {match.sourceTransaction.description}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-red-600 font-medium">
                    {formatCurrency(match.sourceTransaction.amount)}
                  </span>
                  <span className="text-gray-500">
                    {formatDate(match.sourceTransaction.date)}
                  </span>
                </div>
              </div>
            </div>

            {/* Destination Transaction */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Download className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Incoming</span>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2 mb-2">
                  {getAccountIcon(getAccountName(match.destinationTransaction))}
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {getAccountName(match.destinationTransaction)}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {match.destinationTransaction.description}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-600 font-medium">
                    {formatCurrency(match.destinationTransaction.amount)}
                  </span>
                  <span className="text-gray-500">
                    {formatDate(match.destinationTransaction.date)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Expanded Details */}
          {isExpanded && (
            <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Amount Difference:</span>
                  <div className="mt-1 text-gray-600 dark:text-gray-400">
                    {formatCurrency(match.metadata.amountDifference)}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Date Difference:</span>
                  <div className="mt-1 text-gray-600 dark:text-gray-400">
                    {match.metadata.dateDifference} days
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Description Similarity:</span>
                  <div className="mt-1 text-gray-600 dark:text-gray-400">
                    {Math.round(match.metadata.descriptionSimilarity * 100)}%
                  </div>
                </div>
              </div>
              
              {match.metadata.matchingCriteria.length > 0 && (
                <div className="mt-3">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Matching Criteria:</span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {match.metadata.matchingCriteria.map(criteria => (
                      <span key={criteria} className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded text-xs">
                        {criteria.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {match.fees.length > 0 && (
                <div className="mt-3">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Associated Fees:</span>
                  <div className="mt-1 space-y-1">
                    {match.fees.map(fee => (
                      <div key={fee.transactionId} className="flex items-center justify-between text-sm">
                        <span>{fee.feeType.replace('_', ' ')}</span>
                        <span className="text-red-600">{formatCurrency(fee.feeAmount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={onToggleExpanded}
            className="p-2 hover:bg-white/50 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title="Toggle details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={onApprove}
            className="p-2 hover:bg-green-100 dark:hover:bg-green-900/20 rounded-lg transition-colors text-green-600"
            title="Approve match"
          >
            <CheckCircle className="w-4 h-4" />
          </button>
          <button
            onClick={onReject}
            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors text-red-600"
            title="Reject match"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface UnmatchedTransferCardProps {
  transaction: Transaction;
  getAccountName: (transaction: Transaction) => string;
  getAccountIcon: (accountName: string) => React.ReactNode;
}

function UnmatchedTransferCard({
  transaction,
  getAccountName,
  getAccountIcon
}: UnmatchedTransferCardProps) {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-gray-800">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            {getAccountIcon(getAccountName(transaction))}
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {getAccountName(transaction)}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              transaction.amount > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {transaction.amount > 0 ? 'Incoming' : 'Outgoing'}
            </span>
          </div>
          
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            {transaction.description}
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className={`font-medium ${
              transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {formatCurrency(transaction.amount)}
            </span>
            <span className="text-gray-500">
              {formatDate(transaction.date)}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <span className="text-xs text-gray-500">Unmatched</span>
        </div>
      </div>
    </div>
  );
}

interface ManualTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  manualTransfer: {
    sourceTransactionId: string;
    destinationTransactionId: string;
    transferType: 'account_transfer' | 'e_transfer' | 'wire_transfer' | 'credit_card_payment' | 'investment_transfer';
    notes: string;
  };
  setManualTransfer: (transfer: any) => void;
  onConfirm: () => void;
}

function ManualTransferModal({
  isOpen,
  onClose,
  transactions,
  manualTransfer,
  setManualTransfer,
  onConfirm
}: ManualTransferModalProps) {
  if (!isOpen) return null;

  // Define proper types for the setter functions
  const updateSourceTransaction = (id: string) => {
    setManualTransfer((prev: typeof manualTransfer) => ({
      ...prev,
      sourceTransactionId: id
    }));
  };

  const updateDestinationTransaction = (id: string) => {
    setManualTransfer((prev: typeof manualTransfer) => ({
      ...prev,
      destinationTransactionId: id
    }));
  };

  const updateTransferType = (type: typeof manualTransfer.transferType) => {
    setManualTransfer((prev: typeof manualTransfer) => ({
      ...prev,
      transferType: type
    }));
  };

  const updateNotes = (notes: string) => {
    setManualTransfer((prev: typeof manualTransfer) => ({
      ...prev,
      notes: notes
    }));
  };

  const outgoingTransactions = transactions.filter(t => t.amount < 0);
  const incomingTransactions = transactions.filter(t => t.amount > 0);

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-black rounded-2xl shadow-2xl w-full max-w-2xl">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Create Manual Transfer Match
          </h3>
        </div>

        <div className="p-6 space-y-6">
          {/* Source Transaction */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Source Transaction (Outgoing)
            </label>
            <select
              value={manualTransfer.sourceTransactionId}
              onChange={(e) => updateSourceTransaction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Select outgoing transaction...</option>
              {outgoingTransactions.map(tx => (
                <option key={tx.id} value={tx.id}>
                  {tx.description} - {formatCurrency(tx.amount)} ({formatDate(tx.date)})
                </option>
              ))}
            </select>
          </div>

          {/* Destination Transaction */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Destination Transaction (Incoming)
            </label>
            <select
              value={manualTransfer.destinationTransactionId}
              onChange={(e) => updateDestinationTransaction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Select incoming transaction...</option>
              {incomingTransactions.map(tx => (
                <option key={tx.id} value={tx.id}>
                  {tx.description} - {formatCurrency(tx.amount)} ({formatDate(tx.date)})
                </option>
              ))}
            </select>
          </div>

          {/* Transfer Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Transfer Type
            </label>
            <select
              value={manualTransfer.transferType}
              onChange={(e) => updateTransferType(e.target.value as typeof manualTransfer.transferType)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="account_transfer">Account Transfer</option>
              <option value="e_transfer">E-Transfer</option>
              <option value="wire_transfer">Wire Transfer</option>
              <option value="credit_card_payment">Credit Card Payment</option>
              <option value="investment_transfer">Investment Transfer</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={manualTransfer.notes}
              onChange={(e) => updateNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Add any notes about this transfer match..."
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!manualTransfer.sourceTransactionId || !manualTransfer.destinationTransactionId}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Match
          </button>
        </div>
      </div>
    </div>
  );
} 