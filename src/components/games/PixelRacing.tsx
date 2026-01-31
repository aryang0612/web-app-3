'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface GameState {
  score: number;
  highScore: number;
  speed: number;
  gameRunning: boolean;
  gameOver: boolean;
  playerPosition: number; // 0-4 lanes
  obstacles: Array<{ id: number; lane: number; position: number }>;
}

const initialGameState: GameState = {
  score: 0,
  highScore: 0,
  speed: 1,
  gameRunning: false,
  gameOver: false,
  playerPosition: 2, // Middle lane
  obstacles: []
};

export default function PixelRacing() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const gameLoopRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const obstacleIdRef = useRef(0);
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  // Load saved high score
  useEffect(() => {
            const savedHighScore = localStorage.getItem('accrued-pixel-racing-highscore');
    if (savedHighScore) {
      setGameState(prev => ({ ...prev, highScore: parseInt(savedHighScore) }));
    }
  }, []);

  // Save high score
  useEffect(() => {
    if (gameState.score > gameState.highScore) {
              localStorage.setItem('accrued-pixel-racing-highscore', gameState.score.toString());
    }
  }, [gameState.score, gameState.highScore]);

  // Keyboard controls with better event handling
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'a', 'd'].includes(key)) {
      e.preventDefault();
      setKeys(prev => new Set([...prev, key]));
    }
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'a', 'd'].includes(key)) {
      e.preventDefault();
      setKeys(prev => {
        const newKeys = new Set(prev);
        newKeys.delete(key);
        return newKeys;
      });
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Game loop with better performance
  useEffect(() => {
    if (!gameState.gameRunning || gameState.gameOver) {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = undefined;
      }
      return;
    }

    gameLoopRef.current = setInterval(() => {
      setGameState(prev => {
        if (!prev.gameRunning || prev.gameOver) return prev;

        let newState = { ...prev };

        // Handle player movement
        if (keys.has('arrowleft') || keys.has('a')) {
          newState.playerPosition = Math.max(0, prev.playerPosition - 1);
        }
        if (keys.has('arrowright') || keys.has('d')) {
          newState.playerPosition = Math.min(4, prev.playerPosition + 1);
        }

        // Move obstacles down
        newState.obstacles = prev.obstacles
          .map(obstacle => ({ 
            ...obstacle, 
            position: obstacle.position + prev.speed 
          }))
          .filter(obstacle => obstacle.position < 20);

        // Generate new obstacles (improved probability)
        if (Math.random() < 0.25) {
          const lane = Math.floor(Math.random() * 5);
          // Don't spawn obstacle in same lane as player to give some fairness
          if (lane !== newState.playerPosition || Math.random() < 0.3) {
            newState.obstacles.push({
              id: obstacleIdRef.current++,
              lane,
              position: 0
            });
          }
        }

        // Check collisions (more precise collision detection)
        const collision = newState.obstacles.some(
          obstacle => 
            obstacle.lane === newState.playerPosition && 
            obstacle.position >= 17 && 
            obstacle.position <= 19
        );

        if (collision) {
          newState.gameOver = true;
          newState.gameRunning = false;
          newState.highScore = Math.max(prev.highScore, prev.score);
        } else {
          // Increase score and speed
          newState.score = prev.score + 1;
          newState.speed = Math.min(3, 1 + Math.floor(prev.score / 200) * 0.3);
        }

        return newState;
      });
    }, 120); // Slightly faster for better responsiveness

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameState.gameRunning, gameState.gameOver, keys]);

  // Start a new game (preserves high score)
  const startGame = () => {
    // Clear any existing interval
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    
    // Reset obstacle counter
    obstacleIdRef.current = 0;
    
    // Start fresh game
    setGameState({
      ...initialGameState,
      highScore: gameState.highScore,
      gameRunning: true,
      gameOver: false
    });

    // Focus the game container to ensure keyboard events work
    if (gameContainerRef.current) {
      gameContainerRef.current.focus();
    }
  };

  // Stop the current game (keeps current score visible)
  const stopGame = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = undefined;
    }
    
    setGameState(prev => ({
      ...prev,
      gameRunning: false,
      gameOver: true // Mark as game over to show final score
    }));
    
    setKeys(new Set());
  };

  // Completely reset everything including scores
  const resetGame = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = undefined;
    }
    
    setGameState({
      ...initialGameState,
      highScore: gameState.highScore // Keep high score
    });
    
    setKeys(new Set());
    obstacleIdRef.current = 0;
  };

  // Reset high score only
  const resetHighScore = () => {
            localStorage.removeItem('accrued-pixel-racing-highscore');
    setGameState(prev => ({
      ...prev,
      highScore: 0
    }));
  };

  // Theme-based styles
  const themeStyles = {
    // Main container
    container: theme === 'dark' 
      ? 'text-white' 
      : 'text-gray-900',
    
    // Game board background
    gameBoard: theme === 'dark'
      ? 'bg-black border-gray-700'
      : 'bg-gray-100 border-gray-300',
    
    // Road cells (empty lanes)
    roadCell: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-gray-200 border-gray-400',
    
    // Player car
    playerCar: theme === 'dark'
      ? 'bg-gradient-to-r from-purple-500 to-purple-600 shadow-lg shadow-purple-500/30'
      : 'bg-gradient-to-r from-purple-600 to-purple-700 shadow-lg shadow-purple-600/40',
    
    // Obstacle cars
    obstacle: theme === 'dark'
      ? 'bg-red-500 shadow-md shadow-red-500/30'
      : 'bg-red-600 border border-red-800 shadow-md shadow-red-600/40',
    
    // Score display background
    scoreDisplay: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-300 shadow-sm',
    
    // Game over panel
    gameOver: theme === 'dark'
      ? 'bg-red-900/50 border-red-500 text-red-300'
      : 'bg-red-50 border-red-300 text-red-700',
    
    // Buttons
    buttons: {
      primary: theme === 'dark'
        ? 'bg-green-600 hover:bg-green-700 shadow-green-500/25'
        : 'bg-green-600 hover:bg-green-700 shadow-green-600/30',
      
      secondary: theme === 'dark'
        ? 'bg-red-600 hover:bg-red-700 shadow-red-500/25'
        : 'bg-red-600 hover:bg-red-700 shadow-red-600/30',
      
      neutral: theme === 'dark'
        ? 'bg-gray-600 hover:bg-gray-700'
        : 'bg-gray-500 hover:bg-gray-600',
      
      warning: theme === 'dark'
        ? 'bg-yellow-600 hover:bg-yellow-700'
        : 'bg-yellow-500 hover:bg-yellow-600',
    },
    
    // Text colors
    text: {
      primary: theme === 'dark' ? 'text-white' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-300' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
      success: theme === 'dark' ? 'text-green-400' : 'text-green-600',
      error: theme === 'dark' ? 'text-red-400' : 'text-red-600',
      warning: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600',
    },
    
    // Status indicators
    status: {
      running: theme === 'dark' ? 'text-green-400' : 'text-green-600',
      stopped: theme === 'dark' ? 'text-red-400' : 'text-red-600',
    }
  };

  const renderRoad = () => {
    const road = [];
    for (let row = 0; row < 20; row++) {
      const roadRow = [];
      for (let lane = 0; lane < 5; lane++) {
        const hasObstacle = gameState.obstacles.some(
          obs => obs.lane === lane && Math.floor(obs.position) === row
        );
        const isPlayer = lane === gameState.playerPosition && row === 18;
        
        let cellClass = `w-8 h-3 border transition-colors duration-75 `;
        
        if (isPlayer) {
          cellClass += `${themeStyles.playerCar} rounded-sm`;
        } else if (hasObstacle) {
          cellClass += `${themeStyles.obstacle} rounded-sm`;
        } else {
          cellClass += themeStyles.roadCell;
        }

        roadRow.push(
          <div key={`${row}-${lane}`} className={cellClass}>
            {isPlayer && <div className="text-xs text-white text-center leading-3">🏎️</div>}
            {hasObstacle && <div className="text-xs text-white text-center leading-3">🚗</div>}
          </div>
        );
      }
      road.push(
        <div key={row} className="flex gap-1">
          {roadRow}
        </div>
      );
    }
    return road;
  };

  return (
    <div 
      ref={gameContainerRef}
      className={`space-y-4 focus:outline-none ${themeStyles.container}`}
      tabIndex={0}
    >
      {/* Header */}
      <div className="text-center">
        <h3 className={`text-lg font-bold ${themeStyles.text.primary} mb-2`}>🏁 Pixel Racing</h3>
        <p className={`text-sm ${themeStyles.text.secondary}`}>
          {gameState.gameRunning ? (
            <span className={`${themeStyles.status.running} font-medium`}>
              🎮 Use A/D or ←/→ to steer! Game is running...
            </span>
          ) : gameState.gameOver ? (
            <span className={themeStyles.status.stopped}>Game Over! Your final score: {gameState.score}</span>
          ) : (
            "Click Start Race to begin!"
          )}
        </p>
      </div>

      {/* Game Screen */}
      <div className={`${themeStyles.gameBoard} rounded-lg p-3 mx-auto border`} style={{ width: 'fit-content' }}>
        <div className="space-y-1 relative">
          {/* Game status indicator */}
          {gameState.gameRunning && (
            <div className="absolute -top-2 -right-2 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          )}
          {renderRoad()}
        </div>
      </div>

      {/* Score Display */}
      <div className={`${themeStyles.scoreDisplay} rounded-lg p-3 space-y-2 border`}>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="space-y-1">
            <div className={`${themeStyles.text.warning} font-medium`}>Score</div>
            <div className={`${themeStyles.text.primary} text-lg font-bold`}>{gameState.score}</div>
          </div>
          <div className="space-y-1">
            <div className={`${themeStyles.text.success} font-medium`}>Speed</div>
            <div className={`${themeStyles.text.primary} text-lg font-bold`}>{gameState.speed.toFixed(1)}x</div>
          </div>
          <div className="space-y-1">
            <div className={`text-yellow-500 font-medium`}>Best</div>
            <div className={`${themeStyles.text.primary} text-lg font-bold`}>{gameState.highScore}</div>
          </div>
        </div>
      </div>

      {/* Game Over Screen */}
      {gameState.gameOver && (
        <div className={`${themeStyles.gameOver} rounded-lg p-3 text-center animate-bounce-in border`}>
          <h4 className="font-bold mb-2">💥 Game Over!</h4>
          <p className={`text-sm ${themeStyles.text.secondary} mb-3`}>Final Score: {gameState.score}</p>
          {gameState.score === gameState.highScore && gameState.score > 0 && (
            <p className={`text-xs ${themeStyles.text.warning} mb-2`}>🏆 New High Score!</p>
          )}
        </div>
      )}

      {/* Game Controls */}
      <div className="space-y-2">
        {/* Primary Control - Start/Stop */}
        {!gameState.gameRunning ? (
          <button
            onClick={startGame}
            className={`w-full px-4 py-2 ${themeStyles.buttons.primary} text-white text-sm 
                     rounded-lg transition-colors duration-200 font-medium shadow-lg
                     hover:shadow-lg transform hover:scale-105`}
          >
            {gameState.gameOver ? '🔄 New Game' : '🚀 Start Race'}
          </button>
        ) : (
          <button
            onClick={stopGame}
            className={`w-full px-4 py-2 ${themeStyles.buttons.secondary} text-white text-sm 
                     rounded-lg transition-colors duration-200 font-medium shadow-lg
                     hover:shadow-lg`}
          >
            ⏹️ Stop Game
          </button>
        )}

        {/* Secondary Controls */}
        {(gameState.gameOver || !gameState.gameRunning) && (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={resetGame}
              className={`px-3 py-2 ${themeStyles.buttons.neutral} text-white text-xs 
                       rounded-lg transition-colors duration-200 font-medium`}
            >
              🔄 Reset Game
            </button>
            <button
              onClick={resetHighScore}
              className={`px-3 py-2 ${themeStyles.buttons.warning} text-white text-xs 
                       rounded-lg transition-colors duration-200 font-medium`}
              disabled={gameState.highScore === 0}
            >
              🏆 Reset High Score
            </button>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center">
        <p className={`text-xs ${themeStyles.text.secondary}`}>
          🏎️ Avoid the red cars and race to infinity!
        </p>
        <p className={`text-xs ${themeStyles.text.muted} mt-1`}>
          Controls: A/D keys or Left/Right arrows
        </p>
      </div>
    </div>
  );
} 