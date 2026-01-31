'use client';

import { useState, useEffect } from 'react';
import { AppIcons, IconSizes } from '../../lib/iconSystem';
import { useTheme } from '../../context/ThemeContext';

interface GameState {
  board: (string | null)[];
  currentPlayer: 'X' | 'O';
  winner: string | null;
  isDraw: boolean;
  scores: { X: number; O: number; draws: number };
}

const initialGameState: GameState = {
  board: Array(9).fill(null),
  currentPlayer: 'X',
  winner: null,
  isDraw: false,
  scores: { X: 0, O: 0, draws: 0 }
};

export default function TicTacToe() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const { theme } = useTheme();

  // Load game state from localStorage on mount
  useEffect(() => {
            const savedState = localStorage.getItem('accrued-tictactoe-state');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setGameState({ ...initialGameState, ...parsed });
      } catch (error) {
        console.error('Failed to load game state:', error);
      }
    }
  }, []);

  // Save game state to localStorage
  useEffect(() => {
            localStorage.setItem('accrued-tictactoe-state', JSON.stringify(gameState));
  }, [gameState]);

  const checkWinner = (board: (string | null)[]): string | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const [a, b, c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }

    return null;
  };

  const makeMove = (index: number) => {
    if (gameState.board[index] || gameState.winner) return;

    const newBoard = [...gameState.board];
    newBoard[index] = gameState.currentPlayer;

    const winner = checkWinner(newBoard);
    const isDraw = !winner && newBoard.every(cell => cell !== null);

    let newScores = { ...gameState.scores };
    if (winner) {
      newScores[winner as 'X' | 'O']++;
    } else if (isDraw) {
      newScores.draws++;
    }

    setGameState({
      board: newBoard,
      currentPlayer: gameState.currentPlayer === 'X' ? 'O' : 'X',
      winner,
      isDraw,
      scores: newScores
    });
  };

  const newGame = () => {
    setGameState({
      ...gameState,
      board: Array(9).fill(null),
      currentPlayer: 'X',
      winner: null,
      isDraw: false
    });
  };

  const resetGame = () => {
    setGameState({
      ...initialGameState
    });
  };

  const getCellContent = (value: string | null) => {
    if (!value) return null;
    return (
      <span className={`text-2xl font-bold ${
        value === 'X' 
          ? theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
          : theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'
      }`}>
        {value}
      </span>
    );
  };

  // Theme-based styles
  const themeStyles = {
    // Main container
    container: theme === 'dark' ? 'text-white' : 'text-gray-900',
    
    // Game board cells
    cell: {
      base: theme === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 disabled:hover:bg-gray-800 border-gray-600'
        : 'bg-gray-100 hover:bg-gray-200 disabled:hover:bg-gray-100 border-gray-300',
      focus: 'focus:ring-purple-500'
    },
    
    // Score display
    scoreBoard: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-300 shadow-sm',
    
    // Status messages
    status: {
      current: theme === 'dark' ? 'text-purple-300' : 'text-purple-700',
      winner: theme === 'dark' ? 'text-green-400' : 'text-green-600',
      draw: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600',
    },
    
    // Buttons
    buttons: {
      primary: theme === 'dark'
        ? 'bg-purple-600 hover:bg-purple-700'
        : 'bg-purple-600 hover:bg-purple-700',
      secondary: theme === 'dark'
        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
        : 'bg-gray-500 hover:bg-gray-600 text-white',
    },
    
    // Text colors
    text: {
      primary: theme === 'dark' ? 'text-white' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-300' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
      playerX: theme === 'dark' ? 'text-purple-400' : 'text-purple-600',
      playerO: theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600',
    }
  };

  const getGameStatus = () => {
    if (gameState.winner) {
      return (
        <span className={themeStyles.status.winner}>
          🎉 Player {gameState.winner} wins!
        </span>
      );
    }
    if (gameState.isDraw) {
      return (
        <span className={themeStyles.status.draw}>
          🤝 It's a draw!
        </span>
      );
    }
    return (
      <span className={themeStyles.status.current}>
        Player {gameState.currentPlayer}'s turn
      </span>
    );
  };

  return (
    <div className={`space-y-4 ${themeStyles.container}`}>
      {/* Header */}
      <div className="text-center">
        <h3 className={`text-lg font-bold ${themeStyles.text.primary} mb-2`}>⭕ Tic Tac Toe</h3>
        <p className={`text-sm ${themeStyles.text.secondary}`}>
          {getGameStatus()}
        </p>
      </div>

      {/* Game Board */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-xs mx-auto aspect-square">
        {gameState.board.map((value, index) => (
          <button
            key={index}
            onClick={() => makeMove(index)}
            disabled={!!value || !!gameState.winner}
            className={`w-full h-full ${themeStyles.cell.base}
                     border rounded-lg flex items-center justify-center
                     transition-all duration-200 transform hover:scale-105 disabled:scale-100
                     focus:outline-none focus:ring-2 ${themeStyles.cell.focus}`}
          >
            {getCellContent(value)}
          </button>
        ))}
      </div>

      {/* Scores */}
      <div className={`${themeStyles.scoreBoard} rounded-lg p-3 space-y-2 border`}>
        <h4 className={`text-sm font-medium ${themeStyles.text.secondary} text-center`}>Scores</h4>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="space-y-1">
            <div className={`${themeStyles.text.playerX} font-medium`}>Player X</div>
            <div className={`${themeStyles.text.primary} text-lg font-bold`}>{gameState.scores.X}</div>
          </div>
          <div className="space-y-1">
            <div className={`${themeStyles.text.muted} font-medium`}>Draws</div>
            <div className={`${themeStyles.text.primary} text-lg font-bold`}>{gameState.scores.draws}</div>
          </div>
          <div className="space-y-1">
            <div className={`${themeStyles.text.playerO} font-medium`}>Player O</div>
            <div className={`${themeStyles.text.primary} text-lg font-bold`}>{gameState.scores.O}</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-2">
        <button
          onClick={newGame}
          className={`w-full px-4 py-2 ${themeStyles.buttons.primary} text-white text-sm 
                   rounded-lg transition-colors duration-200 font-medium shadow-lg`}
        >
          New Game
        </button>
        <button
          onClick={resetGame}
          className={`w-full px-4 py-2 ${themeStyles.buttons.secondary} text-sm 
                   rounded-lg transition-colors duration-200`}
        >
          Reset Scores
        </button>
      </div>

      {/* Fun Message */}
      <div className="text-center mt-4">
        <p className={`text-xs ${themeStyles.text.muted}`}>
          🎮 Play while your CSV processes!
        </p>
      </div>
    </div>
  );
} 