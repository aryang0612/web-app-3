import { createClient, SupabaseClient, FunctionRegion } from '@supabase/supabase-js';

// Extend Window interface for our custom property
declare global {
  interface Window {
    __supabaseVisibilityHandler?: () => void;
  }
}

// Singleton instance
let supabaseInstance: SupabaseClient | null = null;
let supabaseEnabled = false;
let networkStatus = {
  online: typeof navigator !== 'undefined' ? navigator.onLine : true,
  lastCheck: Date.now(),
  retryAttempts: 0
};

// Network status event handlers (only add once)
if (typeof window !== 'undefined' && !(window as any).__supabaseNetworkHandlers) {
  (window as any).__supabaseNetworkHandlers = true;
  
  window.addEventListener('online', () => {
    console.log('✅ Network connection restored');
    networkStatus.online = true;
    networkStatus.retryAttempts = 0;
    // Attempt to reconnect Supabase when back online
    if (supabaseInstance) {
      console.log('🔄 Attempting to refresh auth session after network reconnection');
      supabaseInstance.auth.refreshSession().catch(err => {
        console.warn('Failed to refresh session after reconnect:', err);
      });
    }
  });
  
  window.addEventListener('offline', () => {
    console.log('❌ Network connection lost');
    networkStatus.online = false;
  });
}

// Function to check if network is actually available (beyond just navigator.onLine)
const checkNetworkConnectivity = async (): Promise<boolean> => {
  if (typeof navigator === 'undefined') return true;
  
  // If browser reports offline, no need to check further
  if (!navigator.onLine) return false;
  
  try {
    // Try to fetch a small resource to confirm network connectivity
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch('/api/health-check', {
      method: 'HEAD',
      signal: controller.signal,
      cache: 'no-store'
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.warn('Network check failed:', error);
    return false;
  }
};

export function getSupabaseClient(): SupabaseClient | null {
  // Return existing instance if available
  if (supabaseInstance) {
    return supabaseInstance;
  }

  // Try both server and client env vars
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  // Debug logging
  console.log('🔍 [Supabase] Environment variables:', {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_URL: process.env.SUPABASE_URL,
    hasUrl: !!supabaseUrl,
    hasAnonKey: !!supabaseAnonKey
  });

  // Check if we have the required environment variables
  if (!supabaseUrl || !supabaseAnonKey) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️ Supabase credentials not found - running in offline mode');
    }
    supabaseEnabled = false;
    return null;
  }

  // Validate URL format
  if (!supabaseUrl.startsWith('https://')) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️ Invalid Supabase URL format - running in offline mode');
    }
    supabaseEnabled = false;
    return null;
  }

  // Validate anon key format (should be a JWT token starting with "eyJ")
  if (!supabaseAnonKey.startsWith('eyJ')) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️ Invalid Supabase anon key format - running in offline mode');
    }
    supabaseEnabled = false;
    return null;
  }

  try {
    // Create Supabase client with enhanced configuration
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'implicit',
        // Add these options to handle token refresh issues more gracefully
        storageKey: 'accrued-auth-token',
        storage: {
          getItem: (key: string) => {
            try {
              if (typeof localStorage === 'undefined') return null;
              return localStorage.getItem(key);
            } catch (error) {
              console.warn('Failed to get auth token from storage:', error);
              return null;
            }
          },
          setItem: (key: string, value: string) => {
            try {
              if (typeof localStorage === 'undefined') return;
              localStorage.setItem(key, value);
            } catch (error) {
              console.warn('Failed to set auth token in storage:', error);
            }
          },
          removeItem: (key: string) => {
            try {
              if (typeof localStorage === 'undefined') return;
              localStorage.removeItem(key);
            } catch (error) {
              console.warn('Failed to remove auth token from storage:', error);
            }
          }
        }
      },
      // Add global client options for better network handling
      global: {
        headers: {
          'Content-Type': 'application/json',
        },
        fetch: customFetch
      },
      // Set region to Canada Central
      db: {
        schema: 'public'
      },
      // Enable debug mode in development
      ...(process.env.NODE_ENV === 'development' && {
        debug: true
      })
    });

    // Set up global error handling for auth events
    supabaseInstance.auth.onAuthStateChange((event, session) => {
      console.log('🔐 [Supabase] Auth state change:', event, session?.user?.email);
    });

    // Test the connection
    testDatabaseConnection().then((isConnected) => {
      if (!isConnected) {
        console.warn('⚠️ Supabase connection test failed - running in offline mode');
        supabaseEnabled = false;
      } else {
        console.log('✅ Supabase connection test successful');
        supabaseEnabled = true;
      }
    }).catch((error) => {
      console.error('❌ Supabase connection test error:', error);
      supabaseEnabled = false;
    });

    return supabaseInstance;
  } catch (error) {
    console.error('❌ Failed to create Supabase client:', error);
    supabaseEnabled = false;
    return null;
  }
}

// Custom fetch implementation with timeout, retry logic and network detection
const customFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const MAX_RETRIES = 3;
  const TIMEOUT_MS = 30000; // 30 seconds timeout
  const requestUrl = typeof input === 'string' ? input : input.toString();
  let retryCount = 0;
  let lastError: Error | null = null;
  
  // Enhanced network status tracking
  const networkStatus = {
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    retryAttempts: 0,
    lastError: null as Error | null
  };

  while (retryCount < MAX_RETRIES) {
    try {
      // Check network connectivity before making request
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        console.warn('🌐 Network appears offline, waiting for connection...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        continue;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
      
      // Merge the abort signal with existing init
      const fetchInit = init ? {
        ...init,
        signal: controller.signal
      } : { signal: controller.signal };

      // Log request details for debugging
      console.log(`🔄 [Supabase] Attempt ${retryCount + 1}/${MAX_RETRIES} - URL: ${requestUrl}`);

      // Attempt the fetch
      const response = await fetch(input, fetchInit);
      clearTimeout(timeoutId);
      
      // Reset network status on success
      networkStatus.online = true;
      networkStatus.retryAttempts = 0;
      
      console.log(`✅ [Supabase] Request successful - Status: ${response.status}`);
      return response;
    } catch (error) {
      lastError = error as Error;
      retryCount++;
      
      // Enhanced error logging with more context
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorType = error instanceof Error ? error.constructor.name : typeof error;
      const errorStack = error instanceof Error ? error.stack : undefined;
      
      // Log the full error object for debugging
      console.error(`❌ [Supabase] Request failed (attempt ${retryCount}/${MAX_RETRIES}):`, {
        error: errorMessage,
        type: errorType,
        url: requestUrl,
        retryCount,
        maxRetries: MAX_RETRIES,
        stack: errorStack,
        fullError: error,
        networkStatus: {
          online: typeof navigator !== 'undefined' ? navigator.onLine : true,
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
        }
      });
      
      // More specific error handling
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.warn(`🌐 Network error in Supabase API call, retry ${retryCount}/${MAX_RETRIES}`);
        networkStatus.online = false;
        networkStatus.retryAttempts += 1;
        
        // Wait before retrying with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, retryCount - 1), 10000); // Cap at 10 seconds
        console.log(`⏳ Waiting ${delay}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      } else if (error instanceof DOMException && error.name === 'AbortError') {
        console.warn(`⏰ Request timeout after ${TIMEOUT_MS}ms, retry ${retryCount}/${MAX_RETRIES}`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      } else if (error instanceof Error && error.message.includes('CORS')) {
        console.error(`🚫 CORS error: ${errorMessage}`);
        break; // Don't retry CORS errors
      } else if (error instanceof Error && error.message.includes('NetworkError')) {
        console.warn(`🌐 Network error: ${errorMessage}, retry ${retryCount}/${MAX_RETRIES}`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        continue;
      } else {
        // For other types of errors, log details but don't retry
        console.error(`❌ [Supabase] Non-retryable error (attempt ${retryCount}/${MAX_RETRIES}):`, {
          error: errorMessage,
          type: errorType,
          url: requestUrl,
          fullError: error
        });
        break;
      }
    }
  }
  
  // All retries failed - provide detailed error information
  const finalError = lastError || new Error('Failed to fetch after maximum retries');
  console.error(`💥 [Supabase] All retries failed for: ${requestUrl}`, {
    finalError: finalError.message,
    errorType: finalError.constructor.name,
    retryAttempts: retryCount,
    networkStatus: networkStatus,
    lastError: lastError
  });
  
  throw finalError;
};

export function isSupabaseEnabled(): boolean {
  return supabaseEnabled;
}

// Export network status info
export function getNetworkStatus() {
  return {
    ...networkStatus,
    isOnline: networkStatus.online
  };
}

// Create an authenticated Supabase client for server-side RLS operations
export async function getAuthenticatedSupabaseClient(): Promise<SupabaseClient | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️ Supabase credentials not found for authenticated client');
    return null;
  }

  try {
    // Get the current session
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.warn('⚠️ Could not get base Supabase client');
      return null;
    }

    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      console.warn('⚠️ No active session found:', sessionError);
      return null;
    }

    // Create a new client instance with the session token
    const authenticatedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
      },
      global: {
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      }
    });

    return authenticatedClient;
  } catch (error) {
    console.error('❌ Failed to create authenticated Supabase client:', error);
    return null;
  }
}

// Add offline mode fallback functions
export function isOfflineMode(): boolean {
  return !supabaseEnabled;
}

export function getOfflineData<T>(key: string, defaultValue: T): T {
  try {
    if (typeof localStorage === 'undefined') return defaultValue;
    const stored = localStorage.getItem(`accrued-offline-${key}`);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.warn('Failed to get offline data:', error);
    return defaultValue;
  }
}

export function setOfflineData<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(`accrued-offline-${key}`, JSON.stringify(value));
  } catch (error) {
    console.warn('Failed to set offline data:', error);
  }
}

// Enhanced error handling for auth functions
export async function getCurrentUser() {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    console.warn('⚠️ Supabase not available, returning offline user data');
    const offlineUser = getOfflineData('currentUser', null);
    return offlineUser;
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.error('❌ Error getting current user:', error);
      return null;
    }
    
    // Store user data for offline mode
    if (user) {
      setOfflineData('currentUser', user);
    }
    
    return user;
  } catch (error) {
    console.error('❌ Exception getting current user:', error);
    return getOfflineData('currentUser', null);
  }
}

// Helper function to check if user is authenticated
export async function isUserAuthenticated(): Promise<boolean> {
  try {
    const user = await getCurrentUser();
    return user !== null;
  } catch (error) {
    console.warn('⚠️ Authentication check failed:', error);
    return false;
  }
}

// Helper function to get authenticated user safely
export async function getAuthenticatedUser() {
  const isAuthenticated = await isUserAuthenticated();
  if (!isAuthenticated) {
    return null;
  }
  return await getCurrentUser();
}

// Type definitions for the database
export interface LearnedPattern {
  id: string;
  user_id: string;
  organization_id?: string;
  pattern: string;
  category_code: string;
  confidence: number;
  usage_count: number;
  last_used: string;
  created_at: string;
  updated_at: string;
}

export interface UserCorrection {
  id: string;
  user_id: string;
  organization_id?: string;
  original_description: string;
  corrected_category_code: string;
  created_at: string;
}

// Database operation helpers with proper error handling
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.warn('⚠️ Supabase not available - cannot test database connection');
      return false;
    }
    
    const { data, error } = await supabase.from('learned_patterns').select('count').limit(1);
    
    if (error) {
      console.error('❌ Database connection test failed:', error.message);
      return false;
    }
    
    // Database connection test successful
    return true;
  } catch (error) {
    console.error('❌ Database connection test error:', error);
    return false;
  }
}

// Helper function to invoke Edge Functions with Canada Central region
export async function invokeEdgeFunction<T = any>(
  functionName: string, 
  body?: any
): Promise<{ data: T | null; error: any }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, error: new Error('Supabase client not available') };
  }

  try {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body,
      region: FunctionRegion.CaCentral1 // Use Canada Central region
    });

    return { data, error };
  } catch (error) {
    console.error(`Error invoking Edge Function ${functionName}:`, error);
    return { data: null, error };
  }
} 