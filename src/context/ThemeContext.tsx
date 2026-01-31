'use client';
import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'true-light' | 'true-dark' | 'dark-blue' | 'light-blue' | 
  'sunset' | 'ocean' | 'forest' | 'rose' | 'amber' | 'emerald' | 'slate' | 'high-contrast' | 
  'midnight' | 'arctic' | 'warm-gray' | 'cool-gray';

export interface ThemeOption {
  id: Theme;
  name: string;
  description: string;
  category: 'light' | 'dark';
  subcategory: 'classic' | 'vibrant' | 'nature' | 'professional' | 'accessibility';
  preview: {
    primary: string;
    secondary: string;
    text: string;
    accent: string;
  };
}

export const THEME_OPTIONS: ThemeOption[] = [
  // Classic Light Themes
  {
    id: 'light',
    name: 'Light',
    description: 'Classic light theme with subtle grays',
    category: 'light',
    subcategory: 'classic',
    preview: {
      primary: '#ffffff',
      secondary: '#f1f5f9',
      text: '#1e293b',
      accent: '#7c3aed'
    }
  },
  {
    id: 'true-light',
    name: 'True Light',
    description: 'Pure white background with sharp contrast',
    category: 'light',
    subcategory: 'classic',
    preview: {
      primary: '#ffffff',
      secondary: '#fafafa',
      text: '#000000',
      accent: '#6366f1'
    }
  },
  {
    id: 'warm-gray',
    name: 'Warm Gray',
    description: 'Cozy light theme with warm undertones',
    category: 'light',
    subcategory: 'classic',
    preview: {
      primary: '#fafaf9',
      secondary: '#f5f5f4',
      text: '#292524',
      accent: '#ea580c'
    }
  },

  // Professional Light Themes
  {
    id: 'cool-gray',
    name: 'Cool Gray',
    description: 'Professional light theme with cool undertones',
    category: 'light',
    subcategory: 'professional',
    preview: {
      primary: '#f8fafc',
      secondary: '#f1f5f9',
      text: '#0f172a',
      accent: '#3b82f6'
    }
  },
  {
    id: 'slate',
    name: 'Slate',
    description: 'Sophisticated light theme with slate accents',
    category: 'light',
    subcategory: 'professional',
    preview: {
      primary: '#f8fafc',
      secondary: '#e2e8f0',
      text: '#334155',
      accent: '#64748b'
    }
  },

  // Vibrant Light Themes
  {
    id: 'light-blue',
    name: 'Light Blue',
    description: 'Soft blue tones for a calming experience',
    category: 'light',
    subcategory: 'vibrant',
    preview: {
      primary: '#f0f9ff',
      secondary: '#e0f2fe',
      text: '#0c4a6e',
      accent: '#0284c7'
    }
  },
  {
    id: 'rose',
    name: 'Rose',
    description: 'Elegant pink and rose color palette',
    category: 'light',
    subcategory: 'vibrant',
    preview: {
      primary: '#fdf2f8',
      secondary: '#fce7f3',
      text: '#881337',
      accent: '#e11d48'
    }
  },
  {
    id: 'amber',
    name: 'Amber',
    description: 'Warm amber tones for a golden experience',
    category: 'light',
    subcategory: 'vibrant',
    preview: {
      primary: '#fffbeb',
      secondary: '#fef3c7',
      text: '#92400e',
      accent: '#f59e0b'
    }
  },
  {
    id: 'emerald',
    name: 'Emerald',
    description: 'Fresh green theme for a natural feel',
    category: 'light',
    subcategory: 'vibrant',
    preview: {
      primary: '#ecfdf5',
      secondary: '#d1fae5',
      text: '#064e3b',
      accent: '#10b981'
    }
  },

  // Nature Light Themes
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm sunset colors with orange and pink hues',
    category: 'light',
    subcategory: 'nature',
    preview: {
      primary: '#fff7ed',
      secondary: '#fed7aa',
      text: '#9a3412',
      accent: '#ea580c'
    }
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Cool ocean-inspired blues and teals',
    category: 'light',
    subcategory: 'nature',
    preview: {
      primary: '#f0fdfa',
      secondary: '#ccfbf1',
      text: '#134e4a',
      accent: '#14b8a6'
    }
  },

  // Classic Dark Themes
  {
    id: 'dark',
    name: 'Dark',
    description: 'Modern dark theme with comfortable grays',
    category: 'dark',
    subcategory: 'classic',
    preview: {
      primary: '#000000',
      secondary: '#111111',
      text: '#f1f5f9',
      accent: '#8b5cf6'
    }
  },
  {
    id: 'true-dark',
    name: 'True Dark',
    description: 'Pure black background for OLED displays',
    category: 'dark',
    subcategory: 'classic',
    preview: {
      primary: '#000000',
      secondary: '#0a0a0a',
      text: '#ffffff',
      accent: '#a855f7'
    }
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Deep midnight blue with subtle warmth',
    category: 'dark',
    subcategory: 'classic',
    preview: {
      primary: '#0c1221',
      secondary: '#1e293b',
      text: '#e2e8f0',
      accent: '#3b82f6'
    }
  },

  // Professional Dark Themes
  {
    id: 'dark-blue',
    name: 'Dark Blue',
    description: 'Deep blue theme inspired by night sky',
    category: 'dark',
    subcategory: 'professional',
    preview: {
      primary: '#0f172a',
      secondary: '#1e293b',
      text: '#e2e8f0',
      accent: '#60a5fa'
    }
  },
  {
    id: 'arctic',
    name: 'Arctic',
    description: 'Cool dark theme with icy blue accents',
    category: 'dark',
    subcategory: 'professional',
    preview: {
      primary: '#0f1419',
      secondary: '#1e2832',
      text: '#e0f2fe',
      accent: '#0ea5e9'
    }
  },

  // Nature Dark Themes
  {
    id: 'forest',
    name: 'Forest',
    description: 'Deep forest green for a natural night experience',
    category: 'dark',
    subcategory: 'nature',
    preview: {
      primary: '#0f1b0f',
      secondary: '#1a2e1a',
      text: '#dcfce7',
      accent: '#22c55e'
    }
  },

  // Accessibility Theme
  {
    id: 'high-contrast',
    name: 'High Contrast',
    description: 'Maximum contrast for better accessibility',
    category: 'light',
    subcategory: 'accessibility',
    preview: {
      primary: '#ffffff',
      secondary: '#f5f5f5',
      text: '#000000',
      accent: '#0000ff'
    }
  }
];

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  getThemeOption: (themeId: Theme) => ThemeOption | undefined;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Check for saved theme preference or default to light
    const savedTheme = localStorage.getItem('accrued-theme') as Theme;
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const initialTheme = savedTheme || systemTheme;
    
    // Validate theme exists in our options
    const validTheme = THEME_OPTIONS.find(option => option.id === initialTheme) ? initialTheme : 'light';
    
    setThemeState(validTheme);
    setIsInitialized(true);
    
    // Apply theme to document
    applyThemeClasses(validTheme);
  }, []);

  const applyThemeClasses = (themeName: Theme) => {
    // Remove all theme classes
    const themeClasses = THEME_OPTIONS.map(option => option.id);
    document.documentElement.classList.remove(...themeClasses);
    
    // Add the new theme class
    document.documentElement.classList.add(themeName);
    
    // Also add 'dark' class for compatibility with existing dark mode styles
    const themeOption = THEME_OPTIONS.find(option => option.id === themeName);
    if (themeOption?.category === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('accrued-theme', newTheme);
    
    // Temporarily disable transitions for instant theme switching
    const style = document.createElement('style');
    style.textContent = '* { transition: none !important; }';
    document.head.appendChild(style);
    
    applyThemeClasses(newTheme);
    
    // Re-enable transitions after a brief delay
    requestAnimationFrame(() => {
      document.head.removeChild(style);
    });
  };

  const toggleTheme = () => {
    // Toggle between the first light and first dark theme for backward compatibility
    const currentThemeOption = THEME_OPTIONS.find(option => option.id === theme);
    const isCurrentlyDark = currentThemeOption?.category === 'dark';
    const newTheme = isCurrentlyDark ? 'light' : 'dark';
    setTheme(newTheme);
  };

  const getThemeOption = (themeId: Theme) => {
    return THEME_OPTIONS.find(option => option.id === themeId);
  };

  // Don't render until initialized to prevent hydration mismatch
  if (!isInitialized) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, getThemeOption }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
} 