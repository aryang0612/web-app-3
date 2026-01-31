'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, AlertCircle, CheckCircle, X, Loader2 } from 'lucide-react';
import { CSVProcessor } from '../lib/csvProcessor';
import { Transaction, ValidationResult, BankFormat } from '../lib/types';

interface RealFileUploadProps {
  onFileProcessed: (data: {
    transactions: Transaction[];
    validation: ValidationResult;
    bankFormat: BankFormat | 'Unknown';
    duplicateResult?: any;
    transferDuplicateResult?: any;
    stats: any;
    fileName?: string;
    fileSize?: number;
    detectedBank?: string;
  }) => void;
  onError: (error: string, fileName?: string) => void;
  disabled?: boolean;
}

export default function RealFileUpload({ onFileProcessed, onError, disabled = false }: RealFileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string>('');

  const csvProcessor = new CSVProcessor();

  const validateFile = (file: File): string | null => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const acceptedTypes = ['.csv', '.pdf', '.xlsx', '.xls'];
    
    if (!acceptedTypes.includes(fileExtension)) {
      return `File type not supported. Please upload: ${acceptedTypes.join(', ')}`;
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 25) {
      return `File size too large. Maximum size: 25MB`;
    }

    return null;
  };

  const processFile = async (file: File) => {
    try {
      console.log(`🔄 Processing file: ${file.name}`);
      setProcessingStep(`Processing ${file.name}...`);
      setProgress(10);

      const fileExtension = file.name.toLowerCase().split('.').pop();
      const isCSVFile = fileExtension === 'csv';
      const isPDFFile = fileExtension === 'pdf';

      if (isCSVFile) {
        console.log('📊 Processing CSV file...');
        setProgress(30);
        
        // Use the CSV processor
        const result = await csvProcessor.parseAndCategorizeCSV(file, (progress) => {
          setProgress(30 + (progress * 0.6)); // 30-90% range for CSV processing
        }, false);

        setProgress(90);
        
                 // Process the result
         const processedResult = {
           transactions: result.transactions,
           validation: result.validation,
           bankFormat: result.bankFormat as BankFormat | 'Unknown',
           duplicateResult: result.duplicateResult,
           transferDuplicateResult: result.transferDuplicateResult,
           stats: result.stats,
           fileName: file.name,
           fileSize: file.size,
           detectedBank: result.bankFormat !== 'Unknown' ? result.bankFormat : 'Unknown'
         };

        console.log(`✅ CSV processing complete: ${result.transactions.length} transactions`);
        onFileProcessed(processedResult);

      } else if (isPDFFile) {
        console.log('📄 Processing PDF file...');
        setProgress(30);

        // Create FormData for PDF processing
        const formData = new FormData();
        formData.append('file', file);

        setProgress(50);

        // Send to PDF processing API
        const response = await fetch('/api/process-pdf', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`PDF processing failed: ${response.statusText}`);
        }

        const pdfResult = await response.json();
        setProgress(80);

        if (!pdfResult.success) {
          throw new Error(pdfResult.error || 'PDF processing failed');
        }

                 // Convert PDF result to expected format
         const processedResult = {
           transactions: pdfResult.transactions || [],
           validation: { isValid: true, errors: [], warnings: [] },
           bankFormat: 'Unknown' as BankFormat,
           duplicateResult: undefined,
           transferDuplicateResult: undefined,
           stats: {
             total: pdfResult.transactions?.length || 0,
             categorized: 0,
             highConfidence: 0,
             needsReview: pdfResult.transactions?.length || 0
           },
           fileName: file.name,
           fileSize: file.size,
           detectedBank: 'Unknown'
         };

        console.log(`✅ PDF processing complete: ${processedResult.transactions.length} transactions`);
        onFileProcessed(processedResult);

      } else {
        throw new Error('Unsupported file type');
      }

      setProgress(100);
      setProcessingStep('Complete!');

    } catch (error) {
      console.error('❌ File processing error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process file';
      onError(errorMessage, file.name);
      setError(errorMessage);
    }
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    setError('');

    // Validate all files first
    for (const file of fileArray) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setUploadedFiles(fileArray);
    setIsProcessing(true);
    setProgress(0);

    // Process files sequentially
    const processFilesSequentially = async () => {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        console.log(`📄 Processing file ${i + 1}/${fileArray.length}: ${file.name}`);
        
        try {
          await processFile(file);
          
          // Small delay between files
          if (i < fileArray.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (error) {
          console.error(`❌ Failed to process ${file.name}:`, error);
          // Continue with next file
        }
      }
      
      setIsProcessing(false);
      setProcessingStep('');
      setProgress(0);
    };

    processFilesSequentially();
  }, [csvProcessor, onFileProcessed, onError]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const resetUpload = () => {
    setUploadedFiles([]);
    setError('');
    setProgress(0);
    setProcessingStep('');
    setIsProcessing(false);
  };

  return (
    <div className="w-full">
      {/* File Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`relative border-2 border-dashed rounded-3xl p-12 transition-all duration-500 backdrop-blur-sm ${
          isDragOver
            ? 'border-purple-500 bg-purple-50/80 dark:bg-purple-900/20 shadow-2xl shadow-purple-500/20 scale-105'
            : 'border-gray-300/60 dark:border-gray-600/60 hover:border-purple-400/80 dark:hover:border-purple-500/80 bg-white/50 dark:bg-black/50 hover:shadow-xl hover:scale-[1.02]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          accept=".csv,.pdf,.xlsx,.xls"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled || isProcessing}
        />

        <div className="text-center">
          {isProcessing ? (
            <div className="space-y-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 rounded-3xl flex items-center justify-center mx-auto shadow-xl"
              >
                <Loader2 className="w-10 h-10 text-purple-600 dark:text-purple-400" />
              </motion.div>
              
              <div>
                <motion.h3 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xl font-bold text-gray-900 dark:text-white mb-3"
                >
                  Processing Files...
                </motion.h3>
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-sm text-gray-600 dark:text-gray-400 mb-6"
                >
                  {processingStep}
                </motion.p>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200/60 dark:bg-gray-700/60 rounded-full h-3 mb-4 overflow-hidden">
                  <motion.div
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full shadow-lg"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-sm font-medium text-gray-500 dark:text-gray-400"
                >
                  {Math.round(progress)}% complete
                </motion.p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 rounded-3xl flex items-center justify-center mx-auto shadow-xl"
              >
                <Upload className="w-10 h-10 text-purple-600 dark:text-purple-400" />
              </motion.div>
              
              <div>
                <motion.h3 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl font-bold text-gray-900 dark:text-white mb-3"
                >
                  Upload Bank Statements
                </motion.h3>
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-sm text-gray-600 dark:text-gray-400 mb-6"
                >
                  Drag and drop your CSV or PDF files here, or click to browse
                </motion.p>
                
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-center gap-3 text-sm text-gray-500 dark:text-gray-400 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl px-4 py-3"
                >
                  <FileText className="w-4 h-4" />
                  <span>CSV, PDF, Excel files up to 25MB</span>
                </motion.div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="mt-6 p-6 bg-red-50/80 dark:bg-red-900/20 border border-red-200/60 dark:border-red-800/60 rounded-2xl backdrop-blur-sm shadow-lg"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-800 dark:text-red-200 mb-1">
                  Upload Error
                </p>
                <p className="text-sm text-red-600 dark:text-red-300">
                  {error}
                </p>
              </div>
              <button
                onClick={() => setError('')}
                className="p-2 text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-all duration-200 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  );
} 