'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

interface GameNotificationProps {
  isProcessing: boolean;
  processingStep?: string;
  progress?: number;
}

export default function GameNotification({ 
  isProcessing, 
  processingStep = '', 
  progress = 0
}: GameNotificationProps) {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Show notification after 3 seconds of processing
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (isProcessing && !isDismissed) {
      timer = setTimeout(() => {
        setIsVisible(true);
      }, 3000); // Show after 3 seconds
    } else {
      setIsVisible(false);
      if (!isProcessing) {
        setIsDismissed(false); // Reset for next processing session
      }
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isProcessing, isDismissed]);

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
  };

  if (!isVisible || !isProcessing) return null;

  const themeStyles = {
    bg: theme === 'dark' ? 'bg-gray-800/95' : 'bg-white/95',
    text: theme === 'dark' ? 'text-white' : 'text-gray-900',
    subtext: theme === 'dark' ? 'text-gray-300' : 'text-gray-600',
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div 
        className={`transform transition-all duration-700 ease-out ${
          isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
        }`}
      >
        <div className="flex justify-center pt-6 px-4">
          <div className={`${themeStyles.bg} ${themeStyles.border} backdrop-blur-sm border-b rounded-2xl shadow-2xl max-w-md w-full pointer-events-auto overflow-hidden`}>
            <div className="relative">
              {/* Animated gradient background */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-purple-500/10 animate-pulse"></div>
              
              <div className="relative p-6">
                <div className="flex items-start space-x-4">
                  {/* Animated game icon */}
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center transform rotate-3 hover:rotate-0 transition-transform duration-300">
                      <span className="text-2xl animate-bounce">🎮</span>
                    </div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold ${themeStyles.text} text-lg mb-1`}>
                      Processing Complete
                    </h3>
                    <p className={`${themeStyles.subtext} text-sm mb-3 leading-relaxed`}>
                      Your bank statement has been successfully processed and categorized using intelligent pattern matching.
                    </p>
                    
                    {/* Progress info */}
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="bg-gradient-to-r from-purple-600 to-blue-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium ${themeStyles.subtext}`}>
                        {progress}%
                      </span>
                    </div>
                    
                    {processingStep && (
                      <p className={`text-xs ${themeStyles.subtext} mb-4 opacity-75`}>
                        {processingStep}
                      </p>
                    )}
                    
                    {/* Dismiss button */}
                    <div className="flex justify-end">
                      <button
                        onClick={handleDismiss}
                        className={`px-3 py-2 ${themeStyles.border} border rounded-lg font-medium transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm ${themeStyles.text}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 