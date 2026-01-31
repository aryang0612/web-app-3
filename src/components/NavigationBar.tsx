'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { AppIcons, IconSizes, IconColors } from '../lib/iconSystem';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useProfile } from '../lib/hooks/useProfile';
import { getSupabaseClient } from '../lib/supabase';

import ClientDropdown from './ClientDropdown';
import NotificationBell from './NotificationBell';
import '../styles/auth-fixes.css';
import { motion } from 'framer-motion';

interface NavigationBarProps {
  currentStep?: 'upload' | 'review' | 'export';
  activeSection?: 'dashboard' | 'reconcile' | 'reports' | 'settings' | 'help';
  onNewFile?: () => void;
  showNewFileButton?: boolean;
  onShowGameCenter?: () => void;
  isProcessing?: boolean;
}

export default function NavigationBar({ 
  currentStep, 
  activeSection = 'dashboard',
  onNewFile,
  showNewFileButton = false,
  onShowGameCenter,
  isProcessing = false
}: NavigationBarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showReportsDropdown, setShowReportsDropdown] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [authKey, setAuthKey] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { user, signOut, loading } = useAuth();
  const { theme } = useTheme();
  const { profile, loading: profileLoading, refreshProfile } = useProfile();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reportsDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const supabase = getSupabaseClient();
  const pathname = usePathname();
  const router = useRouter();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (reportsDropdownRef.current && !reportsDropdownRef.current.contains(event.target as Node)) {
        setShowReportsDropdown(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdowns when pressing Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        setShowReportsDropdown(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Add accessibility attributes to auth form inputs
  useEffect(() => {
    if (showLogin) {
      const timer = setTimeout(() => {
        const emailInput = document.querySelector('.supabase-auth-ui input[type="email"]');
        const passwordInput = document.querySelector('.supabase-auth-ui input[type="password"]');
        
        if (emailInput) {
          emailInput.setAttribute('id', 'auth-email');
          emailInput.setAttribute('name', 'email');
        }
        
        if (passwordInput) {
          passwordInput.setAttribute('id', 'auth-password');
          passwordInput.setAttribute('name', 'password');
        }
        
        const inputs = document.querySelectorAll('.supabase-auth-ui input');
        inputs.forEach(input => {
          const label = input.previousElementSibling;
          if (label && label.tagName === 'LABEL' && !label.getAttribute('for') && input.getAttribute('id')) {
            label.setAttribute('for', input.getAttribute('id') || '');
          }
        });
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [showLogin, authKey]);

  // Refresh profile when user changes - only when necessary
  useEffect(() => {
    // Only refresh if we have a user but no profile data yet
    if (user && !profile && !profileLoading) {
      console.log('🔄 NavigationBar: User detected but no profile, refreshing...');
      refreshProfile();
    }
  }, [user?.id, profile, profileLoading, refreshProfile]);

  // Listen for profile-updated event to refresh profile immediately
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const handleProfileUpdated = () => {
      console.log('🔄 NavigationBar: Profile update event received, refreshing...');
      // Clear any existing timeout to prevent multiple refreshes
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      // Add a small delay to ensure the profile update has been saved
      timeoutId = setTimeout(() => {
        refreshProfile();
      }, 100);
    };
    
    window.addEventListener('profile-updated', handleProfileUpdated);
    return () => {
      window.removeEventListener('profile-updated', handleProfileUpdated);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [refreshProfile]);
  
  const navigationItems = [
    { label: 'Dashboard', href: '/dashboard', key: 'dashboard' },
    { label: 'Reconcile', href: '/', key: 'reconcile' },
    { label: 'Settings', href: '/settings', key: 'settings' },
    { label: 'Help', href: '/help', key: 'help' }
  ];

  // Reports dropdown items with icons
  const reportsItems = [
    { 
      label: 'Profit & Loss', 
      href: '/reports/pnl', 
      icon: AppIcons.financial.trending,
      description: 'Revenue & expense analysis'
    },
    { 
      label: 'Balance Sheet', 
      href: '/reports/balance-sheet', 
      icon: AppIcons.financial.chart,
      description: 'Assets, liabilities & equity'
    },
    { 
      label: 'Cash Flow', 
      href: '/reports/cash-flow', 
      icon: AppIcons.financial.money,
      description: 'Cash movement tracking'
    }
  ];

  // Determine if current path is in reports section and which specific report
  const isReportsActive = activeSection === 'reports' || pathname?.startsWith('/reports');
  const activeReportPath = pathname?.startsWith('/reports/') ? pathname : null;

  // Get user initials from profile name or email
  const getUserInitials = (name?: string, email?: string) => {
    // Hard coded for this branch
    return 'TM';
  };

  // Get display name from profile or email - optimized to reduce logging
  const getDisplayName = (name?: string, email?: string) => {
    // Hard coded for this branch
    return 'Tina MacIntosh';
  };

  // Get current user display info - memoized to prevent unnecessary recalculations
  const profileName = profile?.full_name || profile?.name;
  
  // Memoize the display name calculation to prevent unnecessary recalculations
  const currentDisplayName = useMemo(() => {
    return getDisplayName(profileName, user?.email);
  }, [profileName, user?.email]);
  
  const currentUserInitials = useMemo(() => {
    return getUserInitials(profileName, user?.email);
  }, [profileName, user?.email]);

  // Debug logging - only log when profile data changes significantly
  useEffect(() => {
    if (profile || user?.email) {
      console.log('NavBar Debug:', { 
        user: user?.email, 
        profile: profileName, 
        displayName: currentDisplayName,
        initials: currentUserInitials,
        fullProfile: profile,
        fullName: profile?.full_name,
        name: profile?.name,
        profileLoading,
        authLoading: loading
      });
    }
  }, [profile?.full_name, profile?.name, user?.email, currentDisplayName, currentUserInitials, profileLoading, loading]);

  const handleLogout = async () => {
    await signOut();
    setIsProfileOpen(false);
  };

  const handleShowLogin = () => {
    setShowLogin(true);
  };

  const handleCloseLogin = () => {
    setShowLogin(false);
    setAuthKey(prev => prev + 1);
  };



  const handleReportsClick = () => {
    console.log('🔍 Reports dropdown clicked, current state:', showReportsDropdown);
    setShowReportsDropdown(!showReportsDropdown);
    console.log('🔍 Reports dropdown new state:', !showReportsDropdown);
  };

  const handleReportsItemClick = () => {
    console.log('🔍 Reports item clicked, closing dropdown');
    setShowReportsDropdown(false);
  };

  return (
    <>
      {/* Ultra-premium Apple/macOS-inspired Navbar */}
      <header 
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg shadow-md rounded-b-xl h-16"
        style={{ 
          backgroundColor: 'var(--theme-bg-primary)',
          borderBottomColor: 'var(--theme-border)',
          borderBottomWidth: '1px'
        }}
      >
        <nav className="w-full h-16 px-8 flex items-center justify-between">
          {/* LEFT: Logo */}
          <div className="flex items-center gap-4 flex-shrink-0">
              <div className="flex items-center gap-3 group">
                <div className="relative">
                <div className="w-12 h-12 flex items-center justify-center transition-all duration-500 group-hover:scale-105 relative" style={{ backgroundColor: 'transparent !important' }}>
                  {/* Enhanced Background Glow */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/30 to-pink-500/20 opacity-60 group-hover:opacity-100 transition-all duration-500 blur-lg scale-110 group-hover:scale-125" />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400/30 via-violet-400/40 to-purple-400/30 opacity-40 group-hover:opacity-80 transition-all duration-700 blur-md scale-105 group-hover:scale-120" />
                  
                  {/* Logo with enhanced styling - FORCE TRANSPARENT */}
                  <div 
                    className="w-7 h-7 transition-all duration-500 group-hover:scale-110 relative z-10 drop-shadow-sm"
                    style={{
                      backgroundImage: 'url(/accrued-logo.png)',
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'center',
                      backgroundColor: 'transparent !important',
                      border: 'none !important',
                      boxShadow: 'none !important'
                    }}
                    aria-label="Accrued Logo"
                  />
                </div>
              </div>
              <span 
                className="text-lg font-bold tracking-tight group-hover:scale-105 transition-all duration-300 font-inter select-none text-black dark:text-white"
                style={{ 
                  backgroundColor: 'transparent !important',
                  border: 'none !important',
                  textShadow: 'none !important'
                }}
              >
                Accrued
              </span>
              </div>
            </div>

          {/* CENTER: Nav Links */}
            <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center">
            <div className="flex items-center gap-4">
                {[
                { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: AppIcons.navigation.home },
                { key: 'reconcile', label: 'Reconcile', href: '/', icon: AppIcons.files.file },
                { key: 'reports', label: 'Reports', href: '/reports', icon: AppIcons.navigation.reports },
                { key: 'settings', label: 'Settings', href: '/settings', icon: AppIcons.navigation.settings },
                { key: 'help', label: 'Help', href: '/help', icon: AppIcons.navigation.help }
                ].map((item) => {
                  const isActive = activeSection === item.key;
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200 font-inter select-none
                      ${isActive
                        ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                        : 'text-slate-700 dark:text-slate-200 font-medium hover:text-indigo-500 dark:hover:text-indigo-300'}
                    `}
                  >
                    <item.icon className={`w-4 h-4 ${isActive ? 'opacity-100' : 'opacity-80'} transition-all duration-200`} />
                    <span className="hidden sm:inline text-xs">{item.label}</span>
                            {isActive && (
                      <span className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 w-4 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-sm blur-[0.5px]" />
                            )}
                          </Link>
                        );
                      })}
              </div>
            </div>

          {/* RIGHT: Actions */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Upload Button */}
              {showNewFileButton && onNewFile && (
                <motion.button
                whileHover={{ scale: 1.08, boxShadow: '0 0 0 4px rgba(99,102,241,0.12)' }}
                whileTap={{ scale: 0.97 }}
                  onClick={onNewFile}
                className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 shadow-sm border border-slate-200 dark:border-slate-700"
                title="Upload New File"
                >
                <AppIcons.files.upload className="w-5 h-5" />
                </motion.button>
              )}

            {/* Notification Bell */}
              <NotificationBell />

            {/* Client Dropdown - Compact Icon Only */}
            <div className="flex-shrink-0">
                <ClientDropdown />
              </div>



            {/* Profile Section */}
              {user && !profileLoading && (profile || user.email) && (
              <div className="relative z-50 flex-shrink-0 group">
                  <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 font-inter"
                  >
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 shadow-md">
                      {profile?.profilePicture ? (
                        <img
                          src={profile.profilePicture}
                          alt={currentDisplayName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            const fallback = document.createElement('span');
                            fallback.className = 'text-white text-sm font-medium';
                            fallback.textContent = currentUserInitials;
                            parent.appendChild(fallback);
                          }
                        }}
                        />
                      ) : (
                        <span className="text-white text-sm font-medium">
                          {currentUserInitials}
                        </span>
                      )}
                    </div>
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-[120px]">
                        {currentDisplayName}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                      tina@rpfaccounting.com
                    </span>
                    </div>
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" className={`ml-1 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </motion.button>
                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 top-full mt-3 w-72 bg-white/95 dark:bg-black/95 backdrop-blur-md rounded-xl shadow-xl border border-slate-200/60 dark:border-slate-700/60 py-2 px-4 z-[9999]"
                    >
                    <div className="flex items-center gap-3 py-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden">
                            {profile?.profilePicture ? (
                              <img
                                src={profile.profilePicture}
                                alt={currentDisplayName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                const fallback = document.createElement('span');
                                fallback.className = 'text-white font-medium text-lg';
                                fallback.textContent = currentUserInitials;
                                parent.appendChild(fallback);
                              }
                            }}
                              />
                            ) : (
                          <span className="text-white font-medium text-lg">
                                {currentUserInitials}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {currentDisplayName}
                            </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          tina@rpfaccounting.com
                            </p>
                          </div>
                        </div>
                    <div className="py-2">
                        <Link
                          href="/settings"
                        className="block px-2 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                        Profile & Settings
                        </Link>
                          <button
                            onClick={handleLogout}
                        className="block w-full text-left px-2 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors"
                          >
                            Sign Out
                          </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
          </div>
        </nav>
      </header>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sign In</h2>
              <button
                onClick={handleCloseLogin}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <AppIcons.navigation.close className={IconSizes.md} />
              </button>
            </div>
            
            <div className="space-y-4">
              {supabase && (
                <Auth
                  key={authKey}
                  supabaseClient={supabase!}
                  appearance={{
                    theme: ThemeSupa,
                    style: {
                      container: {
                        background: 'transparent',
                      },
                      input: {
                        color: '#ffffff',
                        background: '#374151',
                        border: '1px solid #4b5563',
                        borderRadius: '8px',
                        padding: '12px',
                        fontSize: '14px',
                      },
                      button: {
                        background: '#7c3aed',
                        color: 'white',
                        borderRadius: '8px',
                        padding: '12px 24px',
                        fontSize: '14px',
                        fontWeight: '500',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      },
                      label: {
                        color: '#d1d5db',
                        fontSize: '14px',
                        fontWeight: '500',
                        display: 'block',
                        marginBottom: '8px'
                      },
                      message: {
                        color: '#ef4444',
                        fontSize: '14px',
                        textAlign: 'center',
                      },
                    },
                    variables: {
                      default: {
                        colors: {
                          inputBackground: '#374151',
                          inputBorder: '#4b5563',
                          inputText: '#ffffff',
                          inputPlaceholder: '#9ca3af',
                        }
                      }
                    }
                  }}
                  providers={[]}
                  redirectTo={typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined}
                  onlyThirdPartyProviders={false}
                  magicLink={true}
                  showLinks={true}
                  localization={{
                    variables: {
                      sign_in: {
                        email_label: 'Email Address',
                        password_label: 'Password',
                        button_label: 'Sign In',
                        email_input_placeholder: 'Enter your email',
                        password_input_placeholder: 'Enter your password',
                        link_text: 'Already have an account? Sign in',
                        loading_button_label: 'Signing in...',
                      },
                      sign_up: {
                        email_label: 'Email Address',
                        password_label: 'Password',
                        button_label: 'Sign Up',
                        email_input_placeholder: 'Enter your email',
                        password_input_placeholder: 'Create a password',
                        link_text: "Don't have an account? Sign up",
                        loading_button_label: 'Signing up...',
                      },
                      magic_link: {
                        email_input_label: 'Email Address',
                        email_input_placeholder: 'Enter your email',
                        button_label: 'Send Magic Link',
                        link_text: 'Send a magic link to your email',
                        loading_button_label: 'Sending...',
                      },
                      forgotten_password: {
                        email_label: 'Email Address',
                        button_label: 'Send Reset Instructions',
                        email_input_placeholder: 'Enter your email',
                        link_text: 'Forgot your password?',
                        loading_button_label: 'Sending...',
                      },
                    },
                  }}
                />
              )}
              
              {/* Signup Link */}
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Don't have an account?{' '}
                  <a 
                    href="/signup" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium underline"
                  >
                    Sign up here
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
} 