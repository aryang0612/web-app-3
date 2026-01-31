'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { PDFDocument } from 'pdf-lib';
import { createWorker } from 'tesseract.js';
import { Transaction } from '../lib/types';
import { configurePDFWorker } from '../lib/pdfConfig';

interface PDFProcessorProps {
  onTransactionsExtracted: (transactions: Transaction[]) => void;
  onError: (error: string) => void;
  onProcessing: (isProcessing: boolean) => void;
}

interface ExtractedText {
  page: number;
  text: string;
  confidence: number;
}

export default function PDFProcessor({ 
  onTransactionsExtracted, 
  onError, 
  onProcessing 
}: PDFProcessorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [extractedText, setExtractedText] = useState<ExtractedText[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number; message: string }>({ 
    current: 0, 
    total: 0, 
    message: '' 
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Configure PDF.js worker for react-pdf
  useEffect(() => {
    configurePDFWorker();
  }, []);

  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.includes('pdf')) {
      onError('Please select a valid PDF file');
      return;
    }

    setFile(selectedFile);
    setCurrentPage(1);
    setExtractedText([]);
    setProgress({ current: 0, total: 0, message: 'Loading PDF...' });
  }, [onError]);

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setProgress({ current: 0, total: numPages, message: 'PDF loaded successfully' });
  }, []);

  const extractTextFromPage = useCallback(async (pageNumber: number): Promise<ExtractedText> => {
    try {
      // Method 1: Try to extract text directly from PDF using PDF.js
      const arrayBuffer = await file!.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      
      if (textContent && textContent.items && textContent.items.length > 0) {
        const text = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        
        return {
          page: pageNumber,
          text,
          confidence: 0.9
        };
      }

      // Method 2: Use OCR for scanned PDFs or when text extraction fails
      setProgress({ 
        current: pageNumber, 
        total: numPages, 
        message: `Processing page ${pageNumber} with OCR...` 
      });

      const worker = await createWorker('eng');
      const { data: { text } } = await worker.recognize(file!);
      await worker.terminate();

      return {
        page: pageNumber,
        text,
        confidence: 0.7
      };
    } catch (error) {
      console.error(`Error extracting text from page ${pageNumber}:`, error);
      return {
        page: pageNumber,
        text: '',
        confidence: 0
      };
    }
  }, [file, numPages]);

  const processAllPages = useCallback(async () => {
    if (!file || numPages === 0) return;

    setIsProcessing(true);
    onProcessing(true);
    setProgress({ current: 0, total: numPages, message: 'Starting text extraction...' });

    try {
      const extractedPages: ExtractedText[] = [];
      
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        setProgress({ 
          current: pageNum, 
          total: numPages, 
          message: `Processing page ${pageNum}/${numPages}...` 
        });
        
        const pageText = await extractTextFromPage(pageNum);
        extractedPages.push(pageText);
        
        // Small delay to prevent overwhelming the system
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      setExtractedText(extractedPages);
      
      // Parse transactions from extracted text
      const transactions = parseTransactionsFromText(extractedPages);
      onTransactionsExtracted(transactions);
      
      setProgress({ 
        current: numPages, 
        total: numPages, 
        message: `Successfully extracted ${transactions.length} transactions` 
      });
      
    } catch (error) {
      console.error('Error processing PDF:', error);
      onError('Failed to process PDF. Please try again.');
    } finally {
      setIsProcessing(false);
      onProcessing(false);
    }
  }, [file, numPages, extractTextFromPage, onTransactionsExtracted, onError, onProcessing]);

  const parseTransactionsFromText = (extractedPages: ExtractedText[]): Transaction[] => {
    const transactions: Transaction[] = [];
    const allText = extractedPages.map(page => page.text).join('\n');
    
    // Common patterns for transaction extraction
    const patterns = [
      // Date + Description + Amount pattern
      /(\d{1,2}\/\d{1,2}\/\d{2,4})\s+(.+?)\s+([+-]?\$?\d+,?\d*\.?\d*)/gi,
      // Amount + Date + Description pattern
      /([+-]?\$?\d+,?\d*\.?\d*)\s+(\d{1,2}\/\d{1,2}\/\d{2,4})\s+(.+?)(?=\n|$)/gi,
      // Description + Amount pattern (with date context)
      /(.+?)\s+([+-]?\$?\d+,?\d*\.?\d*)\s*$/gm
    ];

    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(allText)) !== null) {
        try {
          const transaction = createTransactionFromMatch(match, pattern);
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse transaction from match:', match);
        }
      }
    });

    return transactions;
  };

  const createTransactionFromMatch = (match: RegExpExecArray, pattern: RegExp): Transaction | null => {
    try {
      let date = '';
      let description = '';
      let amountStr = '';

      if (pattern.source.includes('Date.*Description.*Amount')) {
        [, date, description, amountStr] = match;
      } else if (pattern.source.includes('Amount.*Date.*Description')) {
        [, amountStr, date, description] = match;
      } else {
        [, description, amountStr] = match;
        // Try to find date in nearby context
        date = extractDateFromContext(match.input, match.index);
      }

      if (!date || !description || !amountStr) return null;

      const parsedAmount = parseAmount(amountStr);
      const parsedDate = parseDate(date);

      if (!parsedDate || parsedAmount === null) return null;

      return {
        id: `pdf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        date: parsedDate,
        description: description.trim(),
        originalDescription: description.trim(),
        amount: parsedAmount,
        source: file?.name || 'PDF Import'
      };
    } catch (error) {
      console.warn('Error creating transaction:', error);
      return null;
    }
  };

  const parseAmount = (amountStr: string): number | null => {
    try {
      // Remove currency symbols and commas
      const cleanAmount = amountStr.replace(/[$,]/g, '');
      const parsed = parseFloat(cleanAmount);
      return isNaN(parsed) ? null : parsed;
    } catch {
      return null;
    }
  };

  const parseDate = (dateStr: string): string | null => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return null;
      return date.toISOString().split('T')[0];
    } catch {
      return null;
    }
  };

  const extractDateFromContext = (text: string, matchIndex: number): string => {
    // Look for date patterns near the match
    const contextStart = Math.max(0, matchIndex - 100);
    const contextEnd = Math.min(text.length, matchIndex + 100);
    const context = text.substring(contextStart, contextEnd);
    
    const datePattern = /(\d{1,2}\/\d{1,2}\/\d{2,4})/;
    const dateMatch = context.match(datePattern);
    return dateMatch ? dateMatch[1] : '';
  };

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.includes('pdf')) {
      setFile(droppedFile);
      setCurrentPage(1);
      setExtractedText([]);
    }
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* File Upload Area */}
      <div 
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          file 
            ? 'border-green-300 bg-green-50 dark:bg-green-900/20' 
            : 'border-slate-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-500'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="space-y-4">
          <div className="text-4xl">📄</div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {file ? 'PDF File Selected' : 'Upload PDF Statement'}
          </h3>
          <p className="text-slate-600 dark:text-gray-400">
            {file 
              ? `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`
              : 'Drag and drop your PDF bank statement here, or click to browse'
            }
          </p>
          
          {!file && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Choose PDF File
            </button>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* PDF Preview */}
      {file && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
              PDF Preview
            </h4>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600 dark:text-gray-400">
                Page {currentPage} of {numPages}
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                  className="px-3 py-1 bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 rounded hover:bg-slate-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(numPages, currentPage + 1))}
                  disabled={currentPage >= numPages}
                  className="px-3 py-1 bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 rounded hover:bg-slate-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
          
          <div className="border border-slate-200 dark:border-gray-600 rounded-lg overflow-hidden">
            <Document
              file={file}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={<div className="p-8 text-center">Loading PDF...</div>}
              error={<div className="p-8 text-center text-red-600">Error loading PDF</div>}
            >
              <Page 
                pageNumber={currentPage} 
                width={600}
                loading={<div className="p-8 text-center">Loading page...</div>}
              />
            </Document>
          </div>
        </div>
      )}

      {/* Processing Controls */}
      {file && numPages > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
              Extract Transactions
            </h4>
            
            {progress.message && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                    {progress.message}
                  </span>
                  {progress.total > 0 && (
                    <span className="text-sm text-blue-700 dark:text-blue-300">
                      {progress.current}/{progress.total}
                    </span>
                  )}
                </div>
                {progress.total > 0 && (
                  <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(progress.current / progress.total) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            )}
            
            <button
              onClick={processAllPages}
              disabled={isProcessing}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isProcessing ? 'Processing...' : `Extract from ${numPages} page${numPages > 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      )}

      {/* Extracted Text Preview */}
      {extractedText.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 p-6">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Extracted Text Preview
          </h4>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {extractedText.map((page, index) => (
              <div key={index} className="border border-slate-200 dark:border-gray-600 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-gray-300">
                    Page {page.page}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-gray-400">
                    Confidence: {Math.round(page.confidence * 100)}%
                  </span>
                </div>
                <div className="text-sm text-slate-600 dark:text-gray-400 whitespace-pre-wrap">
                  {page.text.substring(0, 500)}
                  {page.text.length > 500 && '...'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 