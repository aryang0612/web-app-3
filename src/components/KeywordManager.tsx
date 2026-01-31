'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Edit2, Trash2, Search, Filter, Download, Upload, BarChart3, AlertCircle, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { DatabaseService } from '../lib/databaseService';
import { UserCategorizationRule } from '../lib/types';

interface KeywordManagerProps {
  onClose: () => void;
}

interface KeywordStats {
  total: number;
  active: number;
  mostUsed: string | null;
  totalUsage: number;
}

export default function KeywordManager({ onClose }: KeywordManagerProps) {
  const [rules, setRules] = useState<UserCategorizationRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [editingRule, setEditingRule] = useState<UserCategorizationRule | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterMatchType, setFilterMatchType] = useState('');
  const [stats, setStats] = useState<KeywordStats>({ total: 0, active: 0, mostUsed: null, totalUsage: 0 });
  
  // Add form state
  const [newKeyword, setNewKeyword] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newMatchType, setNewMatchType] = useState<'contains' | 'exact' | 'fuzzy' | 'regex'>('contains');

  const databaseService = DatabaseService.getInstance();

  // Auto-hide messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      setLoading(true);
      setError(null);
      const userRules = await databaseService.getUserCategorizationRules();
      setRules(userRules);
      calculateStats(userRules);
      setSuccess(`Loaded ${userRules.length} keywords successfully`);
    } catch (error) {
      console.error('Failed to load rules:', error);
      setError('Failed to load custom keywords. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (rules: UserCategorizationRule[]) => {
    const total = rules.length;
    const active = rules.filter(r => r.is_active).length;
    const totalUsage = rules.reduce((sum, r) => sum + (r.usage_count || 0), 0);
    const mostUsed = rules.length > 0 ? rules.reduce((max, r) => 
      (r.usage_count || 0) > (max.usage_count || 0) ? r : max
    ) : null;
    
    setStats({
      total,
      active,
      mostUsed: mostUsed?.keyword || null,
      totalUsage
    });
  };

  const addRule = async () => {
    if (!newKeyword.trim() || !newCategory.trim()) {
      setError('Please enter both keyword and category');
      return;
    }

    try {
      setProcessing(true);
      setError(null);
      await databaseService.saveUserCategorizationRule(newKeyword.trim(), newCategory, newMatchType);
      setNewKeyword('');
      setNewCategory('');
      setNewMatchType('contains');
      setShowAddForm(false);
      await loadRules();
      setSuccess(`Keyword "${newKeyword.trim()}" added successfully`);
    } catch (error) {
      console.error('Failed to add rule:', error);
      setError('Failed to add keyword. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const deleteRule = async (ruleId: string, keyword: string) => {
    if (!confirm(`Are you sure you want to delete the keyword "${keyword}"?`)) {
      return;
    }

    try {
      setProcessing(true);
      setError(null);
      await databaseService.deleteCategorizationRule(ruleId);
      await loadRules();
      setSuccess(`Keyword "${keyword}" deleted successfully`);
    } catch (error) {
      console.error('Failed to delete rule:', error);
      setError('Failed to delete keyword. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const updateRule = async (rule: UserCategorizationRule) => {
    try {
      setProcessing(true);
      setError(null);
      await databaseService.updateUserCategorizationRule(rule.id, {
        keyword: rule.keyword,
        category_code: rule.category_code,
        match_type: rule.match_type
      });
      setEditingRule(null);
      await loadRules();
      setSuccess(`Keyword "${rule.keyword}" updated successfully`);
    } catch (error) {
      console.error('Failed to update rule:', error);
      setError('Failed to update keyword. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  // Filter rules based on search and filters
  const filteredRules = rules.filter(rule => {
    const matchesSearch = searchTerm === '' || 
      rule.keyword.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.category_code.includes(searchTerm);
    
    const matchesCategory = filterCategory === '' || rule.category_code === filterCategory;
    const matchesMatchType = filterMatchType === '' || rule.match_type === filterMatchType;
    
    return matchesSearch && matchesCategory && matchesMatchType;
  });

  const uniqueCategories = [...new Set(rules.map(r => r.category_code))];
  const uniqueMatchTypes = [...new Set(rules.map(r => r.match_type))];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Custom Keywords</h2>
                <p className="text-purple-100 text-sm">Manage your automatic categorization rules</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="p-6 border-b border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Keywords</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                </div>
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-xl p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Active</p>
                  <p className="text-2xl font-bold text-green-900">{stats.active}</p>
                </div>
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Total Usage</p>
                  <p className="text-2xl font-bold text-purple-900">{stats.totalUsage}</p>
                </div>
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Most Used</p>
                  <p className="text-lg font-bold text-orange-900 truncate" title={stats.mostUsed || 'None'}>
                    {stats.mostUsed || 'None'}
                  </p>
                </div>
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-4 h-4 text-orange-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Toast Messages */}
        {(success || error) && (
          <div className="p-4 border-b border-slate-200">
            {success && (
              <div className="flex items-center space-x-2 bg-green-50 border border-green-200 rounded-lg p-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-800 font-medium">{success}</span>
              </div>
            )}
            {error && (
              <div className="flex items-center space-x-2 bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span className="text-red-800 font-medium">{error}</span>
              </div>
            )}
          </div>
        )}

        {/* Controls */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 flex gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {uniqueCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              
              <select
                value={filterMatchType}
                onChange={(e) => setFilterMatchType(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Types</option>
                {uniqueMatchTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddForm(true)}
                disabled={processing}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Keyword</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <p className="ml-3 text-slate-600">Loading keywords...</p>
            </div>
          ) : filteredRules.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                {searchTerm || filterCategory || filterMatchType ? 'No matching keywords' : 'No Keywords Yet'}
              </h3>
              <p className="text-slate-600 mb-4">
                {searchTerm || filterCategory || filterMatchType 
                  ? 'Try adjusting your search or filters'
                  : 'Add your first custom keyword to get started with automatic categorization'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  {searchTerm || filterCategory || filterMatchType 
                    ? `Filtered Keywords (${filteredRules.length})`
                    : `Your Custom Keywords (${rules.length})`
                  }
                </h3>
              </div>
              
              <div className="grid gap-4">
                {filteredRules.map((rule) => (
                  <div key={rule.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    {editingRule?.id === rule.id ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Keyword</label>
                            <input
                              type="text"
                              value={editingRule.keyword}
                              onChange={(e) => setEditingRule({...editingRule, keyword: e.target.value})}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <input
                              type="text"
                              value={editingRule.category_code}
                              onChange={(e) => setEditingRule({...editingRule, category_code: e.target.value})}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Match Type</label>
                            <select
                              value={editingRule.match_type}
                              onChange={(e) => setEditingRule({...editingRule, match_type: e.target.value as any})}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            >
                              <option value="contains">Contains</option>
                              <option value="exact">Exact</option>
                              <option value="fuzzy">Fuzzy</option>
                              <option value="regex">Regex</option>
                            </select>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateRule(editingRule)}
                            disabled={processing}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {processing ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            onClick={() => setEditingRule(null)}
                            disabled={processing}
                            className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-medium text-slate-900">"{rule.keyword}"</span>
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                              {rule.category_code}
                            </span>
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                              {rule.match_type}
                            </span>
                            {(rule.usage_count || 0) > 0 && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                Used {rule.usage_count} times
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-slate-600">
                            Created: {new Date(rule.created_at || '').toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingRule(rule)}
                            disabled={processing}
                            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteRule(rule.id, rule.keyword)}
                            disabled={processing}
                            className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Add Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full">
              <h3 className="text-xl font-semibold mb-4">Add New Keyword</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Keyword</label>
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="e.g., coffee, gas station, amazon"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category Code</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="e.g., 455, 420, 437"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Match Type</label>
                  <select
                    value={newMatchType}
                    onChange={(e) => setNewMatchType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="contains">Contains</option>
                    <option value="exact">Exact</option>
                    <option value="fuzzy">Fuzzy</option>
                    <option value="regex">Regex</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addRule}
                    disabled={processing || !newKeyword.trim() || !newCategory.trim()}
                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {processing ? 'Adding...' : 'Add Keyword'}
                  </button>
                  <button
                    onClick={() => setShowAddForm(false)}
                    disabled={processing}
                    className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">How Custom Keywords Work</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>Contains:</strong> Matches if the keyword appears anywhere in the transaction description</li>
              <li>• <strong>Exact:</strong> Matches only if the description exactly matches the keyword</li>
              <li>• <strong>Fuzzy:</strong> Matches if 70% or more of the keyword words are found in the description</li>
              <li>• <strong>Regex:</strong> Uses regular expressions for advanced pattern matching</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
} 