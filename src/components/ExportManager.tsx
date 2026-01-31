'use client';
import { useState, useMemo, useEffect } from 'react';
import { Transaction } from '../lib/types';
import { ExportManager, ExportOptions, ExportFormat, ExportResult } from '../lib/exportManager';
import { PROVINCES } from '../data/provinces';
import ProvinceSelector from './ProvinceSelector';
import { 
  Download, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Calendar,
  Settings,
  BarChart3,
  Shield,
  Clock,
  Info
} from 'lucide-react';

interface ExportManagerProps {
  transactions: Transaction[];
  province?: string;
  onTransactionsUpdate?: (transactions: Transaction[]) => void;
}

export default function ExportManagerComponent({ transactions, province = 'ON', onTransactionsUpdate }: ExportManagerProps) {
  const [exportManager] = useState(() => new ExportManager(province));
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'xero-simple',
    dateRange: {
      start: '',
      end: ''
    },
    includeUncategorized: true,
    includeConfidenceScores: true,
    includeAuditTrail: true,
    onlyApproved: false,
    province
  });

  // Sync province prop with internal state
  useEffect(() => {
    if (province !== exportOptions.province) {
      setExportOptions(prev => ({
        ...prev,
        province
      }));
    }
  }, [province, exportOptions.province]);

  // Available export formats
  const availableFormats = useMemo(() => exportManager.getAvailableFormats(), [exportManager]);

  // Calculate date range from transactions
  const transactionDateRange = useMemo(() => {
    if (transactions.length === 0) return { start: '', end: '' };
    
    const dates = transactions.map(t => t.date).sort();
    return {
      start: dates[0],
      end: dates[dates.length - 1]
    };
  }, [transactions]);

  // Set default date range
  useState(() => {
    if (transactionDateRange.start && transactionDateRange.end) {
      setExportOptions(prev => ({
        ...prev,
        dateRange: transactionDateRange
      }));
    }
  });

  // Validation
  const validation = useMemo(() => {
    if (transactions.length === 0) {
      return {
        isValid: false,
        errors: ['No transactions available for export'],
        warnings: [],
        stats: { total: 0, categorized: 0, approved: 0, highConfidence: 0, missingAccounts: 0 }
      };
    }
    
    return exportManager.validateForExport(transactions, exportOptions);
  }, [transactions, exportOptions, exportManager]);

  // Export statistics
  const exportStats = useMemo(() => 
    exportManager.getExportStats(transactions), 
    [transactions, exportManager]
  );

  // Handle export
  const handleExport = async () => {
    if (!validation.isValid || transactions.length === 0) return;

    setIsExporting(true);
    try {
      const result = await exportManager.exportTransactions(transactions, exportOptions);
      setExportResult(result);
      
      // Download file
      downloadFile(result.content, result.filename);
      
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsExporting(false);
    }
  };

  // Download file helper
  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Auto-approve all transactions
  const handleAutoApproveAll = () => {
    if (!onTransactionsUpdate) return;
    
    const updatedTransactions = transactions.map(transaction => ({
      ...transaction,
      isApproved: true
    }));
    
    onTransactionsUpdate(updatedTransactions);
    console.log(`✅ Auto-approved all ${transactions.length} transactions`);
  };

  useEffect(() => {
    const updateProvince = async () => {
      console.log(`🔄 ExportManager: Changing province to ${exportOptions.province}`);
      try {
        await exportManager.setProvince(exportOptions.province);
        console.log(`✅ ExportManager: Province changed to ${exportOptions.province} and Chart of Accounts reloaded`);
      } catch (error) {
        console.error('❌ Error updating province in ExportManager:', error);
      }
    };

    updateProvince();
  }, [exportOptions.province, exportManager]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Export for Accounting</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Generate accounting software ready files with tax compliance
          </p>
        </div>
        <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 rounded-lg px-4 py-3 shadow-sm border border-purple-200 dark:border-purple-600">
          <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span className="text-sm text-purple-700 dark:text-purple-300 font-semibold">CRA Compliant</span>
        </div>
      </div>

      {/* Export Configuration */}
      <div className="bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-xl p-8 shadow-sm">
        <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
          <div className="bg-purple-100 dark:bg-purple-900/50 p-2 rounded-lg mr-3">
            <Settings className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          Export Configuration
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Export Format */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Export Format
            </label>
            <select
              value={exportOptions.format}
              onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value }))}
              className="w-full px-4 py-3 border border-purple-200 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-black dark:text-white transition-all duration-300 hover:border-purple-300 dark:hover:border-purple-500"
            >
              {availableFormats.map(format => (
                <option key={format.id} value={format.id} className="bg-white dark:bg-gray-700 text-black dark:text-white">
                  {format.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {availableFormats.find(f => f.id === exportOptions.format)?.description}
            </p>
          </div>

          {/* Province */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Province/Territory
            </label>
            <ProvinceSelector
              value={exportOptions.province}
              onChange={(value) => setExportOptions(prev => ({ ...prev, province: value }))}
              placeholder="Select province..."
              className="w-full"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              For proper tax code assignment
            </p>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Date Range
            </label>
            {exportOptions.format === 'xero-chart-of-accounts' ? (
              <div className="p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300">
                Not applicable for Chart of Accounts export
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="date"
                  value={exportOptions.dateRange.start}
                  onChange={(e) => setExportOptions(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, start: e.target.value }
                  }))}
                  className="w-full px-4 py-3 border border-purple-200 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-black dark:text-white transition-all duration-300 hover:border-purple-300 dark:hover:border-purple-500"
                />
                <input
                  type="date"
                  value={exportOptions.dateRange.end}
                  onChange={(e) => setExportOptions(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, end: e.target.value }
                  }))}
                  className="w-full px-4 py-3 border border-purple-200 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-black dark:text-white transition-all duration-300 hover:border-purple-300 dark:hover:border-purple-500"
                />
              </div>
            )}
          </div>
        </div>

        {/* Advanced Options */}
        <div className="mt-8">
          {exportOptions.format !== 'xero-chart-of-accounts' && (
            <>
              <button
                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                className="flex items-center space-x-2 text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-medium transition-colors duration-300"
              >
                <Settings className="w-4 h-4" />
                <span>Advanced Options</span>
              </button>

              {showAdvancedOptions && (
                <div className="mt-6 p-6 bg-purple-50/50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exportOptions.includeUncategorized}
                        onChange={(e) => setExportOptions(prev => ({ ...prev, includeUncategorized: e.target.checked }))}
                        className="rounded border-purple-300 dark:border-purple-600 text-purple-600 dark:text-purple-400 focus:ring-purple-500 w-4 h-4"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">Include uncategorized transactions</span>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exportOptions.onlyApproved}
                        onChange={(e) => setExportOptions(prev => ({ ...prev, onlyApproved: e.target.checked }))}
                        className="rounded border-purple-300 dark:border-purple-600 text-purple-600 dark:text-purple-400 focus:ring-purple-500 w-4 h-4"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">Only export approved transactions</span>
                    </label>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Validation Results */}
      {validation.errors.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-red-100 dark:bg-red-900/50 p-2 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-sm font-bold text-red-800 dark:text-red-200">Export Errors</h4>
          </div>
          <ul className="text-sm text-red-700 dark:text-red-300 space-y-2">
            {validation.errors.map((error, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="text-red-500 dark:text-red-400 mt-0.5">•</span>
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Export Success */}
      {exportResult && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="text-sm font-bold text-green-800 dark:text-green-200">Export Successful!</h4>
          </div>
          <div className="text-sm text-green-700 dark:text-green-300 space-y-2">
            <p><strong>File:</strong> {exportResult.filename}</p>
            <p><strong>Transactions:</strong> {exportResult.summary.totalTransactions}</p>
            <p><strong>Total Amount:</strong> ${exportResult.summary.totalAmount.toLocaleString('en-CA', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
      )}

      {/* Export Button */}
      <div className="flex items-center justify-between bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-xl p-6">
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {validation.isValid ? (
            <span className="flex items-center space-x-2 text-green-600 dark:text-green-400">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Ready to export {validation.stats.total} transactions</span>
            </span>
          ) : (
            <span className="flex items-center space-x-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">Please fix errors before exporting</span>
            </span>
          )}
        </div>

        <button
          onClick={handleExport}
          disabled={!validation.isValid || isExporting || transactions.length === 0}
          className="inline-flex items-center px-8 py-4 border border-transparent text-base font-semibold rounded-xl text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:shadow-lg hover:scale-105"
        >
          {isExporting ? (
            <>
              <Clock className="w-5 h-5 mr-3 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-5 h-5 mr-3" />
              Export for Accounting
            </>
          )}
        </button>
      </div>
    </div>
  );
} 