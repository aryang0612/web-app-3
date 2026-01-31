'use client';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggle = () => {
    setIsAnimating(true);
    toggleTheme();
    // Reset animation state after animation completes
    setTimeout(() => setIsAnimating(false), 250);
  };

  return (
    <motion.button
      onClick={handleToggle}
      className={`
        relative inline-flex items-center justify-center w-12 h-12 
        rounded-xl transition-all duration-100 
        ${theme === 'light' 
          ? 'bg-gray-100 hover:bg-gray-200 text-gray-700' 
          : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
        }
        focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2
        ${theme === 'light' ? 'focus:ring-offset-white' : 'focus:ring-offset-gray-900'}
        ${isAnimating ? 'theme-toggle-active' : ''}
      `}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <motion.div
        key={theme}
        initial={{ opacity: 0, rotate: -90 }}
        animate={{ opacity: 1, rotate: 0 }}
        exit={{ opacity: 0, rotate: 90 }}
        transition={{ duration: 0.1 }}
        className="flex items-center justify-center"
      >
        {theme === 'light' ? (
          <Moon className="w-5 h-5" />
        ) : (
          <Sun className="w-5 h-5" />
        )}
      </motion.div>
    </motion.button>
  );
} 