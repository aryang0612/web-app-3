'use client';

import React, { useState, useCallback } from 'react';
import { Transaction } from '../lib/types';
import { getSupabaseClient } from '../lib/supabase';

interface BulkPDFProcessorProps {
  onTransactionsExtracted: (transactions: Transaction[]) => void;
  onError: (error: string) => void;
  onProcessing: (isProcessing: boolean) => void;
}

interface ProcessingResult {
  fileName: string;
  success: boolean;
  transactions: Transaction[];
  error?: string;
  extractedText?: string[];
  confidence?: number;
}

export default function BulkPDFProcessor({ 
  onTransactionsExtracted, 
  onError, 
  onProcessing 
}: BulkPDFProcessorProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number; message: string }>({ 
    current: 0, 
    total: 0, 
    message: '' 
  });
  const [results, setResults] = useState<ProcessingResult[]>([]);

  const processMultiplePDFs = useCallback(async (files: File[]) => {
    setIsProcessing(true);
    onProcessing(true);
    setProgress({ current: 0, total: files.length, message: 'Starting bulk PDF processing...' });
    setResults([]);

    const allTransactions: Transaction[] = [];
    const processingResults: ProcessingResult[] = [];

    try {
      // Get authentication token
      const supabase = getSupabaseClient();
      const { data: { session } } = await supabase?.auth.getSession() || { data: { session: null } };
      
      const headers: Record<string, string> = {};
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress({ 
          current: i + 1, 
          total: files.length, 
          message: `Processing ${file.name} (${i + 1}/${files.length})...` 
        });

        console.log(`📄 Processing file ${i + 1}/${files.length}: ${file.name}`);

        try {
          // Process individual PDF
          const formData = new FormData();
          formData.append('file', file);

          const response = await fetch('/api/process-pdf', {
            method: 'POST',
            headers,
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}`);
          }

          const result = await response.json();

          if (result.success) {
            const fileTransactions = result.transactions.map((tx: Transaction) => ({
              ...tx,
              id: `${file.name}-${tx.id}`,
              source: file.name,
              originalId: tx.id
            }));

            allTransactions.push(...fileTransactions);

            processingResults.push({
              fileName: file.name,
              success: true,
              transactions: fileTransactions,
              extractedText: result.extractedText,
              confidence: result.confidence
            });

            console.log(`✅ Successfully processed ${file.name}: ${fileTransactions.length} transactions`);
          } else {
            throw new Error(result.error || 'Unknown processing error');
          }

        } catch (error) {
          console.error(`❌ Failed to process ${file.name}:`, error);
          
          processingResults.push({
            fileName: file.name,
            success: false,
            transactions: [],
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }

        // Small delay to prevent overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      setResults(processingResults);

      if (allTransactions.length === 0) {
        onError('No transactions could be extracted from any of the PDF files. Please check if the files contain transaction data.');
        return;
      }

      console.log(`✅ Bulk processing complete: ${allTransactions.length} total transactions from ${files.length} files`);
      onTransactionsExtracted(allTransactions);

    } catch (error) {
      console.error('❌ Bulk PDF processing error:', error);
      onError(`Bulk processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
      onProcessing(false);
      setProgress({ current: 0, total: 0, message: '' });
    }
  }, [onTransactionsExtracted, onError, onProcessing]);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const pdfFiles = Array.from(files).filter(file => 
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      );
      
      if (pdfFiles.length === 0) {
        onError('No PDF files selected. Please select PDF files only.');
        return;
      }
      
      processMultiplePDFs(pdfFiles);
    }
    event.target.value = '';
  }, [processMultiplePDFs, onError]);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      const pdfFiles = Array.from(files).filter(file => 
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      );
      
      if (pdfFiles.length === 0) {
        onError('No PDF files found. Please drop PDF files only.');
        return;
      }
      
      processMultiplePDFs(pdfFiles);
    }
  }, [processMultiplePDFs, onError]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* File Upload Area */}
      <div 
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          isProcessing 
            ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-slate-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-500'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="space-y-4">
          <div className="text-4xl">📄</div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {isProcessing ? 'Processing PDF Files...' : 'Upload Multiple PDF Statements'}
          </h3>
          <p className="text-slate-600 dark:text-gray-400">
            {isProcessing 
              ? `Processing ${progress.current} of ${progress.total} files...`
              : 'Drag and drop multiple PDF bank statements here, or click to browse'
            }
          </p>
          
          {!isProcessing && (
            <button
              onClick={() => document.getElementById('bulk-pdf-input')?.click()}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Choose PDF Files
            </button>
          )}
          
          <input
            id="bulk-pdf-input"
            type="file"
            accept=".pdf"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* Progress Display */}
      {isProcessing && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
              {progress.message}
            </span>
            <span className="text-sm text-blue-700 dark:text-blue-300">
              {progress.current}/{progress.total}
            </span>
          </div>
          <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Results Summary */}
      {results.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Processing Results
          </h4>
          
          <div className="space-y-3">
            {results.map((result, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-slate-200 dark:border-gray-600 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${result.success ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {result.fileName}
                  </span>
                </div>
                <div className="text-sm text-slate-600 dark:text-gray-400">
                  {result.success ? (
                    <span className="text-green-600 dark:text-green-400">
                      {result.transactions.length} transactions
                    </span>
                  ) : (
                    <span className="text-red-600 dark:text-red-400">
                      {result.error}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-gray-600">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-gray-300">
                Total Transactions
              </span>
              <span className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                {results.reduce((sum, result) => sum + result.transactions.length, 0)}
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-sm font-medium text-slate-700 dark:text-gray-300">
                Success Rate
              </span>
              <span className="text-sm text-slate-600 dark:text-gray-400">
                {results.filter(r => r.success).length}/{results.length} files
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 