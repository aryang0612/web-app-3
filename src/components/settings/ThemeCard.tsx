'use client';

import { useState } from 'react';
import { Palette, Check, Monitor, Moon, Sun, Sparkles, Briefcase, Trees, Eye, Zap } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { THEME_OPTIONS, type ThemeOption } from '../../context/ThemeContext';

interface ThemePreviewProps {
  themeOption: ThemeOption;
  isSelected: boolean;
  onSelect: () => void;
}

function ThemePreview({ themeOption, isSelected, onSelect }: ThemePreviewProps) {
  const { preview } = themeOption;

  return (
    <button
      onClick={onSelect}
      className={`relative group w-full p-4 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg`}
      style={{
        borderColor: isSelected ? 'var(--theme-accent-primary)' : 'var(--theme-border)',
        backgroundColor: isSelected ? 'var(--theme-accent-primary)' + '10' : 'var(--theme-bg-secondary)'
      }}
    >
      {/* Enhanced Theme Preview */}
      <div className="mb-3 relative overflow-hidden rounded-lg border" style={{ borderColor: 'var(--theme-border)' }}>
        <div 
          className="h-20 flex flex-col"
          style={{ backgroundColor: preview.primary }}
        >
          {/* Mini navbar */}
          <div 
            className="w-full h-5 flex items-center px-2 space-x-1"
            style={{ backgroundColor: preview.secondary }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: preview.accent }} />
            <div className="w-10 h-1 rounded" style={{ backgroundColor: preview.text, opacity: 0.4 }} />
            <div className="w-8 h-1 rounded" style={{ backgroundColor: preview.text, opacity: 0.3 }} />
            <div className="flex-1" />
            <div className="w-1 h-1 rounded-full" style={{ backgroundColor: preview.text, opacity: 0.6 }} />
            <div className="w-1 h-1 rounded-full" style={{ backgroundColor: preview.text, opacity: 0.4 }} />
          </div>
          
          {/* Mini content area */}
          <div 
            className="flex-1 px-2 py-2 space-y-1"
            style={{ backgroundColor: preview.primary }}
          >
            <div className="flex space-x-1">
              <div className="w-14 h-1.5 rounded" style={{ backgroundColor: preview.text, opacity: 0.8 }} />
              <div 
                className="w-8 h-1.5 rounded text-[6px] flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: preview.accent }}
              />
            </div>
            <div className="w-10 h-1 rounded" style={{ backgroundColor: preview.text, opacity: 0.4 }} />
            <div className="w-12 h-1 rounded" style={{ backgroundColor: preview.text, opacity: 0.3 }} />
            <div className="flex space-x-1 mt-1">
              <div className="w-4 h-3 rounded-sm" style={{ backgroundColor: preview.secondary }} />
              <div className="w-4 h-3 rounded-sm" style={{ backgroundColor: preview.secondary }} />
              <div className="w-4 h-3 rounded-sm" style={{ backgroundColor: preview.accent, opacity: 0.8 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Theme Info */}
      <div className="text-left">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-medium text-sm" style={{ color: 'var(--theme-text-primary)' }}>
            {themeOption.name}
          </h4>
          {isSelected && (
            <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--theme-accent-primary)' }}>
              <Check className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
        <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
          {themeOption.description}
        </p>
        <div className="mt-2 flex items-center space-x-1">
          <span className="text-[10px] px-2 py-0.5 rounded-full capitalize" style={{ 
            backgroundColor: 'var(--theme-accent-primary)' + '20',
            color: 'var(--theme-accent-primary)'
          }}>
            {themeOption.subcategory}
          </span>
        </div>
      </div>
    </button>
  );
}

const subcategoryIcons = {
  classic: Monitor,
  vibrant: Sparkles,
  nature: Trees,
  professional: Briefcase,
  accessibility: Eye
};

const subcategoryDescriptions = {
  classic: 'Timeless themes for everyday use',
  vibrant: 'Bold colors for creative work',
  nature: 'Earth-inspired natural tones',
  professional: 'Sophisticated themes for business',
  accessibility: 'High contrast for better visibility'
};

export default function ThemeCard() {
  const { theme, setTheme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'light' | 'dark'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const filteredThemes = THEME_OPTIONS.filter(themeOption => {
    const categoryMatch = selectedCategory === 'all' || themeOption.category === selectedCategory;
    const subcategoryMatch = !selectedSubcategory || themeOption.subcategory === selectedSubcategory;
    return categoryMatch && subcategoryMatch;
  });

  // Group themes by subcategory for organized display
  const groupedThemes = filteredThemes.reduce((acc, themeOption) => {
    if (!acc[themeOption.subcategory]) {
      acc[themeOption.subcategory] = [];
    }
    acc[themeOption.subcategory].push(themeOption);
    return acc;
  }, {} as Record<string, ThemeOption[]>);

  const lightThemes = THEME_OPTIONS.filter(option => option.category === 'light');
  const darkThemes = THEME_OPTIONS.filter(option => option.category === 'dark');
  const totalThemes = THEME_OPTIONS.length;

  return (
    <div 
      className="rounded-2xl shadow-lg p-8"
      style={{ 
        backgroundColor: 'var(--theme-bg-primary)',
        borderColor: 'var(--theme-border)',
        borderWidth: '1px',
        color: 'var(--theme-text-primary)'
      }}
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg flex items-center justify-center shadow-sm">
            <Palette className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--theme-text-primary)' }}>Appearance</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Choose from {totalThemes} carefully crafted themes</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>Currently Active</div>
          <div className="text-sm font-medium px-3 py-1 rounded-full" style={{ 
            backgroundColor: 'var(--theme-accent-primary)', 
            color: 'white' 
          }}>
            {THEME_OPTIONS.find(t => t.id === theme)?.name}
          </div>
        </div>
      </div>

      {/* Enhanced Filter System */}
      <div className="mb-8 space-y-4">
        {/* Main Category Filter */}
        <div>
          <h3 className="text-sm font-medium mb-3" style={{ color: 'var(--theme-text-primary)' }}>Category</h3>
          <div className="flex items-center space-x-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--theme-bg-secondary)' }}>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSubcategory(null);
              }}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'shadow-sm'
                  : ''
              }`}
              style={{
                backgroundColor: selectedCategory === 'all' ? 'var(--theme-bg-primary)' : 'transparent',
                color: selectedCategory === 'all' ? 'var(--theme-text-primary)' : 'var(--theme-text-secondary)'
              }}
            >
              <Monitor className="w-4 h-4" />
              <span>All Themes ({totalThemes})</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('light');
                setSelectedSubcategory(null);
              }}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                selectedCategory === 'light'
                  ? 'shadow-sm'
                  : ''
              }`}
              style={{
                backgroundColor: selectedCategory === 'light' ? 'var(--theme-bg-primary)' : 'transparent',
                color: selectedCategory === 'light' ? 'var(--theme-text-primary)' : 'var(--theme-text-secondary)'
              }}
            >
              <Sun className="w-4 h-4" />
              <span>Light ({lightThemes.length})</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('dark');
                setSelectedSubcategory(null);
              }}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                selectedCategory === 'dark'
                  ? 'shadow-sm'
                  : ''
              }`}
              style={{
                backgroundColor: selectedCategory === 'dark' ? 'var(--theme-bg-primary)' : 'transparent',
                color: selectedCategory === 'dark' ? 'var(--theme-text-primary)' : 'var(--theme-text-secondary)'
              }}
            >
              <Moon className="w-4 h-4" />
              <span>Dark ({darkThemes.length})</span>
            </button>
          </div>
        </div>

        {/* Subcategory Filter */}
        <div>
          <h3 className="text-sm font-medium mb-3" style={{ color: 'var(--theme-text-primary)' }}>Style</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(subcategoryDescriptions).map(([subcategory, description]) => {
              const Icon = subcategoryIcons[subcategory as keyof typeof subcategoryIcons];
              const count = THEME_OPTIONS.filter(t => t.subcategory === subcategory && (selectedCategory === 'all' || t.category === selectedCategory)).length;
              
              if (count === 0) return null;
              
              return (
                <button
                  key={subcategory}
                  onClick={() => setSelectedSubcategory(selectedSubcategory === subcategory ? null : subcategory)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border`}
                  style={{
                    backgroundColor: selectedSubcategory === subcategory ? 'var(--theme-accent-primary)' : 'var(--theme-bg-secondary)',
                    color: selectedSubcategory === subcategory ? 'white' : 'var(--theme-text-secondary)',
                    borderColor: selectedSubcategory === subcategory ? 'var(--theme-accent-primary)' : 'var(--theme-border)'
                  }}
                  title={description}
                >
                  <Icon className="w-3 h-3" />
                  <span className="capitalize">{subcategory}</span>
                  <span className="opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Organized Theme Display */}
      <div className="space-y-8 mb-8">
        {Object.entries(groupedThemes).map(([subcategory, themes]) => {
          const Icon = subcategoryIcons[subcategory as keyof typeof subcategoryIcons];
          const description = subcategoryDescriptions[subcategory as keyof typeof subcategoryDescriptions];
          
          return (
            <div key={subcategory}>
              <div className="flex items-center space-x-2 mb-4">
                <Icon className="w-5 h-5" style={{ color: 'var(--theme-accent-primary)' }} />
                <div>
                  <h3 className="text-lg font-semibold capitalize" style={{ color: 'var(--theme-text-primary)' }}>
                    {subcategory} Themes
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{description}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {themes.map((themeOption) => (
                  <ThemePreview
                    key={themeOption.id}
                    themeOption={themeOption}
                    isSelected={theme === themeOption.id}
                    onSelect={() => setTheme(themeOption.id)}
                  />
                ))}
              </div>
            </div>
          );
        })}
        
        {filteredThemes.length === 0 && (
          <div className="text-center py-12">
            <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" style={{ color: 'var(--theme-text-secondary)' }} />
            <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--theme-text-primary)' }}>No themes found</h3>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Try adjusting your filters to see more options.</p>
          </div>
        )}
      </div>



      {/* Theme Information */}
      <div className="border-t pt-6" style={{ borderColor: 'var(--theme-border)' }}>
        <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--theme-text-primary)' }}>Theme Information</h3>
        <div className="space-y-4">
          <div className="rounded-lg p-4 border" style={{ 
            backgroundColor: 'var(--theme-accent-primary)' + '10', 
            borderColor: 'var(--theme-accent-primary)' + '30' 
          }}>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full flex items-center justify-center mt-0.5" style={{ backgroundColor: 'var(--theme-accent-primary)' }}>
                <Check className="w-3 h-3 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--theme-text-primary)' }}>
                  Intelligent Theme System
                </p>
                <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                  Your theme preference is automatically saved and synchronized across all sessions. 
                  The app intelligently adapts to your system's color scheme preferences.
                </p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--theme-bg-secondary)' }}>
              <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--theme-text-primary)' }}>
                ☀️ Light Themes ({lightThemes.length})
              </h4>
              <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                Perfect for daytime use and well-lit environments. Carefully crafted for maximum readability and reduced eye strain.
              </p>
            </div>
            
            <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--theme-bg-secondary)' }}>
              <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--theme-text-primary)' }}>
                🌙 Dark Themes ({darkThemes.length})
              </h4>
              <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                Ideal for low-light conditions and nighttime use. Reduces eye strain and conserves battery on OLED displays.
              </p>
            </div>
          </div>
          
          <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--theme-bg-secondary)' }}>
            <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--theme-text-primary)' }}>
              🎨 Style Categories
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
              {Object.entries(subcategoryDescriptions).map(([subcategory, description]) => {
                const Icon = subcategoryIcons[subcategory as keyof typeof subcategoryIcons];
                const count = THEME_OPTIONS.filter(t => t.subcategory === subcategory).length;
                return (
                  <div key={subcategory} className="flex items-center space-x-2">
                    <Icon className="w-3 h-3" style={{ color: 'var(--theme-accent-primary)' }} />
                    <span className="capitalize" style={{ color: 'var(--theme-text-secondary)' }}>
                      {subcategory} ({count})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}