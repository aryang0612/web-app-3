import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { SettingsAPI } from '../api/settings';
import { useNetworkError } from '../../context/NetworkErrorContext';

export interface UserProfile {
  id: string;
  name: string;
  full_name?: string;
  email: string;
  businessName: string;
  profilePicture?: string;
  province?: string;
  org_id?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomKeyword {
  id: string;
  keyword: string;
  accountCode: string;
  confidence: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileWithKeywords {
  profile: UserProfile | null;
  customKeywords: CustomKeyword[];
}

export const useProfile = () => {
  const { user, loading: authLoading } = useAuth();
  const { showNetworkError, hideNetworkError } = useNetworkError();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [customKeywords, setCustomKeywords] = useState<CustomKeyword[]>([]);
  const [loading, setLoading] = useState(false);
  const [keywordsLoading, setKeywordsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    // Hard coded profile data for this branch
    const hardcodedProfile: UserProfile = {
      id: 'tina-macintosh-user',
      name: 'Tina MacIntosh',
      full_name: 'Tina MacIntosh',
      email: 'tina@rpfaccounting.com',
      businessName: 'RPF Accounting',
      profilePicture: '/assets/tina-macintosh.png',
      province: 'Ontario',
      org_id: 'rpf-accounting-org',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setLoading(true);
    // Simulate a small delay to match real API behavior
    setTimeout(() => {
      setProfile(hardcodedProfile);
      setLoading(false);
    }, 100);
  }, [authLoading]);

  const fetchCustomKeywords = useCallback(async () => {
    // Only fetch keywords for authenticated users
    if (!user) {
      console.log('🔍 useProfile: No user, skipping keyword fetch');
      setCustomKeywords([]);
      return;
    }

    try {
      console.log('🔍 useProfile: Starting keyword fetch for user:', user.email);
      setKeywordsLoading(true);
      
      // Try all available methods to get the keywords
      let keywordsData: CustomKeyword[] = [];
      let errorMessages: string[] = [];
      
      // Method 1: Try with auth token
      try {
        console.log('🔍 useProfile: Trying auth token approach...');
        keywordsData = await SettingsAPI.getCustomKeywords();
        console.log('✅ useProfile: Successfully fetched keywords via auth token:', keywordsData?.length || 0);
        
        // If successful, update state and return
        setCustomKeywords(keywordsData || []);
        setKeywordsLoading(false);
        return;
      } catch (err1) {
        // Log error but continue to next approach
        const errorMsg = err1 instanceof Error ? err1.message : 'Unknown error';
        console.warn('⚠️ useProfile: Auth token approach failed:', errorMsg);
        errorMessages.push(`Auth token approach: ${errorMsg}`);
        
        // If it's a network error, show the dialog and don't try other methods
        if (errorMsg.includes('Network connectivity issue') || errorMsg.includes('Failed to fetch')) {
          console.warn('🌐 useProfile: Network issue detected, showing error dialog');
          showNetworkError(errorMsg, () => fetchCustomKeywords());
          setCustomKeywords([]);
          setKeywordsLoading(false);
          return;
        }
      }
      
      // Method 2: Try with userId parameter (only if first method wasn't a network error)
      try {
        console.log('🔍 useProfile: Trying userId parameter approach...');
        keywordsData = await SettingsAPI.getCustomKeywordsWithUserId(user.id);
        console.log('✅ useProfile: Successfully fetched keywords via userId:', keywordsData?.length || 0);
        
        // If successful, update state and return
        setCustomKeywords(keywordsData || []);
        setKeywordsLoading(false);
        return;
      } catch (err2) {
        // Log error but continue
        const errorMsg = err2 instanceof Error ? err2.message : 'Unknown error';
        console.warn('⚠️ useProfile: UserId parameter approach failed:', errorMsg);
        errorMessages.push(`UserId approach: ${errorMsg}`);
        
        // If it's a network error, show the dialog
        if (errorMsg.includes('Network connectivity issue') || errorMsg.includes('Failed to fetch')) {
          console.warn('🌐 useProfile: Network issue detected in userId approach, showing error dialog');
          showNetworkError(errorMsg, () => fetchCustomKeywords());
        }
      }
      
      // If we got here, both approaches failed but didn't throw (returned empty arrays)
      // Just use whatever the last attempt returned
      console.log('⚠️ useProfile: All approaches attempted, using last result:', keywordsData?.length || 0);
      setCustomKeywords(keywordsData || []);
      
      // Only log errors if we actually have no data
      if (!keywordsData?.length) {
        console.error('❌ useProfile: All keyword fetch methods failed:', errorMessages.join('; '));
      }
    } catch (err) {
      // This should rarely happen as we catch errors in each individual approach
      console.error('❌ useProfile: Unexpected error in fetchCustomKeywords:', err);
      if (err instanceof Error) {
        console.error('❌ useProfile: Error details:', {
          message: err.message,
          stack: err.stack
        });
      }
      setCustomKeywords([]);
    } finally {
      setKeywordsLoading(false);
    }
  }, [user, showNetworkError]);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    // Hard coded profile data for this branch - just return the same hardcoded profile
    const hardcodedProfile: UserProfile = {
      id: 'tina-macintosh-user',
      name: 'Tina MacIntosh',
      full_name: 'Tina MacIntosh',
      email: 'tina@rpfaccounting.com',
      businessName: 'RPF Accounting',
      profilePicture: '/assets/tina-macintosh.png',
      province: 'Ontario',
      org_id: 'rpf-accounting-org',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...updates // Apply any updates on top of hardcoded data
    };
    
    setProfile(hardcodedProfile);
    return hardcodedProfile;
  }, [user]);

  const addCustomKeyword = useCallback(async (keyword: string, accountCode: string, confidence: number = 100) => {
    if (!user) {
      throw new Error('Authentication required for keyword management');
    }

    try {
      const newKeyword = await SettingsAPI.addCustomKeyword(keyword, accountCode, confidence);
      setCustomKeywords(prev => [...prev, newKeyword]);
      return newKeyword;
    } catch (err) {
      console.error('Failed to add custom keyword:', err);
      throw err;
    }
  }, [user]);

  const updateCustomKeyword = useCallback(async (keywordId: string, updates: Partial<Omit<CustomKeyword, 'id' | 'createdAt' | 'updatedAt'>>) => {
    if (!user) {
      throw new Error('Authentication required for keyword management');
    }

    try {
      const updatedKeyword = await SettingsAPI.updateCustomKeyword(keywordId, updates);
      setCustomKeywords(prev => prev.map(k => k.id === keywordId ? updatedKeyword : k));
      return updatedKeyword;
    } catch (err) {
      console.error('Failed to update custom keyword:', err);
      throw err;
    }
  }, [user]);

  const deleteCustomKeyword = useCallback(async (keywordId: string) => {
    if (!user) {
      throw new Error('Authentication required for keyword management');
    }

    try {
      await SettingsAPI.deleteCustomKeyword(keywordId);
      setCustomKeywords(prev => prev.filter(k => k.id !== keywordId));
    } catch (err) {
      console.error('Failed to delete custom keyword:', err);
      throw err;
    }
  }, [user]);

  const refreshProfile = useCallback(() => {
    fetchProfile();
  }, [fetchProfile]);

  const refreshKeywords = useCallback(() => {
    fetchCustomKeywords();
  }, [fetchCustomKeywords]);

  const refreshAll = useCallback(() => {
    fetchProfile();
    fetchCustomKeywords();
  }, [fetchProfile, fetchCustomKeywords]);

  // Fetch profile when authentication state changes
  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      // Hard coded profile data for this branch
          const hardcodedProfile: UserProfile = {
      id: 'tina-macintosh-user',
      name: 'Tina MacIntosh',
      full_name: 'Tina MacIntosh',
      email: 'tina@rpfaccounting.com',
      businessName: 'RPF Accounting',
      profilePicture: '/assets/tina-macintosh.png',
      province: 'Ontario',
      org_id: 'rpf-accounting-org',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
      
      setLoading(true);
      // Simulate a small delay to match real API behavior
      setTimeout(() => {
        if (mounted) {
          setProfile(hardcodedProfile);
          setLoading(false);
        }
      }, 100);
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [user?.id, authLoading]); // Re-run when user ID changes or auth loading changes

  // Fetch custom keywords when user authentication changes
  useEffect(() => {
    fetchCustomKeywords();
  }, [fetchCustomKeywords]);

  return {
    // Profile data
    profile,
    loading: loading || authLoading,
    error,
    updateProfile,
    refreshProfile,
    
    // Custom keywords data
    customKeywords,
    keywordsLoading,
    addCustomKeyword,
    updateCustomKeyword,
    deleteCustomKeyword,
    refreshKeywords,
    
    // Combined utilities
    refreshAll,
    isAuthenticated: !!user,
    isGuest: !user || profile?.id === 'guest_user',
    
    // User context for components
    user,
    
    // Convenience getters
    totalKeywords: customKeywords.length,
    hasCustomKeywords: customKeywords.length > 0
  };
}; 