'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { ProgressBar } from './ProgressBar';
import ConfettiBurst from './ConfettiBurst';
import CompletionCard from './CompletionCard';
import OrbStatus from './OrbStatus';

type UploadState = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';

interface AnimatedFileUploaderProps {
  onFileUpload?: (files: File[]) => void;
  onComplete?: () => void;
  className?: string;
  acceptedFileTypes?: string[];
  maxFileSize?: number; // in MB
  showCompletionCard?: boolean; // Whether to show the completion card or not
}

export default function AnimatedFileUploader({
  onFileUpload,
  onComplete,
  className = '',
  acceptedFileTypes = ['.csv', '.pdf', '.xlsx', '.xls'],
  maxFileSize = 10,
  showCompletionCard = true
}: AnimatedFileUploaderProps) {
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [isDragOver, setIsDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const validateFile = (file: File): string | null => {
    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedFileTypes.includes(fileExtension)) {
      return `File type not supported. Please upload: ${acceptedFileTypes.join(', ')}`;
    }

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxFileSize) {
      return `File size too large. Maximum size: ${maxFileSize}MB`;
    }

    return null;
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    // Validate files
    for (const file of fileArray) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setUploadState('error');
        return;
      }
    }

    setError('');
    setUploadedFiles(fileArray);
    setUploadState('uploading');
    
    // Trigger the upload sequence
    startUploadSequence(fileArray);
  }, [acceptedFileTypes, maxFileSize]);

  const startUploadSequence = async (files: File[]) => {
    try {
      // Initial progress
      setProgress(12);
      
      // Simulate upload progress (faster for better UX)
      const progressIntervals = [12, 25, 45, 60, 75, 85, 92, 98, 100];
      const delays = [200, 300, 250, 300, 200, 250, 150, 150, 100]; // Reduced delays
      
      for (let i = 0; i < progressIntervals.length; i++) {
        await new Promise(resolve => setTimeout(resolve, delays[i]));
        setProgress(progressIntervals[i]);
        
        if (i === 3) {
          setUploadState('processing');
        }
      }

      // Trigger confetti when progress reaches 100%
      setShowConfetti(true);
      
      // Wait a moment, then handle completion
      setTimeout(() => {
        setUploadState('complete');
        if (showCompletionCard) {
          setShowCompletion(true);
        } else {
          // If not showing completion card, set a backup timer to call onComplete
          const backupTimer = setTimeout(() => {
            console.log('🚨 Backup timer triggered - calling onComplete');
            onComplete?.();
          }, 500); // Even faster backup timer
          
          // Store the timer so we can clear it if user clicks manually
          (window as any).uploadBackupTimer = backupTimer;
        }
      }, 500); // Reduced from 1000ms to 500ms

      // Call the onFileUpload callback
      onFileUpload?.(files);
      
    } catch (err) {
      setError('Upload failed. Please try again.');
      setUploadState('error');
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  const resetUpload = () => {
    setUploadState('idle');
    setProgress(0);
    setUploadedFiles([]);
    setError('');
    setShowConfetti(false);
    setShowCompletion(false);
  };

  const getStateMessage = () => {
    switch (uploadState) {
      case 'uploading':
        return 'Uploading files...';
      case 'processing':
        return 'Processing and categorizing...';
      case 'complete':
        return 'Upload complete!';
      case 'error':
        return 'Upload failed';
      default:
        return 'Ready to upload';
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Confetti Effect */}
      <ConfettiBurst
        trigger={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />

      {/* Main Upload Interface */}
      <div className="space-y-8">
        {/* ORB Status */}
        <div className="flex justify-center">
          <OrbStatus 
            state={uploadState} 
            onCompleteClick={uploadState === 'complete' ? () => {
              // Clear backup timer and call onComplete
              if ((window as any).uploadBackupTimer) {
                clearTimeout((window as any).uploadBackupTimer);
                delete (window as any).uploadBackupTimer;
              }
              onComplete?.();
            } : undefined}
          />
        </div>

        {/* Upload Area */}
        <AnimatePresence mode="wait">
          {uploadState === 'idle' && (
            <motion.div
              key="upload-area"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                isDragOver
                  ? 'border-blue-400 bg-blue-50/50 dark:bg-blue-900/20 scale-105'
                  : 'border-gray-300 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-800/50 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/20'
              }`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <motion.div
                animate={isDragOver ? { scale: 1.1 } : { scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-8 h-8 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Drop your files here
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Support for CSV, PDF, and Excel files up to {maxFileSize}MB
                </p>
                <label className="inline-block">
                  <input
                    type="file"
                    multiple
                    accept={acceptedFileTypes.join(',')}
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <motion.button
                    type="button"
                    className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Choose Files
                  </motion.button>
                </label>
              </motion.div>
            </motion.div>
          )}

          {/* Progress State */}
          {(uploadState === 'uploading' || uploadState === 'processing') && (
            <motion.div
              key="progress-area"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-8 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
            >
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {getStateMessage()}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Processing {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <ProgressBar 
                  progress={progress} 
                  animated={true}
                  showPercentage={true}
                  className="mb-4"
                />
              </div>
            </motion.div>
          )}

          {/* Error State */}
          {uploadState === 'error' && (
            <motion.div
              key="error-area"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded-2xl p-8 text-center"
            >
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-900 dark:text-red-200 mb-2">
                Upload Failed
              </h3>
              <p className="text-red-700 dark:text-red-300 mb-6">{error}</p>
              <motion.button
                onClick={resetUpload}
                className="px-6 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Try Again
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Completion Card */}
        {showCompletionCard && (
          <AnimatePresence>
            {showCompletion && (
              <CompletionCard
                trigger={showCompletion}
                onComplete={() => {
                  onComplete?.();
                }}
              />
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}