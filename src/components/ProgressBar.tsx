'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number;
  className?: string;
  animated?: boolean;
  showPercentage?: boolean;
  onComplete?: () => void;
}

export function ProgressBar({ 
  progress, 
  className = '', 
  animated = true, 
  showPercentage = false,
  onComplete 
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  React.useEffect(() => {
    if (clampedProgress >= 100 && onComplete) {
      onComplete();
    }
  }, [clampedProgress, onComplete]);

  if (animated) {
    return (
      <div className={`relative w-full ${className}`}>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden shadow-inner">
          <motion.div
            className="h-full rounded-full shadow-lg relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #C084FC, #A855F7)',
            }}
            initial={{ width: '0%' }}
            animate={{ width: `${clampedProgress}%` }}
            transition={{ 
              duration: 0.4, 
              ease: [0.23, 1, 0.32, 1], // More responsive easing curve
              type: "tween" // Smoother than spring for continuous updates
            }}
          />
          {progress >= 100 && (
            <motion.div
              className="absolute inset-0 rounded-full opacity-30"
              style={{
                background: 'linear-gradient(135deg, #C084FC, #A855F7)',
              }}
              animate={{ 
                scale: [1, 1.05, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          )}
        </div>
        {showPercentage && (
          <motion.div
            className="text-center mt-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {Math.round(clampedProgress)}%
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 ${className}`}>
      <div
        className="h-2 rounded-full transition-all duration-300 ease-out"
        style={{ 
          width: `${clampedProgress}%`,
          background: 'linear-gradient(135deg, #C084FC, #A855F7)'
        }}
      />
    </div>
  );
} 