'use client';
import React, { useState, useCallback } from 'react';
import { CSVProcessor } from '../lib/csvProcessor';
import { ValidationResult, Transaction, BankFormat } from '../lib/types';
import { DuplicateDetectionResult } from '../lib/duplicateDetector';
import { CommonIcons, AppIcons } from '../lib/iconSystem';
import { useFinancialData } from '../context/FinancialDataContext';
import { categorizeAccountType } from '../lib/reportGenerator';
import { ProgressBar } from './ProgressBar';
import AccountMappingDialog from './AccountMappingDialog';
import { createTransferMatchingEngine } from '../lib/transferMatchingEngine';
import { useAuth } from '../context/AuthContext';
import BankLogoGrid from './BankLogoGrid';
import PDFProcessor from './PDFProcessor';
import PDFPreview from './PDFPreview';
import { getSupabaseClient } from '../lib/supabase';
import { EnhancedPDFService } from '../lib/enhancedPdfService';
import { configurePDFWorker } from '../lib/pdfConfig';

interface FileUploadProps {
  onFileProcessed: (data: {
    transactions: Transaction[];
    validation: ValidationResult;
    bankFormat: BankFormat | 'Unknown';
    duplicateResult?: DuplicateDetectionResult;
    stats: any;
    fileName?: string;
    fileSize?: number;
    detectedBank?: string;
  }) => void;
  onError: (error: string, fileName?: string) => void;
  disabled: boolean;
  aiModeEnabled?: boolean; // NEW: AI mode toggle
  onProcessingStateChange?: (isProcessing: boolean, step?: string, progress?: number) => void;
}

export default function FileUpload({ onFileProcessed, onError, disabled, aiModeEnabled = false, onProcessingStateChange }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  
  // Multi-account upload state
  const [showAccountMapping, setShowAccountMapping] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isMultiAccountMode, setIsMultiAccountMode] = useState(false);
  
  // PDF preview state
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [detectedBank, setDetectedBank] = useState<string>('');
  const [bankConfidence, setBankConfidence] = useState<number>(0);

  const { setFinancialData, setIsSample } = useFinancialData();
  const { user } = useAuth();
  const csvProcessor = new CSVProcessor();

  // Helper to map uploaded transactions to report Transaction type
  function mapToReportTransaction(tx: any): import('../lib/reportGenerator').Transaction {
    // Infer type from accountCode or category
    let type: 'income' | 'expense' | 'asset' | 'liability' | 'equity' = 'expense';
    if (tx.accountCode) {
      type = categorizeAccountType(tx.accountCode);
    } else if (tx.category) {
      const cat = tx.category.toLowerCase();
      if (cat.includes('revenue') || cat.includes('income')) type = 'income';
      else if (cat.includes('asset')) type = 'asset';
      else if (cat.includes('liability')) type = 'liability';
      else if (cat.includes('equity')) type = 'equity';
      else type = 'expense';
    }
    return {
      id: tx.id,
      date: new Date(tx.date),
      description: tx.description,
      amount: tx.amount,
      category: tx.category || '',
      accountCode: tx.accountCode || '',
      type,
    };
  }

  const handlePDFPreview = async (file: File) => {
    try {
      console.log('🔍 Detecting bank type for PDF preview...');
      
      // Use client-side PDF processing for preview
      const enhancedPdfService = EnhancedPDFService.getInstance();
      
      // Quick text extraction for bank detection
      const arrayBuffer = await file.arrayBuffer();
      const textContent = await extractTextForPreview(arrayBuffer);
      
      console.log('📄 Extracted text for preview:', textContent.substring(0, 500));
      
      if (textContent && textContent.trim().length > 0) {
        // Enhanced bank detection with multiple strategies
        const bankDetection = await detectBankTypeEnhanced(textContent, file.name);
        console.log('🏦 Enhanced bank detection result:', bankDetection);
        
        if (bankDetection.bankType !== 'Unknown') {
          setDetectedBank(bankDetection.bankType);
          setBankConfidence(bankDetection.confidence * 100);
        } else {
          console.log('⚠️ No bank detected, text content:', textContent.substring(0, 200));
        }
      } else {
        console.log('⚠️ No text content extracted from PDF');
      }
    } catch (error) {
      console.warn('Bank detection failed for preview:', error);
    }
    
    setPreviewFile(file);
    setShowPDFPreview(true);
  };

  // Enhanced bank detection function
  const detectBankTypeEnhanced = async (text: string, fileName: string): Promise<{ bankType: string; confidence: number }> => {
    const enhancedPdfService = EnhancedPDFService.getInstance();
    
    // Strategy 1: Use the existing EnhancedPDFService detection
    const primaryDetection = enhancedPdfService.detectBankType(text);
    console.log('🔍 Primary detection result:', primaryDetection);
    
    if (primaryDetection.bankType !== 'Unknown') {
      return primaryDetection;
    }
    
    // Strategy 2: Enhanced pattern matching with more flexible patterns
    const enhancedPatterns = [
      // RBC patterns
      { patterns: [/royal\s*bank/i, /rbc\s*advantage/i, /rbc\s*online/i, /rbc\s*business/i], bank: 'RBC', confidence: 0.85 },
      // TD patterns  
      { patterns: [/td\s*canada/i, /td\s*bank/i, /td\s*business/i, /td\s*online/i], bank: 'TD', confidence: 0.85 },
      // BMO patterns
      { patterns: [/bank\s*of\s*montreal/i, /bmo\s*bank/i, /bmo\s*business/i, /bmo\s*online/i], bank: 'BMO', confidence: 0.85 },
      // Scotia patterns
      { patterns: [/scotiabank/i, /scotia\s*bank/i, /scotia\s*business/i, /scotia\s*online/i], bank: 'Scotia', confidence: 0.85 },
      // CIBC patterns
      { patterns: [/cibc/i, /canadian\s*imperial/i, /imperial\s*bank/i], bank: 'CIBC', confidence: 0.85 }
    ];
    
    for (const { patterns, bank, confidence } of enhancedPatterns) {
      for (const pattern of patterns) {
        if (pattern.test(text)) {
          console.log(`✅ Enhanced pattern matched for ${bank}:`, pattern.source);
          return { bankType: bank, confidence };
        }
      }
    }
    
    // Strategy 3: Check filename for bank indicators
    const fileNameLower = fileName.toLowerCase();
    const fileNamePatterns = [
      { pattern: /rbc/i, bank: 'RBC', confidence: 0.7 },
      { pattern: /td/i, bank: 'TD', confidence: 0.7 },
      { pattern: /bmo/i, bank: 'BMO', confidence: 0.7 },
      { pattern: /scotia/i, bank: 'Scotia', confidence: 0.7 },
      { pattern: /cibc/i, bank: 'CIBC', confidence: 0.7 }
    ];
    
    for (const { pattern, bank, confidence } of fileNamePatterns) {
      if (pattern.test(fileNameLower)) {
        console.log(`✅ Filename pattern matched for ${bank}:`, pattern.source);
        return { bankType: bank, confidence };
      }
    }
    
    return { bankType: 'Unknown', confidence: 0 };
  };

  const extractTextForPreview = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    if (typeof window === 'undefined') return '';
    
    try {
      console.log('🔍 Starting enhanced PDF text extraction for preview...');
      
      // Ensure PDF.js worker is configured
      configurePDFWorker();
      
      const { getDocument } = await import('pdfjs-dist');
      const pdfjs = await import('pdfjs-dist');
      
      const pdf = await getDocument({ data: arrayBuffer }).promise;
      console.log(`📄 PDF loaded, pages: ${pdf.numPages}`);
      
      // Enhanced text extraction - check more pages and capture headers/footers
      let allText = '';
      const pagesToCheck = Math.min(5, pdf.numPages); // Increased from 3 to 5
      
      for (let pageNum = 1; pageNum <= pagesToCheck; pageNum++) {
        try {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          if (textContent && textContent.items && textContent.items.length > 0) {
            // Enhanced text extraction with better formatting
            const pageText = textContent.items
              .map((item: any) => {
                // Preserve some formatting and spacing
                const text = item.str || '';
                // Add line breaks for items with significant vertical spacing
                if (item.transform && item.transform[5] !== undefined) {
                  return text + ' ';
                }
                return text;
              })
              .join(' ');
            
            allText += pageText + '\n';
            console.log(`✅ Page ${pageNum}: ${pageText.length} characters`);
            
            // Log first 100 characters of each page for debugging
            if (pageText.length > 0) {
              console.log(`📄 Page ${pageNum} preview:`, pageText.substring(0, 100));
            }
          } else {
            console.log(`⚠️ Page ${pageNum}: No text content`);
          }
        } catch (pageError) {
          console.warn(`❌ Page ${pageNum} error:`, pageError);
        }
      }
      
      // Also try to extract text from the last page (often has bank info)
      if (pdf.numPages > pagesToCheck) {
        try {
          const lastPage = await pdf.getPage(pdf.numPages);
          const lastPageTextContent = await lastPage.getTextContent();
          
          if (lastPageTextContent && lastPageTextContent.items && lastPageTextContent.items.length > 0) {
            const lastPageText = lastPageTextContent.items.map((item: any) => item.str).join(' ');
            allText += '\n' + lastPageText;
            console.log(`✅ Last page (${pdf.numPages}): ${lastPageText.length} characters`);
          }
        } catch (lastPageError) {
          console.warn(`❌ Last page error:`, lastPageError);
        }
      }
      
      console.log(`📄 Total extracted text: ${allText.length} characters`);
      console.log(`📄 Text preview:`, allText.substring(0, 300));
      return allText.trim();
      
    } catch (error) {
      console.warn('PDF preview text extraction failed:', error);
    }
    
    return '';
  };

  const processFile = useCallback(async (file: File) => {
    const fileExtension = file.name.toLowerCase().split('.').pop();
    
    // Enhanced file type detection with explicit CSV and PDF checks
    const isCSVFile = (file.type === 'text/csv' || file.name.endsWith('.csv') || fileExtension === 'csv');
    const isPDFFile = (file.type === 'application/pdf' || file.name.endsWith('.pdf') || fileExtension === 'pdf');
    
    console.log(`🔍 File type detection for "${file.name}":`, {
      fileName: file.name,
      mimeType: file.type,
      fileExtension,
      isCSVFile,
      isPDFFile
    });
    
    if (!isCSVFile && !isPDFFile) {
      onError('Please upload a CSV or PDF file only', file.name);
      return;
    }

    setIsProcessing(true);
    setUploadedFile(file);
    setProgress(0);
    onProcessingStateChange?.(true, 'Starting file processing...', 0);
    
    try {
      let result;
      
                if (isPDFFile) {
            console.log('📄 Routing to PDF processor...');
            
            setProcessingStep('Processing PDF file...');
            onProcessingStateChange?.(true, 'Processing PDF file...', 10);
            
            // Use client-side PDF processing
            const enhancedPdfService = EnhancedPDFService.getInstance();
            const pdfResult = await enhancedPdfService.processPDF(file, {
              enableOCR: true,
              language: 'eng',
              maxPages: 50,
              confidenceThreshold: 0.6
            });
        
        if (!pdfResult.success) {
          throw new Error(pdfResult.error || 'Failed to process PDF');
        }
        
        setProcessingStep('Processing extracted transactions...');
        onProcessingStateChange?.(true, 'Processing extracted transactions...', 50);
        
        // Convert extracted transactions to the expected format
        const transactions = pdfResult.transactions.map((tx: Transaction) => ({
          ...tx,
          accountCode: '',
          category: '',
          confidence: 0,
          isTransfer: false,
          transferType: null
        }));
        
        result = {
          transactions,
          validation: { isValid: true, errors: [], warnings: [] },
          bankFormat: pdfResult.bankType as BankFormat | 'Unknown',
          stats: {
            total: transactions.length,
            categorized: 0,
            highConfidence: 0,
            needsReview: transactions.length
          }
        };
      } else if (isCSVFile) {
        console.log('📊 Routing to CSV processor...');
        setProcessingStep('Processing CSV file...');
        if (typeof csvProcessor.parseAndCategorizeCSV === 'function' && csvProcessor.parseAndCategorizeCSV.length > 1) {
          result = await csvProcessor.parseAndCategorizeCSV(file, setProgress, aiModeEnabled);
        } else {
          result = await csvProcessor.parseAndCategorizeCSV(file, undefined, aiModeEnabled);
        }
      } else {
        throw new Error('Unable to determine file type for processing');
      }
      
      // CRITICAL: Pre-process transactions to ensure E-Transfers and Cheques are properly categorized
      if (result.transactions && result.transactions.length > 0) {
        console.log('🔍 Pre-processing transactions to detect E-Transfers and Cheques...');
        result.transactions = result.transactions.map((tx: Transaction) => {
          const description = tx.description.toLowerCase();
          
          // Check for E-Transfer variants - but distinguish between actual transfers and fees
          // IMPROVED: More specific pattern that excludes fees
          if (/e[\-\s]*transfer|e[\-\s]*tfr|etrnsfr|^etr$|etfr|debit\s*memo.*interac|service\s*charge.*interac.*e[\-\s]*transfer/i.test(description)) {
            // IMPROVED: Better fee detection - check for fee keywords first
            if (/fee|charge|admin|service/i.test(description) || 
                description.includes('e-transfer fee') || 
                description.includes('etransfer fee') || 
                description.includes('e-tfr fee') ||
                description.includes('etfr fee') ||
                description.includes('e transfer fee')) {
              console.log(`🔹 E-Transfer FEE detected: "${tx.description}" - not setting to manual review`);
              return tx; // Don't categorize fees as E-Transfers for manual review
            }
            
            console.log(`🔹 E-Transfer detected: "${tx.description}" - setting to manual review`);
            return {
              ...tx,
              accountCode: 'E-Transfer – Manual Review Required',
              category: 'E-Transfer – Manual Review Required',
              confidence: 100,
              isTransfer: true,
              transferType: 'e_transfer'
            };
          }
          
          // Check for Cheque variants
          if (/cheque|chq|check/i.test(description)) {
            console.log(`🔹 Cheque detected: "${tx.description}" - setting to manual review`);
            return {
              ...tx,
              accountCode: 'Cheque – Manual Review Required',
              category: 'Cheque – Manual Review Required',
              confidence: 100,
              isTransfer: true,
              transferType: 'cheque'
            };
          }
          
          return tx;
        });
      }
      
      // Map transactions for reports
      if (!result.transactions || result.transactions.length === 0) {
        onError('No transactions found in file. Please check your headers and data.', file.name);
        return;
      }
      const reportTransactions = result.transactions.map(mapToReportTransaction);
      // Set context for reports
      let startDate = new Date();
      let endDate = new Date();
      if (reportTransactions.length > 0) {
        startDate = new Date(Math.min(...reportTransactions.map((tx: any) => tx.date.getTime())));
        endDate = new Date(Math.max(...reportTransactions.map((tx: any) => tx.date.getTime())));
      }
      const companyName = 'Uploaded File';
      setFinancialData({
        transactions: reportTransactions,
        startDate,
        endDate,
        companyName,
        reportDate: new Date(),
      });
      setIsSample(false);
      // Ensure correct type for bankFormat and add file information
      const processedResult = { 
        ...result, 
        bankFormat: result.bankFormat as BankFormat | 'Unknown',
        fileName: file.name,
        fileSize: file.size,
        detectedBank: detectedBank
      };
      onFileProcessed(processedResult);
    } catch (error) {
      console.error('File processing error:', error);
      onError(error instanceof Error ? error.message : 'Failed to process file', file.name);
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
      setProgress(0);
      onProcessingStateChange?.(false, '', 0);
    }
  }, [onFileProcessed, onError, csvProcessor, setFinancialData, setIsSample]);

  // Multi-file processing logic - process each file individually
  const processMultipleFiles = useCallback(async (files: File[]) => {
    console.log(`🔄 Processing ${files.length} files individually`);
    
    setIsProcessing(true);
    setUploadedFile(null);
    setProgress(0);
    onProcessingStateChange?.(true, `Processing ${files.length} files...`, 0);
    
    let currentFileIndex = 0;
    const totalFiles = files.length;
    
    try {
      for (const file of files) {
        currentFileIndex++;
        const fileExtension = file.name.toLowerCase().split('.').pop();
        
        // Enhanced file type detection
        const isCSVFile = (file.type === 'text/csv' || file.name.endsWith('.csv') || fileExtension === 'csv');
        const isPDFFile = (file.type === 'application/pdf' || file.name.endsWith('.pdf') || fileExtension === 'pdf');
        
        if (!isCSVFile && !isPDFFile) {
          console.warn(`⚠️ Skipping unsupported file: ${file.name}`);
          continue;
        }
        
        setProcessingStep(`Processing file ${currentFileIndex} of ${totalFiles}: ${file.name}`);
        const fileProgress = ((currentFileIndex - 1) / totalFiles) * 100;
        setProgress(fileProgress);
        onProcessingStateChange?.(true, `Processing file ${currentFileIndex} of ${totalFiles}: ${file.name}`, fileProgress);
        
        console.log(`🔄 Processing file ${currentFileIndex}/${totalFiles}: ${file.name}`);
        
        try {
          let result;
          
          if (isPDFFile) {
            console.log(`📄 Processing PDF: ${file.name}`);
            
            // Use the API route for PDF processing
            const formData = new FormData();
            formData.append('file', file);
            
            // Get the current session for authentication
            const supabase = getSupabaseClient();
            const { data: { session } } = await supabase?.auth.getSession() || { data: { session: null } };
            
            const headers: Record<string, string> = {};
            if (session?.access_token) {
              headers['Authorization'] = `Bearer ${session.access_token}`;
            }
            
            const response = await fetch('/api/process-pdf', {
              method: 'POST',
              headers,
              body: formData,
            });
            
            if (!response.ok) {
              const errorData = await response.json();
              console.error(`❌ PDF processing failed for ${file.name}:`, errorData.error);
              continue; // Skip this file but continue with others
            }
            
            const pdfResult = await response.json();
            
            if (!pdfResult.success) {
              console.error(`❌ PDF processing failed for ${file.name}:`, pdfResult.error);
              continue; // Skip this file but continue with others
            }
            
            // Convert extracted transactions to the expected format
            const transactions = pdfResult.transactions.map((tx: Transaction) => ({
              ...tx,
              accountCode: '',
              category: '',
              confidence: 0,
              isTransfer: false,
              transferType: null
            }));
            
            result = {
              transactions,
              validation: { isValid: true, errors: [], warnings: [] },
              bankFormat: 'Unknown' as BankFormat | 'Unknown',
              stats: {
                total: transactions.length,
                categorized: 0,
                highConfidence: 0,
                needsReview: transactions.length
              }
            };
          } else {
            console.log(`📊 Processing CSV: ${file.name}`);
            if (typeof csvProcessor.parseAndCategorizeCSV === 'function' && csvProcessor.parseAndCategorizeCSV.length > 1) {
              result = await csvProcessor.parseAndCategorizeCSV(file, (progress) => {
                const overallProgress = fileProgress + (progress / totalFiles);
                setProgress(overallProgress);
              }, aiModeEnabled);
            } else {
              result = await csvProcessor.parseAndCategorizeCSV(file, undefined, aiModeEnabled);
            }
          }
          
          if (result && result.transactions && result.transactions.length > 0) {
            // CRITICAL: Pre-process transactions to detect E-Transfers and Cheques
            console.log('🔍 Pre-processing transactions to detect E-Transfers and Cheques...');
            result.transactions = result.transactions.map((tx: Transaction) => {
              const description = tx.description.toLowerCase();
              
              // Check for E-Transfer variants - but distinguish between actual transfers and fees
              // IMPROVED: More specific pattern that excludes fees
              if (/e[\-\s]*transfer|e[\-\s]*tfr|etrnsfr|^etr$|etfr|debit\s*memo.*interac|service\s*charge.*interac.*e[\-\s]*transfer/i.test(description)) {
                // IMPROVED: Better fee detection - check for fee keywords first
                if (/fee|charge|admin|service/i.test(description) || 
                    description.includes('e-transfer fee') || 
                    description.includes('etransfer fee') || 
                    description.includes('e-tfr fee') ||
                    description.includes('etfr fee') ||
                    description.includes('e transfer fee')) {
                  console.log(`🔹 E-Transfer FEE detected: "${tx.description}" - not setting to manual review`);
                  return tx; // Don't categorize fees as E-Transfers for manual review
                }
                
                console.log(`🔹 E-Transfer detected: "${tx.description}" - setting to manual review`);
                return {
                  ...tx,
                  accountCode: 'E-Transfer – Manual Review Required',
                  category: 'E-Transfer – Manual Review Required',
                  confidence: 100,
                  isTransfer: true,
                  transferType: 'e_transfer'
                };
              }
              
              // Check for Cheque variants
              if (/cheque|chq|check/i.test(description)) {
                console.log(`🔹 Cheque detected: "${tx.description}" - setting to manual review`);
                return {
                  ...tx,
                  accountCode: 'Cheque – Manual Review Required',
                  category: 'Cheque – Manual Review Required',
                  confidence: 100,
                  isTransfer: true,
                  transferType: 'cheque'
                };
              }
              
              return tx;
            });
            
            // Process each file individually and call onFileProcessed for each
            const individualResult = {
              transactions: result.transactions,
              validation: result.validation,
              bankFormat: result.bankFormat as BankFormat | 'Unknown',
              duplicateResult: { duplicateGroups: [], cleanTransactions: result.transactions, duplicateCount: 0 },
              stats: result.stats,
              fileName: file.name,
              fileSize: file.size,
              detectedBank: undefined // Will be detected later if needed
            };
            
            console.log(`✅ Successfully processed ${file.name}: ${result.transactions.length} transactions`);
            
            // Update progress for completed file
            const completedProgress = (currentFileIndex / totalFiles) * 100;
            onProcessingStateChange?.(true, `Completed file ${currentFileIndex} of ${totalFiles}: ${file.name}`, completedProgress);
            
            // Call onFileProcessed for each individual file
            onFileProcessed(individualResult);
          } else {
            console.warn(`⚠️ No transactions found in ${file.name}`);
          }
          
        } catch (fileError) {
          console.error(`❌ Error processing file ${file.name}:`, fileError);
          // Continue processing other files even if one fails
        }
      }
      
      setProgress(100);
      setProcessingStep('Processing complete');
      
      console.log(`✅ Individual file processing complete for ${totalFiles} files`);
      
    } catch (error) {
      console.error('❌ Error in multi-file processing:', error);
      onError('Failed to process files', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsProcessing(false);
      onProcessingStateChange?.(false, '', 100);
    }
  }, [csvProcessor, onFileProcessed, onError, onProcessingStateChange, aiModeEnabled]);

  // Remove the account mapping handler as we're skipping that step
  const handleAccountMappingComplete = useCallback(() => {
    // This function is now a no-op as we're skipping account mapping
    console.log('⚠️ Account mapping step skipped');
  }, []);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const fileExtension = file.name.toLowerCase().split('.').pop();
      
      // Enhanced file type detection
      const isCSVFile = (file.type === 'text/csv' || file.name.endsWith('.csv') || fileExtension === 'csv');
      const isPDFFile = (file.type === 'application/pdf' || file.name.endsWith('.pdf') || fileExtension === 'pdf');
      
      if (!isCSVFile && !isPDFFile) {
        onError('Please upload a CSV or PDF file only', file.name);
        return;
      }
      
      if (isPDFFile) {
        // Show PDF preview for PDF files
        handlePDFPreview(file);
      } else {
        // Process CSV files directly
        processMultipleFiles(Array.from(files));
      }
    }
    // Reset the input value to allow re-uploading the same file
    event.target.value = '';
  }, [processMultipleFiles, onError, handlePDFPreview]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      processMultipleFiles(Array.from(files));
    }
  }, [processMultipleFiles]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  // Add ref for file input
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Add click handler for the Choose File button
  const handleChooseFileClick = useCallback(() => {
    if (fileInputRef.current && !disabled && !isProcessing) {
      fileInputRef.current.click();
    }
  }, [disabled, isProcessing]);

  return (
    <div className="space-y-8">
      {/* Progress Bar */}
      {isProcessing && progress > 0 && progress < 100 && (
        <div className="mb-6">
          <ProgressBar progress={progress} />
        </div>
      )}
      
      {/* Upload Area - Redesigned Modal-Style Container */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`group relative border-2 border-dashed rounded-2xl px-6 py-8 text-center transition-all duration-300 ease-in-out transform ${
          isDragOver
            ? 'border-purple-400 bg-purple-50/50 dark:border-purple-400 dark:bg-purple-900/20 scale-[1.02] shadow-xl shadow-purple-500/25'
            : isProcessing
            ? 'border-purple-300 bg-purple-50/30 dark:border-purple-500 dark:bg-purple-900/10 shadow-lg shadow-purple-500/20'
            : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1e1e1e] hover:border-purple-300 dark:hover:border-purple-500 hover:bg-purple-50/20 dark:hover:bg-purple-900/10 hover:scale-[1.01] shadow-xl dark:shadow-black/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} backdrop-blur-sm`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.pdf"
          multiple
          onChange={handleFileSelect}
          disabled={disabled || isProcessing}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        <div className="space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            {isProcessing ? (
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center transition-all duration-300">
                <CommonIcons.uploadProcessing.icon className={CommonIcons.uploadProcessing.className} />
              </div>
            ) : uploadedFile ? (
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center transition-all duration-300">
                <CommonIcons.uploadSuccess.icon className={CommonIcons.uploadSuccess.className} />
              </div>
            ) : (
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-all duration-300">
                <CommonIcons.uploadIdle.icon className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
            )}
          </div>

          {/* Text - Redesigned with Clean Title + Subtitle Format */}
          <div className="space-y-4">
            {isProcessing ? (
              <>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Processing Your Transactions
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                  {processingStep || 'Analyzing your bank statement and applying intelligent categorization...'}
                </p>
              </>
            ) : uploadedFile ? (
              <>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Upload Complete
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                  Successfully processed {uploadedFile.name} • {(uploadedFile.size / 1024).toFixed(1)} KB
                </p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Upload Your Transactions
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                  Drop a CSV or PDF bank statement to begin categorizing your data.
                </p>
                <p className="text-sm text-purple-600 dark:text-purple-400 font-medium bg-purple-50 dark:bg-purple-900/20 rounded-lg px-4 py-2 mx-2 max-w-sm mx-auto">
                  Multiple files supported - combine all statements into one table
                </p>
              </>
            )}
          </div>

          {/* Button - Improved Placement and Spacing */}
          {!isProcessing && !uploadedFile && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleChooseFileClick}
                disabled={disabled}
                className="px-8 py-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 focus:bg-purple-600 transition-all duration-300 ease-in-out transform hover:scale-105 focus:scale-105 font-medium shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-lg"
                style={{ 
                  boxShadow: '0 4px 14px 0 rgba(139, 92, 246, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                Choose File
              </button>
            </div>
          )}
        </div>
      </div>



      {/* Supported Formats - Enhanced Dark Mode */}

      
      {/* PDF Preview Modal */}
      {showPDFPreview && previewFile && (
        <PDFPreview
          file={previewFile}
          detectedBank={detectedBank}
          confidence={bankConfidence}
          onConfirm={() => {
            setShowPDFPreview(false);
            processFile(previewFile);
          }}
          onCancel={() => {
            setShowPDFPreview(false);
            setPreviewFile(null);
            setDetectedBank('');
            setBankConfidence(0);
          }}
        />
      )}

      {/* Remove the account mapping dialog */}
      {/* {showAccountMapping && (
        <AccountMappingDialog
          isOpen={showAccountMapping}
          onClose={() => setShowAccountMapping(false)}
          files={accountMappingFiles}
          onMappingComplete={handleAccountMappingComplete}
          onAccountsUpdated={loadInternalAccounts}
        />
      )} */}


    </div>
  );
} 