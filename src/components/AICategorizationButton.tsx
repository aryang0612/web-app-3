'use client';

import { useState, useRef, useEffect } from 'react';
import { Transaction } from '../lib/types';

interface AICategorizationButtonProps {
  transaction: Transaction;
  onCategorized: (transaction: Transaction, accountCode: string) => void;
  disableBulkSuggestions?: boolean;
}

export default function AICategorizationButton({ transaction, onCategorized, disableBulkSuggestions = false }: AICategorizationButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
  const [isSearching, setIsSearching] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Handle escape key to close popup and window resize
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showPopup) {
        handleClosePopup();
      }
    };

    const handleResize = () => {
      if (showPopup && buttonRef.current) {
        // Reposition popup on window resize
        const rect = buttonRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const popupWidth = 400;
        const popupHeight = 300;
        
        let adjustedX = rect.left;
        let adjustedY = rect.bottom + 10;
        
        if (rect.left + popupWidth > viewportWidth) {
          adjustedX = viewportWidth - popupWidth - 20;
        }
        
        if (rect.bottom + popupHeight > viewportHeight) {
          adjustedY = rect.top - popupHeight - 10;
        }
        
        adjustedX = Math.max(20, adjustedX);
        adjustedY = Math.max(20, adjustedY);
        
        setPopupPosition({ x: adjustedX, y: adjustedY });
      }
    };

    if (showPopup) {
      document.addEventListener('keydown', handleEscape);
      window.addEventListener('resize', handleResize);
      return () => {
        document.removeEventListener('keydown', handleEscape);
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [showPopup]);

  const handleAICategorize = async (event: React.MouseEvent) => {
    // Capture click position for popup positioning
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left;
    const y = rect.bottom + 10; // Position below the button
    
    // Adjust position to ensure popup stays within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popupWidth = 400; // Approximate popup width
    const popupHeight = 300; // Approximate popup height
    
    let adjustedX = x;
    let adjustedY = y;
    
    // Adjust horizontal position if popup would go off-screen
    if (x + popupWidth > viewportWidth) {
      adjustedX = viewportWidth - popupWidth - 20;
    }
    
    // Adjust vertical position if popup would go off-screen
    if (y + popupHeight > viewportHeight) {
      adjustedY = rect.top - popupHeight - 10; // Position above the button
    }
    
    // Ensure minimum position values
    adjustedX = Math.max(20, adjustedX);
    adjustedY = Math.max(20, adjustedY);
    
    setPopupPosition({ x: adjustedX, y: adjustedY });
    
    setIsLoading(true);
    setIsSearching(true);
    setError(null);
    
    try {
      const response = await fetch('/api/ai-categorize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transaction: {
            id: transaction.id,
            description: transaction.description,
            amount: transaction.amount,
            date: transaction.date
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Handle direct API response structure
      if (result.accountCode) {
        setAiSuggestion(result);
        setShowPopup(true);
      } else {
        throw new Error(result.error || 'Failed to categorize transaction');
      }
    } catch (err) {
      console.error('AI categorization error:', err);
      setError(err instanceof Error ? err.message : 'Failed to categorize transaction');
    } finally {
      setIsLoading(false);
      setIsSearching(false);
    }
  };

  const handleApplySuggestion = () => {
    if (aiSuggestion) {
      // Update the transaction with the AI suggestion
      const updatedTransaction = {
        ...transaction,
        accountCode: aiSuggestion.accountCode,
        confidence: aiSuggestion.confidence || 0,
        category: 'AI Categorized',
        source: 'ai',
        isApproved: false // Set to pending for user review
      };

      // Apply the categorization and trigger the save rule popup
      onCategorized(updatedTransaction, aiSuggestion.accountCode);
      setShowPopup(false);
      setAiSuggestion(null);
    }
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setAiSuggestion(null);
  };

  return (
    <>
      <button
        onClick={handleAICategorize}
        disabled={isLoading}
        className={`
          p-1.5 rounded-lg transition-transform duration-200 ease-out flex items-center justify-center
          ${isLoading 
            ? 'bg-purple-100 text-purple-400 cursor-not-allowed' 
            : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700 shadow-sm hover:shadow-md hover:scale-105 active:scale-95'
          }
        `}
        title="AI Categorize"
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
        ) : isSearching ? (
          <span className="text-sm font-medium">🔍</span>
        ) : (
          <span className="text-sm font-medium">💡</span>
        )}
      </button>

      {/* AI Reasoning Popup */}
      {showPopup && aiSuggestion && (
        <div 
          className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={handleClosePopup}
        >
          <div 
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden min-w-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="text-center p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center mx-auto mb-4">
                <div 
                  className="w-12 h-12"
                  style={{
                    backgroundImage: 'url(/accrued-logo.png)',
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center'
                  }}
                  aria-label="AI Categorization"
                />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">AI Categorization Suggestion</h3>
              <div className="flex items-center justify-center space-x-3">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Account Code: <span className="font-semibold text-purple-600 dark:text-purple-400">{aiSuggestion.accountCode}</span>
                </span>
                <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium rounded-full">
                  {aiSuggestion.confidence}% confidence
                </span>
              </div>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 min-w-0">
              {/* AI Reasoning */}
              <div className="text-left">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  AI Reasoning
                </h4>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600 min-w-0">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed text-left ai-popup-text">
                    {aiSuggestion.reasoning}
                  </p>
                </div>
              </div>



              {/* Suggested Keyword */}
              {aiSuggestion.suggestedKeyword && (
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                    Suggested Keyword
                  </h4>
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium max-w-full">
                    <span className="mr-2 flex-shrink-0">🔍</span>
                    <span className="ai-popup-text">{aiSuggestion.suggestedKeyword}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex space-x-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <button
                onClick={handleApplySuggestion}
                className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Apply Suggestion
              </button>
              <button
                onClick={handleClosePopup}
                className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
} 