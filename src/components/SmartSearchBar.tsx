'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Sparkles } from 'lucide-react';
import FloatingAIOrb from './FloatingAIOrb';
import ClientProgressPopup from './ClientProgressPopup';
import SearchResultsModal from './SearchResultsModal';

interface SmartSearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
  isOrbSpeaking?: boolean;
  onShowShopifyModal?: () => void;
}

const SmartSearchBar: React.FC<SmartSearchBarProps> = ({
  placeholder = "Search everything...",
  onSearch,
  className = "",
  onShowShopifyModal
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [shortcutTriggered, setShortcutTriggered] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isOrbSpeaking, setIsOrbSpeaking] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [showProgressPopup, setShowProgressPopup] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchModalQuery, setSearchModalQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    console.log('SmartSearchBar: Focused - expanding to 1000px');
    setIsFocused(true);
  };

  const handleBlur = () => {
    console.log('SmartSearchBar: Blurred - contracting to 600px');
    setIsFocused(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    if (onSearch) {
      onSearch(value);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const normalizedQuery = searchQuery.toLowerCase().trim();
      
      // Check for client progress popup trigger
      if (normalizedQuery.includes("bryan brosler") && normalizedQuery.includes("progress") && normalizedQuery.includes("file")) {
        setShowProgressPopup(true);
        return;
      }
      
      // Show search results modal for office supplies queries
      if (normalizedQuery.includes("office supplies") || normalizedQuery.length > 0) {
        setSearchModalQuery(searchQuery);
        setShowSearchModal(true);
      }
    }
  };

  // Command+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        
        // Focus the search input
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
          
          // Show brief animation
          setShortcutTriggered(true);
          setTimeout(() => setShortcutTriggered(false), 300);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Voice assistant functionality - just a placeholder since orb handles everything
  const handleVoiceActivation = () => {
    // The orb handles all voice functionality now
    console.log('Orb activated');
  };

  // Handle orb speaking state changes
  const handleOrbSpeakingChange = (speaking: boolean) => {
    setIsOrbSpeaking(speaking);
    
    if (speaking) {
      // Start typing animation after a delay (during the 4-second pause)
      setTimeout(() => {
        typeTextInSearchBar();
      }, 2000); // Wait 2 seconds (assuming first audio is ~2 seconds)
    } else {
      // Clear text when orb stops speaking
      setTypedText('');
    }
  };

  const typeTextInSearchBar = () => {
    const fullText = "Can you show me Shopify payouts from last month?";
    setTypedText('');
    
    let currentIndex = 0;
    const typeInterval = setInterval(() => {
      if (currentIndex <= fullText.length) {
        setTypedText(fullText.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typeInterval);
      }
    }, 50); // Type each character every 50ms
  };

  const handleReconcileClick = () => {
    setShowProgressPopup(false);
    // You can add navigation logic here to go to the reconcile page
    console.log('Navigate to reconcile page');
  };



  return (
    <div className={`flex justify-center items-center w-full ${className}`}>
      <motion.div
        className="relative"
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        animate={{
          y: isHovered ? -4 : 0,
          scale: isHovered ? 1.01 : 1,
        }}
        transition={{
          duration: 0.4,
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
      >
        <div className="relative">
          <motion.input
            ref={inputRef}
            id="smart-search-input"
            type="text"
            value={isOrbSpeaking ? typedText : searchQuery}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleInputKeyDown}
            placeholder={placeholder}
            initial={{ width: 600 }}
            animate={{
              width: isFocused || isOrbSpeaking ? 1000 : 600,
              scale: shortcutTriggered ? 1.02 : (isOrbSpeaking ? [1, 1.01, 1] : 1),
              borderColor: shortcutTriggered ? '#3b82f6' : undefined,
              y: isOrbSpeaking ? [0, -1, 0] : 0,
              boxShadow: isVoiceActive 
                ? '0 25px 50px -12px rgba(147, 51, 234, 0.2), 0 0 0 1px rgba(147, 51, 234, 0.3), 0 0 25px rgba(147, 51, 234, 0.15)'
                : isFocused || isOrbSpeaking
                  ? '0 20px 40px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.3), 0 0 15px rgba(59, 130, 246, 0.08)'
                  : isHovered
                    ? '0 15px 30px -5px rgba(0, 0, 0, 0.08), 0 8px 15px -5px rgba(0, 0, 0, 0.03), 0 0 10px rgba(0, 0, 0, 0.03)'
                    : '0 8px 20px -3px rgba(0, 0, 0, 0.08), 0 4px 8px -2px rgba(0, 0, 0, 0.04)',
            }}
            transition={{
              duration: 0.6, 
              ease: [0.25, 0.46, 0.45, 0.94], // Smooth easing
              y: isOrbSpeaking ? {
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut"
              } : {},
              scale: isOrbSpeaking ? {
                duration: 1.2,
                repeat: Infinity,
                ease: "easeInOut"
              } : {}
            }}
                          className={`
                px-6 pr-16 py-4 text-base rounded-full
                shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-blue-500/40
                placeholder-gray-500 dark:placeholder-gray-400
                font-medium
                transition-all duration-400 ease-out
                border
                ${isVoiceActive
                  ? 'shadow-2xl ring-2 ring-purple-400/30'
                  : isFocused || isOrbSpeaking
                    ? 'shadow-2xl ring-2 ring-blue-400/30'
                    : isHovered
                      ? 'shadow-xl ring-1 ring-gray-300/20'
                      : ''
                }
                backdrop-blur-xl
              `}
            aria-label={placeholder}
            style={{
              backgroundColor: 'var(--theme-bg-primary)',
              color: 'var(--theme-text-primary)',
              borderColor: 'var(--theme-border)',
            }}
          />

          {/* Floating AI Orb */}
          <div 
            className="absolute right-3 top-1/2 transform -translate-y-1/2 z-10"
            style={{
              background: 'transparent',
              backgroundColor: 'transparent',
              border: 'none',
              padding: 0,
              margin: 0
            }}
          >
            <FloatingAIOrb 
              onActivate={handleVoiceActivation}
              className="relative"
              onSpeakingChange={handleOrbSpeakingChange}
              onShowShopifyModal={onShowShopifyModal}
            />
          </div>
        </div>



        {/* Premium glow effect on hover */}
        {isHovered && (
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 blur-xl"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1.1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            style={{ zIndex: -1 }}
          />
        )}

        {/* Dynamic glow effect when orb is speaking */}
        {isOrbSpeaking && (
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/30 via-purple-400/30 to-cyan-400/30 blur-2xl"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: [0.3, 0.8, 0.3],
              scale: [0.8, 1.2, 0.8]
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            style={{ zIndex: -1 }}
          />
        )}
      </motion.div>

      {/* Client Progress Popup */}
      <ClientProgressPopup
        isOpen={showProgressPopup}
        onClose={() => setShowProgressPopup(false)}
        onReconcile={handleReconcileClick}
      />

      {/* Search Results Modal */}
      <SearchResultsModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        query={searchModalQuery}
      />
    </div>
  );
};

export default SmartSearchBar; 