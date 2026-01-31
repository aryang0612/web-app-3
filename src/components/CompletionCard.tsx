'use client';

import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';

interface CompletionCardProps {
  trigger: boolean;
  startPercentage?: number;
  endPercentage?: number;
  onComplete?: () => void;
  className?: string;
}

export default function CompletionCard({ 
  trigger, 
  startPercentage = 95.6, 
  endPercentage = 98.9,
  onComplete,
  className = ''
}: CompletionCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  
  const percentage = useMotionValue(startPercentage);
  const [displayValue, setDisplayValue] = useState(startPercentage.toFixed(1));

  useEffect(() => {
    if (trigger && !isVisible) {
      setIsVisible(true);
      
      // Start the percentage animation after the card appears
      const timer = setTimeout(() => {
        animate(percentage, endPercentage, {
          duration: 2.5,
          ease: [0.25, 0.46, 0.45, 0.94],
          onUpdate: (value) => {
            setDisplayValue(value.toFixed(1));
          },
          onComplete: () => {
            setAnimationComplete(true);
            setTimeout(() => {
              onComplete?.();
            }, 1000);
          }
        });
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [trigger, isVisible, percentage, endPercentage, onComplete]);

  if (!isVisible) return null;

  return (
    <motion.div
      className={`relative bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200/50 dark:border-gray-700/50 shadow-2xl ${className}`}
      initial={{ 
        opacity: 0, 
        scale: 0.8, 
        y: 50 
      }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0 
      }}
      transition={{
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {/* Animated background glow */}
      <motion.div
        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-green-400/20 via-blue-400/20 to-purple-400/20"
        animate={animationComplete ? {
          opacity: [0.2, 0.4, 0.2],
          scale: [1, 1.02, 1]
        } : {}}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="relative z-10">
        {/* Header with icon */}
        <div className="flex items-center gap-3 mb-6">
          <motion.div
            className="p-3 bg-green-500/10 rounded-xl"
            initial={{ rotate: 0 }}
            animate={{ rotate: animationComplete ? [0, 10, -10, 0] : 0 }}
            transition={{ duration: 0.6, delay: 2 }}
          >
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </motion.div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upload Complete
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Processing finished successfully
            </p>
          </div>
        </div>

        {/* Animated percentage display */}
        <div className="text-center mb-6">
          <motion.div
            className="relative inline-block"
            whileHover={{ scale: 1.05 }}
          >
            <motion.span
              className="text-6xl font-bold bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 bg-clip-text text-transparent"
              animate={animationComplete ? {
                filter: ['brightness(1)', 'brightness(1.2)', 'brightness(1)']
              } : {}}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {displayValue}%
            </motion.span>
            
            {/* Sparkle effects */}
            {animationComplete && (
              <>
                <motion.div
                  className="absolute -top-2 -right-2"
                  animate={{
                    scale: [0, 1, 0],
                    rotate: [0, 180, 360]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: 0.5
                  }}
                >
                  <Sparkles className="w-6 h-6 text-yellow-400" />
                </motion.div>
                <motion.div
                  className="absolute -bottom-2 -left-2"
                  animate={{
                    scale: [0, 1, 0],
                    rotate: [360, 180, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: 1
                  }}
                >
                  <Sparkles className="w-4 h-4 text-blue-400" />
                </motion.div>
              </>
            )}
          </motion.div>
          
          <motion.p
            className="text-sm text-gray-600 dark:text-gray-300 mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            Reconciliation Progress
          </motion.p>
        </div>

        {/* Progress indicators */}
        <div className="space-y-3">
          <motion.div
            className="flex items-center justify-between text-sm"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
          >
            <span className="text-gray-600 dark:text-gray-300">Transactions Processed</span>
            <span className="font-medium text-gray-900 dark:text-white">1,247</span>
          </motion.div>
          
          <motion.div
            className="flex items-center justify-between text-sm"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 }}
          >
            <span className="text-gray-600 dark:text-gray-300">Auto-categorized</span>
            <span className="font-medium text-gray-900 dark:text-white">1,234</span>
          </motion.div>
          
          <motion.div
            className="flex items-center justify-between text-sm"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 }}
          >
            <span className="text-gray-600 dark:text-gray-300">Manual Review Required</span>
            <span className="font-medium text-orange-500">13</span>
          </motion.div>
        </div>

        {/* Success message with trend icon */}
        <motion.div
          className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-700/30"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.5 }}
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-800 dark:text-green-200">
              Excellent progress! Almost there.
            </span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}