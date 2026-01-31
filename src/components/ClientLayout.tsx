"use client";
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [isThemeTransitioning, setIsThemeTransitioning] = useState(false);
  
  const { theme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Add subtle theme transition animation
  useEffect(() => {
    if (mounted) {
      setIsThemeTransitioning(true);
      const timer = setTimeout(() => setIsThemeTransitioning(false), 200);
      return () => clearTimeout(timer);
    }
  }, [theme, mounted]);

  if (!mounted) {
    return null; // Avoid hydration mismatch
  }

  return (
      <div 
      className={`accrued-app-content min-h-screen transition-colors duration-100 ${isThemeTransitioning ? 'theme-transition' : ''}`}
        style={{ 
          backgroundColor: 'var(--theme-bg-primary)',
        color: 'var(--theme-text-primary)'
        }}
      >
        {children}
      </div>
  );
} 