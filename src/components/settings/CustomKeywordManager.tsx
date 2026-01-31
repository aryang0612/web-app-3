'use client';

import React, { useState, useEffect } from 'react';
import { CustomKeyword, useProfile } from '../../lib/hooks/useProfile';

interface AddKeywordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (keyword: string, accountCode: string, confidence?: number) => Promise<CustomKeyword>;
}

function AddKeywordModal({ isOpen, onClose, onAdd }: AddKeywordModalProps) {
  const [keyword, setKeyword] = useState('');
  const [accountCode, setAccountCode] = useState('');
  const [confidence, setConfidence] = useState(100);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() || !accountCode.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onAdd(keyword.trim(), accountCode.trim(), confidence);
      
      // Reset form
      setKeyword('');
      setAccountCode('');
      setConfidence(100);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add keyword');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Add Custom Keyword</h3>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
              Keyword/Pattern *
            </label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g., Tim Hortons, Gas Station, Office Supplies"
              className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
              Account Code *
            </label>
            <input
              type="text"
              value={accountCode}
              onChange={(e) => setAccountCode(e.target.value)}
              placeholder="e.g., 420, 455, 310"
              className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
              Confidence (%)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={confidence}
              onChange={(e) => setConfidence(parseInt(e.target.value) || 100)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 rounded-lg hover:bg-slate-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !keyword.trim() || !accountCode.trim()}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 transition-all duration-200 disabled:opacity-50"
            >
              {isSubmitting ? 'Adding...' : 'Add Keyword'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditKeywordModalProps {
  isOpen: boolean;
  keyword: CustomKeyword | null;
  onClose: () => void;
  onUpdate: (keywordId: string, updates: Partial<Omit<CustomKeyword, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<CustomKeyword>;
}

function EditKeywordModal({ isOpen, keyword, onClose, onUpdate }: EditKeywordModalProps) {
  const [editKeyword, setEditKeyword] = useState(keyword?.keyword || '');
  const [editAccountCode, setEditAccountCode] = useState(keyword?.accountCode || '');
  const [editConfidence, setEditConfidence] = useState(keyword?.confidence || 100);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (keyword) {
      setEditKeyword(keyword.keyword);
      setEditAccountCode(keyword.accountCode);
      setEditConfidence(keyword.confidence);
    }
  }, [keyword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword || !editKeyword.trim() || !editAccountCode.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onUpdate(keyword.id, {
        keyword: editKeyword.trim(),
        accountCode: editAccountCode.trim(),
        confidence: editConfidence
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update keyword');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !keyword) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Edit Keyword</h3>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
              Keyword/Pattern *
            </label>
            <input
              type="text"
              value={editKeyword}
              onChange={(e) => setEditKeyword(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
              Account Code *
            </label>
            <input
              type="text"
              value={editAccountCode}
              onChange={(e) => setEditAccountCode(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
              Confidence (%)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={editConfidence}
              onChange={(e) => setEditConfidence(parseInt(e.target.value) || 100)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 rounded-lg hover:bg-slate-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !editKeyword.trim() || !editAccountCode.trim()}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 transition-all duration-200 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CustomKeywordManager() {
  const { 
    customKeywords, 
    keywordsLoading, 
    addCustomKeyword, 
    updateCustomKeyword, 
    deleteCustomKeyword,
    isAuthenticated,
    isGuest,
    user,
    refreshKeywords
  } = useProfile();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState<CustomKeyword | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Debug logging
  useEffect(() => {
    console.log('🔍 CustomKeywordManager Debug:', {
      isAuthenticated,
      isGuest,
      user: user?.email,
      keywordsLoading,
      customKeywords: customKeywords,
      customKeywordsType: typeof customKeywords,
      customKeywordsIsArray: Array.isArray(customKeywords),
      customKeywordsLength: Array.isArray(customKeywords) ? customKeywords.length : 'N/A'
    });
  }, [isAuthenticated, isGuest, user, keywordsLoading, customKeywords]);

  // Auto-hide success message after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Force refresh keywords on mount
  useEffect(() => {
    if (isAuthenticated && !isGuest) {
      console.log('🔄 Force refreshing keywords on mount');
      refreshKeywords();
    }
  }, [isAuthenticated, isGuest, refreshKeywords]);

  const handleAddKeyword = async (keyword: string, accountCode: string, confidence?: number) => {
    const result = await addCustomKeyword(keyword, accountCode, confidence);
    setSuccessMessage(`Successfully added keyword "${keyword}"`);
    return result;
  };

  const handleEditKeyword = (keyword: CustomKeyword) => {
    setSelectedKeyword(keyword);
    setShowEditModal(true);
  };

  const handleUpdateKeyword = async (keywordId: string, updates: Partial<CustomKeyword>) => {
    const result = await updateCustomKeyword(keywordId, updates);
    setSuccessMessage(`Successfully updated keyword "${updates.keyword || 'keyword'}"`);
    return result;
  };

  const handleDeleteKeyword = async (keywordId: string) => {
    if (!confirm('Are you sure you want to delete this keyword?')) {
      return;
    }

    try {
      setDeletingId(keywordId);
      await deleteCustomKeyword(keywordId);
      setSuccessMessage('Keyword deleted successfully');
    } catch (error) {
      console.error('Failed to delete keyword:', error);
      alert('Failed to delete keyword. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!isAuthenticated || isGuest) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-slate-200 dark:border-gray-700 text-center shadow-lg">
        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
          <span className="text-2xl">🔐</span>
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Sign In Required</h3>
        <p className="text-slate-600 dark:text-gray-400">
          Please sign in to manage your custom categorization keywords.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-lg">
      {/* Success Toast */}
      {successMessage && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
            <p className="text-green-800 dark:text-green-400 font-medium">{successMessage}</p>
            <button
              onClick={() => setSuccessMessage(null)}
              className="ml-auto text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 transition-colors"
            >
              <span className="text-lg">×</span>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="p-6 border-b border-slate-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Custom Keywords</h3>
            <p className="text-slate-600 dark:text-gray-400 mt-1">
              Create custom rules to automatically categorize your transactions
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 transition-all duration-200 flex items-center space-x-2"
          >
            <span>+</span>
            <span>Add Keyword</span>
          </button>
        </div>
      </div>

      {/* Debug Section (only show in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-t border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-yellow-800 dark:text-yellow-400">Debug Info</span>
            <button
              onClick={() => setShowDebug(!showDebug)}
              className="text-xs text-yellow-600 dark:text-yellow-400 hover:text-yellow-800 dark:hover:text-yellow-300 transition-colors"
            >
              {showDebug ? 'Hide' : 'Show'}
            </button>
          </div>
          {showDebug && (
            <div className="mt-2 text-xs text-yellow-700 dark:text-yellow-300">
              <div>Auth: {isAuthenticated ? '✅' : '❌'}</div>
              <div>Guest: {isGuest ? '✅' : '❌'}</div>
              <div>User: {user?.email || 'None'}</div>
              <div>Loading: {keywordsLoading ? '✅' : '❌'}</div>
              <div>Keywords: {Array.isArray(customKeywords) ? customKeywords.length : 0}</div>
              <button
                onClick={() => refreshKeywords()}
                className="mt-2 px-2 py-1 bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-300 rounded text-xs hover:bg-yellow-300 dark:hover:bg-yellow-700 transition-colors"
              >
                Force Refresh
              </button>
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        {keywordsLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-500 border-t-transparent"></div>
            <span className="ml-3 text-slate-600 dark:text-gray-400">Loading keywords...</span>
          </div>
        ) : !Array.isArray(customKeywords) || customKeywords.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-slate-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <span className="text-2xl">🏷️</span>
            </div>
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No Custom Keywords</h4>
            <p className="text-slate-600 dark:text-gray-400 mb-4">
              Add your first keyword to start automating transaction categorization
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 transition-all duration-200"
            >
              Add Your First Keyword
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {Array.isArray(customKeywords) && customKeywords.map((keyword) => (
              <div
                key={keyword.id}
                className="flex items-center justify-between p-4 bg-slate-50 dark:bg-gray-700/50 rounded-lg border border-slate-200 dark:border-gray-600 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-slate-900 dark:text-white">{keyword.keyword}</span>
                    <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-full font-medium">
                      {keyword.accountCode}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-gray-400">
                      {keyword.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                    Added {new Date(keyword.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEditKeyword(keyword)}
                    className="p-2 text-slate-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                    title="Edit keyword"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDeleteKeyword(keyword.id)}
                    disabled={deletingId === keyword.id}
                    className="p-2 text-slate-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete keyword"
                  >
                    {deletingId === keyword.id ? '⏳' : '🗑️'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      {Array.isArray(customKeywords) && customKeywords.length > 0 && (
        <div className="p-6 border-t border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-gray-400">
              Total Keywords: <span className="font-medium text-slate-900 dark:text-white">{customKeywords.length}</span>
            </span>
            <span className="text-slate-600 dark:text-gray-400">
              Avg. Confidence: <span className="font-medium text-slate-900 dark:text-white">
                {Math.round(customKeywords.reduce((sum, k) => sum + k.confidence, 0) / customKeywords.length)}%
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddKeywordModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddKeyword}
      />

      <EditKeywordModal
        isOpen={showEditModal}
        keyword={selectedKeyword}
        onClose={() => {
          setShowEditModal(false);
          setSelectedKeyword(null);
        }}
        onUpdate={handleUpdateKeyword}
      />
    </div>
  );
} 