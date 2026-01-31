'use client';

import { useState } from 'react';
import { User, Shield, CreditCard, Settings, Bell, Zap, Home, Palette } from 'lucide-react';

interface SettingsSection {
  id: string;
  label: string;
  icon: React.ReactNode;
  category: string;
}

const settingsSections: SettingsSection[] = [
  {
    id: 'home',
    label: 'Home',
    icon: <Home className="h-4 w-4" />,
    category: 'General',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: <User className="h-4 w-4" />,
    category: 'General',
  },
  {
    id: 'appearance',
    label: 'Appearance',
    icon: <Palette className="h-4 w-4" />,
    category: 'General',
  },
  {
    id: 'security',
    label: 'Security',
    icon: <Shield className="h-4 w-4" />,
    category: 'General',
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: <CreditCard className="h-4 w-4" />,
    category: 'General',
  },
  {
    id: 'keywords-exports',
    label: 'Keywords & Exports',
    icon: <Settings className="h-4 w-4" />,
    category: 'System',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <Bell className="h-4 w-4" />,
    category: 'System',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: <Zap className="h-4 w-4" />,
    category: 'Advanced',
  },
];

interface SettingsSidebarProps {
  activeSection?: string;
  onSectionChange?: (sectionId: string) => void;
}

export default function SettingsSidebar({ 
  activeSection: externalActiveSection, 
  onSectionChange 
}: SettingsSidebarProps = {}) {
  const [internalActiveSection, setInternalActiveSection] = useState('profile');
  
  // Use external state if provided, otherwise use internal state
  const activeSection = externalActiveSection || internalActiveSection;
  
  // Handle section change, updating both external and internal state as needed
  const handleSectionChange = (sectionId: string) => {
    if (onSectionChange) {
      // If external handler is provided, use it
      onSectionChange(sectionId);
    } else {
      // Otherwise use internal state
      setInternalActiveSection(sectionId);
    }
  };

  const groupedSections = settingsSections.reduce((acc, section) => {
    if (!acc[section.category]) {
      acc[section.category] = [];
    }
    acc[section.category].push(section);
    return acc;
  }, {} as Record<string, SettingsSection[]>);

  return (
    <div 
      className="rounded-xl overflow-hidden shadow-sm"
      style={{ 
        backgroundColor: 'var(--theme-bg-primary)',
        borderColor: 'var(--theme-border)',
        borderWidth: '1px'
      }}
    >
      <div className="p-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-gray-100 mb-4">Settings</h2>
        
        <div className="space-y-6">
          {Object.entries(groupedSections).map(([category, sections]) => (
            <div key={category}>
              <h3 className="text-xs font-medium text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                {category}
              </h3>
              <div className="space-y-1">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => handleSectionChange(section.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-all duration-200 ${
                      activeSection === section.id
                        ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700/50 shadow-sm'
                        : 'text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700/50 hover:text-slate-900 dark:hover:text-gray-100'
                    }`}
                  >
                    <span className={`transition-colors duration-200 ${
                      activeSection === section.id 
                        ? 'text-purple-600 dark:text-purple-400' 
                        : 'text-slate-400 dark:text-gray-500'
                    }`}>
                      {section.icon}
                    </span>
                    <span className="font-medium">{section.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 