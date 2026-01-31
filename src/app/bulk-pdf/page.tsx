'use client';

import React, { useState } from 'react';
import BulkPDFProcessor from '../../components/BulkPDFProcessor';
import { Transaction } from '../../lib/types';
import { useRouter } from 'next/navigation';
import NavigationBar from '../../components/NavigationBar';

export default function BulkPDFPage() {
  const [extractedTransactions, setExtractedTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  const handleTransactionsExtracted = (transactions: Transaction[]) => {
    setExtractedTransactions(transactions);
    setError('');
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setExtractedTransactions([]);
  };

  const handleProcessing = (processing: boolean) => {
    setIsProcessing(processing);
  };

  const handleContinueToApp = () => {
    if (extractedTransactions.length > 0) {
      localStorage.setItem('pdfTransactions', JSON.stringify(extractedTransactions));
      router.push('/dashboard');
    }
  };

  return (
    <div 
      className="min-h-screen"
      style={{ backgroundColor: 'var(--theme-bg-primary)' }}
    >
      <NavigationBar activeSection="dashboard" />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Bulk PDF Statement Processor
            </h1>
            <p className="text-lg text-slate-600 dark:text-gray-400 max-w-3xl mx-auto">
              Upload multiple PDF bank statements at once and extract all transactions automatically. 
              Perfect for processing monthly statements, quarterly reports, or multiple account statements.
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
              <div className="flex items-center">
                <div className="text-red-600 dark:text-red-400 text-xl mr-3">⚠️</div>
                <div>
                  <h3 className="text-red-800 dark:text-red-200 font-medium">Processing Error</h3>
                  <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Bulk PDF Processor */}
          <div className="mb-8">
            <BulkPDFProcessor
              onTransactionsExtracted={handleTransactionsExtracted}
              onError={handleError}
              onProcessing={handleProcessing}
            />
          </div>

          {/* Results Display */}
          {extractedTransactions.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
                  Extracted Transactions
                </h2>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-slate-600 dark:text-gray-400">
                    {extractedTransactions.length} transactions found
                  </span>
                  <button
                    onClick={handleContinueToApp}
                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                  >
                    Continue to App
                  </button>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-gray-600">
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-gray-300">Source</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-gray-300">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-gray-300">Description</th>
                      <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-gray-300">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {extractedTransactions.slice(0, 20).map((transaction, index) => (
                      <tr key={transaction.id || index} className="border-b border-slate-100 dark:border-gray-700">
                        <td className="py-3 px-4 text-slate-600 dark:text-gray-400 text-xs">
                          {transaction.source}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-gray-400">
                          {new Date(transaction.date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-slate-900 dark:text-white">
                          {transaction.description}
                        </td>
                        <td className={`py-3 px-4 text-right font-medium ${
                          transaction.amount >= 0 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {transaction.amount >= 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {extractedTransactions.length > 20 && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-slate-600 dark:text-gray-400">
                    Showing first 20 of {extractedTransactions.length} transactions
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Features Section */}
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-4">📁</div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Multiple Files
              </h3>
              <p className="text-slate-600 dark:text-gray-400">
                Process dozens of PDF statements at once with batch processing
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-4">⚡</div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Fast Processing
              </h3>
              <p className="text-slate-600 dark:text-gray-400">
                Parallel processing with real-time progress tracking
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Detailed Results
              </h3>
              <p className="text-slate-600 dark:text-gray-400">
                Individual file results with success rates and error reporting
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200 mb-3">
              How to Use
            </h3>
            <div className="space-y-2 text-sm text-blue-800 dark:text-blue-300">
              <p>1. <strong>Select Files:</strong> Choose multiple PDF bank statements from your computer</p>
              <p>2. <strong>Upload:</strong> Drag and drop files or click "Choose PDF Files"</p>
              <p>3. <strong>Process:</strong> Watch real-time progress as each file is processed</p>
              <p>4. <strong>Review:</strong> Check the results summary for each file</p>
              <p>5. <strong>Continue:</strong> Click "Continue to App" to use the extracted transactions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 