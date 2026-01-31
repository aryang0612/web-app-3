'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Settings, 
  Download, 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  Loader2, 
  FileText, 
  FileSpreadsheet,
  CheckCircle,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { DatabaseService } from '../../lib/databaseService';
import { UserCategorizationRule } from '../../lib/types';
import { ChartOfAccounts } from '../../lib/chartOfAccounts';

const exportSchema = z.object({
  defaultFormat: z.enum(['csv', 'pdf', 'gifi']),
  dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']),
  currency: z.enum(['CAD', 'USD', 'EUR']),
});

const keywordSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required'),
  category_code: z.string().min(1, 'Account code is required'),
  match_type: z.enum(['exact', 'contains', 'fuzzy', 'regex']),
  is_active: z.boolean(),
});

type ExportFormData = z.infer<typeof exportSchema>;
type KeywordFormData = z.infer<typeof keywordSchema>;

export default function KeywordsExportsCard() {
  const [rules, setRules] = useState<UserCategorizationRule[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [exportPrefs, setExportPrefs] = useState<ExportFormData>({
    defaultFormat: 'csv',
    dateFormat: 'MM/DD/YYYY',
    currency: 'CAD'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingKeyword, setIsAddingKeyword] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const databaseService = DatabaseService.getInstance();

  const exportForm = useForm<ExportFormData>({
    resolver: zodResolver(exportSchema),
    defaultValues: exportPrefs
  });

  const keywordForm = useForm<KeywordFormData>({
    resolver: zodResolver(keywordSchema),
    defaultValues: {
      match_type: 'contains',
      is_active: true,
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      await loadRules();
      await loadAccounts();
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  const loadRules = async () => {
    try {
      const userRules = await databaseService.getUserCategorizationRules();
      setRules(userRules);
    } catch (error) {
      console.error('Failed to load rules:', error);
      toast.error('Failed to load custom keywords');
    }
  };

  const loadAccounts = async () => {
    try {
      const chartOfAccounts = ChartOfAccounts.getInstance();
      await chartOfAccounts.waitForInitialization();
      const accountList = chartOfAccounts.getAllAccounts();
      setAccounts(accountList);
    } catch (error) {
      console.error('Failed to load accounts:', error);
    }
  };

  const onExportSubmit = async (data: ExportFormData) => {
    try {
      setIsSaving(true);
      setExportPrefs(data);
      toast.success('Export preferences updated');
    } catch (error) {
      toast.error('Failed to update export preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const onKeywordSubmit = async (data: KeywordFormData) => {
    try {
      if (editingKeyword) {
        await databaseService.updateUserCategorizationRule(editingKeyword, data);
        toast.success('Keyword rule updated');
        setEditingKeyword(null);
      } else {
        await databaseService.saveUserCategorizationRule(
          data.keyword,
          data.category_code,
          data.match_type
        );
        toast.success('Keyword rule created');
        setIsAddingKeyword(false);
      }
      
      keywordForm.reset();
      await loadRules();
    } catch (error) {
      console.error('Failed to save keyword rule:', error);
      toast.error('Failed to save keyword rule');
    }
  };

  const handleDeleteKeyword = async (id: string) => {
    try {
      await databaseService.deleteCategorizationRule(id);
      toast.success('Keyword rule deleted');
      await loadRules();
    } catch (error) {
      console.error('Failed to delete keyword rule:', error);
      toast.error('Failed to delete keyword rule');
    }
  };

  const handleEditKeyword = (keyword: UserCategorizationRule) => {
    setEditingKeyword(keyword.id);
    keywordForm.reset({
      keyword: keyword.keyword,
      category_code: keyword.category_code,
      match_type: keyword.match_type,
      is_active: keyword.is_active,
    });
  };

  const handleCancelEdit = () => {
    setEditingKeyword(null);
    setIsAddingKeyword(false);
    keywordForm.reset();
  };

  const getAccountName = (accountCode: string) => {
    const account = accounts.find(acc => acc.code === accountCode);
    return account ? account.name : `Account ${accountCode}`;
  };

  const getMatchTypeDescription = (matchType: string) => {
    switch (matchType) {
      case 'contains': return 'Contains text';
      case 'exact': return 'Exact match';
      case 'fuzzy': return 'Fuzzy match';
      case 'regex': return 'Regular expression';
      default: return matchType;
    }
  };

  const downloadSample = (format: string) => {
    toast.info(`Sample ${format.toUpperCase()} download started`);
    // Implementation for sample download
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200 dark:border-gray-700 p-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400 dark:text-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200 dark:border-gray-700 p-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center shadow-sm">
          <Settings className="h-5 w-5 text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Keywords & Exports</h2>
          <p className="text-sm text-slate-600 dark:text-gray-400">Manage categorization rules and export settings</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Export Preferences */}
        <div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-4 flex items-center">
            <Download className="h-5 w-5 mr-2" />
            Export Preferences
          </h3>
          
          <form onSubmit={exportForm.handleSubmit(onExportSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                  Default Format
                </label>
                <select
                  {...exportForm.register('defaultFormat')}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white shadow-sm transition-all duration-200"
                >
                  <option value="csv">CSV</option>
                  <option value="pdf">PDF</option>
                  <option value="gifi">GIFI</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                  Date Format
                </label>
                <select
                  {...exportForm.register('dateFormat')}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white shadow-sm transition-all duration-200"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                  Currency
                </label>
                <select
                  {...exportForm.register('currency')}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white shadow-sm transition-all duration-200"
                >
                  <option value="CAD">CAD</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 hover:shadow-lg hover:shadow-orange-500/30 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:from-orange-400 dark:to-orange-500 dark:hover:from-orange-300 dark:hover:to-orange-400 dark:text-gray-900 dark:focus:ring-orange-400 transition-all duration-200 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Preferences</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Sample Downloads */}
        <div className="bg-slate-50 dark:bg-gray-800/50 rounded-lg p-4 border border-slate-200 dark:border-gray-700">
          <h4 className="font-medium text-slate-900 dark:text-white mb-3">Sample Downloads</h4>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => downloadSample('csv')}
              className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-medium rounded-xl hover:from-emerald-600 hover:to-green-700 hover:shadow-lg hover:shadow-green-500/25 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:from-emerald-400 dark:to-green-500 dark:hover:from-emerald-300 dark:hover:to-green-400 dark:text-gray-900 dark:focus:ring-green-400 transition-all duration-200"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>CSV Template</span>
            </button>
            <button
              onClick={() => downloadSample('pdf')}
              className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-rose-500 to-red-600 text-white font-medium rounded-xl hover:from-rose-600 hover:to-red-700 hover:shadow-lg hover:shadow-red-500/25 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:from-rose-400 dark:to-red-500 dark:hover:from-rose-300 dark:hover:to-red-400 dark:text-gray-900 dark:focus:ring-red-400 transition-all duration-200"
            >
              <FileText className="h-4 w-4" />
              <span>PDF Template</span>
            </button>
          </div>
        </div>

        {/* Custom Keywords */}
        <div className="border-t border-slate-200 dark:border-gray-700 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-slate-900 dark:text-white">Custom Keywords</h3>
            <button
              onClick={() => setIsAddingKeyword(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/25 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:from-blue-400 dark:to-indigo-500 dark:hover:from-blue-300 dark:hover:to-indigo-400 dark:text-gray-900 dark:focus:ring-blue-400 transition-all duration-200"
            >
              <Plus className="h-4 w-4" />
              <span>Add Rule</span>
            </button>
          </div>

          {/* Add/Edit Keyword Form */}
          {(isAddingKeyword || editingKeyword) && (
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-3">
                {editingKeyword ? 'Edit Keyword Rule' : 'Add New Keyword Rule'}
              </h4>
              
              <form onSubmit={keywordForm.handleSubmit(onKeywordSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">
                      Keyword
                    </label>
                    <input
                      {...keywordForm.register('keyword')}
                      type="text"
                      placeholder="e.g., starbucks"
                      className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
                    />
                    {keywordForm.formState.errors.keyword && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">{keywordForm.formState.errors.keyword.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">
                      Match Type
                    </label>
                    <select
                      {...keywordForm.register('match_type')}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white shadow-sm transition-all duration-200"
                    >
                      <option value="contains">Contains</option>
                      <option value="exact">Exact Match</option>
                      <option value="fuzzy">Fuzzy Match</option>
                      <option value="regex">Regular Expression</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">
                      Account Code
                    </label>
                    <input
                      {...keywordForm.register('category_code')}
                      type="text"
                      placeholder="e.g., 420"
                      className="w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm transition-all duration-200"
                    />
                    {keywordForm.formState.errors.category_code && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">{keywordForm.formState.errors.category_code.message}</p>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        {...keywordForm.register('is_active')}
                        type="checkbox"
                        className="w-4 h-4 text-blue-600 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 dark:focus:ring-blue-600 focus:ring-2"
                      />
                      <span className="text-sm text-slate-700 dark:text-gray-300">Active</span>
                    </label>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    type="submit"
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:shadow-md hover:shadow-blue-500/25 transition-all duration-200"
                  >
                    <Save className="h-4 w-4" />
                    <span>{editingKeyword ? 'Update Rule' : 'Add Rule'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex items-center space-x-2 px-4 py-2 bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 rounded-lg hover:bg-slate-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Keywords List */}
          <div className="space-y-2">
            {rules.map((rule) => (
              <div key={rule.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-gray-700/50 rounded-lg border border-slate-200 dark:border-gray-600 hover:shadow-sm transition-all duration-200">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <span className={`inline-block w-3 h-3 rounded-full ${rule.is_active ? 'bg-green-500' : 'bg-slate-400 dark:bg-gray-500'}`} />
                    <span className="font-medium text-slate-900 dark:text-white">"{rule.keyword}"</span>
                    <span className="text-xs px-2 py-1 bg-slate-200 dark:bg-gray-600 text-slate-700 dark:text-gray-300 rounded-full">
                      {getMatchTypeDescription(rule.match_type)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
                    {getAccountName(rule.category_code)} • Account {rule.category_code}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEditKeyword(rule)}
                    className="p-1 text-slate-400 dark:text-gray-500 hover:text-slate-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteKeyword(rule.id)}
                    className="p-1 text-slate-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            
            {rules.length === 0 && !isAddingKeyword && (
              <div className="text-center py-8 text-slate-500 dark:text-gray-400">
                <p>No keyword rules configured yet.</p>
                <p className="text-sm">Add your first rule to get started!</p>
              </div>
            )}
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">How Custom Keywords Work</h4>
          <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
            <li>• <strong>Contains:</strong> Matches if the keyword appears anywhere in the transaction description</li>
            <li>• <strong>Exact:</strong> Matches only if the description exactly matches the keyword</li>
            <li>• <strong>Fuzzy:</strong> Matches similar text (handles typos and variations)</li>
            <li>• <strong>Regex:</strong> Uses regular expressions for advanced pattern matching</li>
          </ul>
        </div>
      </div>
    </div>
  );
} 