'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Upload, CheckCircle2 } from 'lucide-react';

type UploadState = 'idle' | 'uploading' | 'processing' | 'complete';

interface OrbStatusProps {
  state: UploadState;
  className?: string;
  customMessage?: string;
  onCompleteClick?: () => void;
}

const stateConfig = {
  idle: {
    text: "Drag. Drop. Done.",
    icon: Upload,
    color: "from-blue-500 to-purple-500",
    pulseColor: "blue-400"
  },
  uploading: {
    text: "Processing your files...",
    icon: Upload,
    color: "from-orange-500 to-pink-500",
    pulseColor: "orange-400"
  },
  processing: {
    text: "AI is categorizing all transactions...",
    icon: Sparkles,
    color: "from-purple-500 to-blue-500",
    pulseColor: "purple-400"
  },
  complete: {
    text: "Upload complete! Ready for account assignment.",
    icon: CheckCircle2,
    color: "from-green-500 to-blue-500",
    pulseColor: "green-400"
  }
};

export default function OrbStatus({ 
  state, 
  className = '',
  customMessage,
  onCompleteClick
}: OrbStatusProps) {
  const [displayText, setDisplayText] = useState(stateConfig[state].text);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const config = stateConfig[state];
  const IconComponent = config.icon;

  useEffect(() => {
    const newText = customMessage || config.text;
    if (newText !== displayText) {
      setIsAnimating(true);
      setTimeout(() => {
        setDisplayText(newText);
        setIsAnimating(false);
      }, 150);
    }
  }, [state, customMessage, config.text, displayText]);

  return (
    <div className={`flex flex-col items-center space-y-4 ${className}`}>
      {/* Animated Orb */}
      <motion.div
        className="relative"
        animate={state === 'processing' ? {
          scale: [1, 1.1, 1],
          rotate: [0, 180, 360]
        } : state === 'complete' ? {
          scale: [1, 1.2, 1]
        } : {}}
        transition={state === 'processing' ? {
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        } : state === 'complete' ? {
          duration: 1,
          repeat: 2,
          ease: "easeInOut"
        } : {}}
      >
        {/* Main orb with gradient */}
        <motion.div
          className={`w-24 h-24 rounded-full bg-gradient-to-br ${config.color} shadow-2xl flex items-center justify-center relative overflow-hidden ${
            state === 'complete' && onCompleteClick ? 'cursor-pointer' : ''
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={state === 'complete' && onCompleteClick ? onCompleteClick : undefined}
        >
          {/* Animated background pattern */}
          <motion.div
            className="absolute inset-0 opacity-30"
            animate={state !== 'idle' ? {
              background: [
                'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 80% 80%, rgba(255,255,255,0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)'
              ]
            } : {}}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Icon */}
          <motion.div
            animate={state === 'uploading' ? {
              y: [-2, 2, -2]
            } : {}}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <IconComponent className="w-10 h-10 text-white drop-shadow-lg" />
          </motion.div>
        </motion.div>

        {/* Pulsing ring effect */}
        <AnimatePresence>
          {state !== 'idle' && (
            <motion.div
              className={`absolute inset-0 rounded-full border-2 border-${config.pulseColor}`}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ 
                scale: [1, 1.5, 2],
                opacity: [0.6, 0.3, 0]
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut"
              }}
            />
          )}
        </AnimatePresence>

        {/* Success sparkles */}
        {state === 'complete' && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                style={{
                  top: '50%',
                  left: '50%',
                  transformOrigin: '0 0'
                }}
                animate={{
                  scale: [0, 1, 0],
                  x: [0, (Math.cos(i * 60 * Math.PI / 180) * 40)],
                  y: [0, (Math.sin(i * 60 * Math.PI / 180) * 40)],
                  opacity: [0, 1, 0]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: "easeOut"
                }}
              />
            ))}
          </>
        )}
      </motion.div>

      {/* Text with typing animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={displayText}
          className="text-center max-w-xs"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          <motion.p
            className="text-lg font-medium text-gray-900 dark:text-white mb-1"
            animate={isAnimating ? { scale: [1, 1.05, 1] } : {}}
          >
            {displayText}
          </motion.p>
          
          {state === 'complete' && (
            <motion.p
              className={`text-sm ${onCompleteClick ? 'text-blue-500 hover:text-blue-600 cursor-pointer' : 'text-gray-500 dark:text-gray-400'}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              onClick={onCompleteClick}
            >
              {onCompleteClick ? 'Click to continue' : 'Ready for final review'}
            </motion.p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Progress dots for processing state */}
      {state === 'processing' && (
        <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-purple-400 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}