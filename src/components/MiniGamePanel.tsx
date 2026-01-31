'use client';

import { useState, useEffect } from 'react';
import { AppIcons, IconSizes } from '../lib/iconSystem';
import { useTheme } from '../context/ThemeContext';
import TicTacToe from './games/TicTacToe';
import PixelRacing from './games/PixelRacing';

interface MiniGamePanelProps {
  isProcessing: boolean;
  processingStep?: string;
  progress?: number;
  forceShow?: boolean;
  onClose?: () => void;
}

interface GameInfo {
  id: string;
  name: string;
  emoji: string;
  description: string;
  component: React.ComponentType;
}

const GAMES: GameInfo[] = [
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    emoji: '⭕',
    description: 'Classic strategy game',
    component: TicTacToe
  },
  {
    id: 'racing',
    name: 'Pixel Racing',
    emoji: '🏎️',
    description: 'Dodge cars and race!',
    component: PixelRacing
  }
];

export default function MiniGamePanel({ 
  isProcessing, 
  processingStep = '', 
  progress = 0,
  forceShow = false,
  onClose
}: MiniGamePanelProps) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedGame, setSelectedGame] = useState('tictactoe');
  const [hasShownInitialPrompt, setHasShownInitialPrompt] = useState(false);
  const [showPulseAnimation, setShowPulseAnimation] = useState(false);

  // Show initial prompt after 5 seconds of processing
  useEffect(() => {
    if (isProcessing && !hasShownInitialPrompt) {
      const timer = setTimeout(() => {
        setShowPulseAnimation(true);
        setHasShownInitialPrompt(true);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isProcessing, hasShownInitialPrompt]);

  // Reset state when processing stops (but keep open if forceShow is true)
  useEffect(() => {
    if (!isProcessing && !forceShow) {
      setIsOpen(false);
      setIsMinimized(false);
      setHasShownInitialPrompt(false);
      setShowPulseAnimation(false);
    }
  }, [isProcessing, forceShow]);

  // Auto-open when forceShow is enabled
  useEffect(() => {
    if (forceShow) {
      setIsOpen(true);
      setIsMinimized(false);
    }
  }, [forceShow]);

  // Don't render anything if not processing and not forced to show
  if (!isProcessing && !forceShow) {
    return null;
  }

  const togglePanel = () => {
    if (!isOpen) {
      setIsOpen(true);
      setIsMinimized(false);
    } else {
      setIsOpen(false);
      // If this is a forced show (from navigation), close it completely
      if (forceShow && onClose) {
        onClose();
      }
    }
    setShowPulseAnimation(false);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const currentGame = GAMES.find(game => game.id === selectedGame) || GAMES[0];
  const CurrentGameComponent = currentGame.component;

  // Determine if this is navigation mode (not processing)
  const isNavigationMode = !isProcessing && forceShow;

  // Theme-based styles
  const themeStyles = {
    // Panel background and borders
    panelBg: theme === 'dark' 
      ? 'bg-gray-900/95 border-purple-500/30' 
      : 'bg-white/95 border-purple-200/60',
    
    // Button backgrounds
    toggleButton: theme === 'dark'
      ? 'bg-gradient-to-br from-purple-600/90 to-purple-700/90'
      : 'bg-gradient-to-br from-purple-500/90 to-purple-600/90',
    
    // Header backgrounds
    headerBg: theme === 'dark'
      ? 'bg-gradient-to-r from-purple-600/90 to-purple-700/90'
      : 'bg-gradient-to-r from-purple-500/90 to-purple-600/90',
    
    // Tab backgrounds
    tabBg: theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-100/80',
    
    // Active tab styles
    activeTab: theme === 'dark'
      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white'
      : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white',
    
    // Inactive tab styles
    inactiveTab: theme === 'dark'
      ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50',
    
    // Banner background
    bannerBg: theme === 'dark'
      ? 'bg-gradient-to-r from-gray-800/80 to-gray-700/80'
      : 'bg-gradient-to-r from-gray-100/80 to-gray-50/80',
    
    // Game content background
    contentBg: theme === 'dark'
      ? 'bg-gradient-to-b from-gray-900/50 to-gray-900/80'
      : 'bg-gradient-to-b from-gray-50/50 to-white/80',
    
    // Footer background
    footerBg: theme === 'dark' ? 'bg-gray-800/80 border-gray-700/30' : 'bg-gray-100/80 border-gray-200/50',
    
    // Text colors
    text: {
      primary: theme === 'dark' ? 'text-white' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-300' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
      accent: theme === 'dark' ? 'text-purple-300' : 'text-purple-700',
      success: theme === 'dark' ? 'text-green-400' : 'text-green-600'
    },
    
    // Tooltip styling
    tooltip: theme === 'dark'
      ? 'bg-gray-800/95 text-gray-300 border border-gray-700/50 shadow-lg'
      : 'bg-white/95 text-gray-700 border border-gray-200/50 shadow-lg'
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Toggle Button - Positioned higher */}
      <div 
        className="absolute pointer-events-auto"
        style={{
          top: '16px',
          right: '24px'
        }}
      >
        <button
          onClick={togglePanel}
          className={`
            relative group
            ${themeStyles.toggleButton}
            backdrop-blur-md border ${theme === 'dark' ? 'border-purple-500/30' : 'border-purple-200/50'}
            text-white p-3 rounded-2xl 
            shadow-2xl ${theme === 'dark' ? 'shadow-purple-500/25' : 'shadow-purple-500/35'}
            hover:shadow-purple-500/40 hover:shadow-2xl
            transition-all duration-300 transform hover:scale-110
            focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-transparent
            ${showPulseAnimation ? 'animate-pulse' : ''}
            ${isOpen ? 'rounded-r-none' : ''}
          `}
          title={isNavigationMode ? "Game Center" : "Game Center - Play while processing!"}
        >
          {/* Neon glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
          
          <div className="relative z-10 flex items-center space-x-2">
            {isOpen ? (
              <AppIcons.navigation.close className={IconSizes.md} />
            ) : (
              <>
                <span className="text-lg">🎮</span>
                <div className="hidden sm:block text-xs font-medium">
                  Game Center
                </div>
              </>
            )}
          </div>
        </button>

        {/* Processing status tooltip - Only show when processing */}
        {!isOpen && processingStep && isProcessing && (
          <div className="absolute bottom-full right-0 mb-3 animate-fade-in">
            <div className={`${themeStyles.tooltip} text-xs px-3 py-2 rounded-xl whitespace-nowrap max-w-56`}>
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="truncate font-medium">{processingStep}</span>
              </div>
              {progress > 0 && (
                <div className="flex items-center space-x-2">
                  <div className={`flex-1 rounded-full h-1.5 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'}`}>
                    <div 
                      className="bg-gradient-to-r from-purple-400 to-pink-400 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(5, progress)}%` }}
                    ></div>
                  </div>
                  <span className={`text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{Math.round(progress)}%</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modern PiP-Style Game Panel - Positioned higher with smooth transitions */}
      <div
        className={`
          fixed pointer-events-auto transition-all duration-500 ease-out
          ${isOpen ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'}
          ${isMinimized ? 'h-20' : 'max-h-[90vh]'}
          w-[360px] overflow-y-auto rounded-xl shadow-2xl
          transform-gpu
        `}
        style={{ 
          top: '16px',
          right: '24px',
          zIndex: 50
        }}
      >
        <div className="relative h-full flex flex-col">
          {/* Glassy panel with theme-aware styling */}
          <div className={`
            h-full w-full flex flex-col
            ${themeStyles.panelBg}
            backdrop-blur-xl border rounded-2xl
            shadow-2xl ${theme === 'dark' ? 'shadow-purple-500/20' : 'shadow-purple-500/30'}
            overflow-hidden
          `}>
            {/* Animated border glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-purple-500/20 rounded-2xl animate-pulse"></div>
            
            {/* Panel Header - Theme Responsive */}
            <div className={`relative ${themeStyles.headerBg} backdrop-blur-sm p-4 border-b ${theme === 'dark' ? 'border-purple-500/30' : 'border-purple-200/50'} flex-shrink-0`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                    <span className="text-white text-sm font-bold">🎮</span>
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-sm">Game Center</h2>
                    <p className="text-purple-100 text-xs">Play while processing</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleMinimize}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    title={isMinimized ? 'Expand' : 'Minimize'}
                  >
                    {isMinimized ? 
                      <AppIcons.navigation.expand className={`${IconSizes.sm} text-white`} /> :
                      <AppIcons.actions.remove className={`${IconSizes.sm} text-white`} />
                    }
                  </button>
                  <button
                    onClick={togglePanel}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    title="Close"
                  >
                    <AppIcons.navigation.close className={`${IconSizes.sm} text-white`} />
                  </button>
                </div>
              </div>

              {/* Mini progress tracker */}
              {!isMinimized && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-purple-100">Processing Progress</span>
                    <span className="text-white font-medium">{Math.round(progress)}%</span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-white/30'}`}>
                    <div 
                      className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-500 relative"
                      style={{ width: `${Math.max(5, progress)}%` }}
                    >
                      <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
                    </div>
                  </div>
                  {processingStep && (
                    <div className="text-xs text-purple-200 truncate">
                      📄 {processingStep}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Minimized state */}
            {isMinimized && (
              <div className="p-4 flex items-center justify-center">
                <div className="text-center">
                  <span className={`${themeStyles.text.primary} text-sm`}>🎮 Games minimized</span>
                  <div className={`text-xs ${themeStyles.text.secondary} mt-1`}>Click ↕ to expand</div>
                </div>
              </div>
            )}

            {/* Game Selection Tabs - Theme Responsive */}
            {!isMinimized && (
              <div className={`relative border-b ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'} flex-shrink-0`}>
                <div className={`flex space-x-1 p-2 ${themeStyles.tabBg}`}>
                  {GAMES.map((game) => (
                    <button
                      key={game.id}
                      onClick={() => setSelectedGame(game.id)}
                      className={`
                        flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium
                        transition-all duration-200 relative group
                        ${selectedGame === game.id 
                          ? themeStyles.activeTab + ' shadow-lg'
                          : themeStyles.inactiveTab
                        }
                      `}
                    >
                      {selectedGame === game.id && (
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-lg animate-pulse"></div>
                      )}
                      <span className="relative z-10">{game.emoji}</span>
                      <span className="relative z-10 hidden sm:block">{game.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Now Playing Banner - Theme Responsive */}
            {!isMinimized && (
              <div className={`${themeStyles.bannerBg} p-3 border-b ${theme === 'dark' ? 'border-gray-700/30' : 'border-gray-200/50'} flex-shrink-0`}>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </div>
                  <div>
                    <div className={`${themeStyles.text.primary} text-sm font-medium flex items-center space-x-2`}>
                      <span>Now Playing:</span>
                      <span>{currentGame.emoji} {currentGame.name}</span>
                    </div>
                    <div className={`${themeStyles.text.secondary} text-xs`}>{currentGame.description}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Game Content - Theme Responsive */}
            {!isMinimized && (
              <div className={`flex-1 overflow-y-auto p-4 ${themeStyles.contentBg} min-h-0`}>
                <div className="space-y-4">
                  <CurrentGameComponent />
                </div>
              </div>
            )}

            {/* Autosave indicator - Theme Responsive */}
            {!isMinimized && (
              <div className={`${themeStyles.footerBg} border-t px-4 py-2 flex-shrink-0`}>
                <div className="flex items-center justify-center space-x-2 text-xs">
                  <AppIcons.status.success className={`${IconSizes.xs} text-green-400`} />
                  <span className={themeStyles.text.secondary}>Game progress auto-saved</span>
                  <AppIcons.actions.ai className={`${IconSizes.xs} ${themeStyles.text.accent}`} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 