import { getSupabaseClient } from './supabase';

export interface SessionData {
  transactions?: any[];
  processingResults?: any;
  currentStep?: 'upload' | 'review' | 'export';
  selectedProvince?: string;
  uiPreferences?: {
    showGameCenter?: boolean;
    showKeywordManager?: boolean;
  };
  transactionTableState?: {
    selectedTransactions?: string[];
    filter?: 'all' | 'needs-review' | 'high-confidence';
    searchTerm?: string;
    viewMode?: 'table' | 'grouped';
    expandedGroups?: string[];
    showBulkActions?: boolean;
  };
  // Allow for flexible data storage
  [key: string]: any;
  timestamp: string;
}

export class SessionDataService {
  private static instance: SessionDataService;
  private supabase: any;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): SessionDataService {
    if (!SessionDataService.instance) {
      SessionDataService.instance = new SessionDataService();
    }
    return SessionDataService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    this.supabase = getSupabaseClient();
    this.isInitialized = true;
  }

  /**
   * Get current user from Supabase
   */
  private async getCurrentUser(): Promise<any> {
    if (!this.supabase) return null;
    
    try {
      const { data: { user }, error } = await this.supabase.auth.getUser();
      if (error || !user) return null;
      return user;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  /**
   * Load session data from server
   */
  async loadSessionData(sessionKey: string): Promise<SessionData | null> {
    try {
      await this.initialize();
      
      if (!this.supabase) {
        console.warn('⚠️ Supabase not available, loading from localStorage');
        return this.loadFromLocalStorage(sessionKey);
      }

      const user = await this.getCurrentUser();
      if (!user) {
        console.warn('⚠️ No authenticated user, skipping server load');
        return null;
      }

      console.log('🔍 Loading session data from API for key:', sessionKey, 'for user:', user.id);

      // Use our Next.js API route instead of direct Supabase calls
      const response = await fetch(`/api/session-data?key=${encodeURIComponent(sessionKey)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await this.supabase.auth.getSession()).data.session?.access_token || ''}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          console.log('ℹ️ No session data found on server for key:', sessionKey);
          return null;
        }
        console.error('❌ Failed to load session data from API:', response.status, response.statusText);
        // Only fallback to localStorage for network/server errors, not auth errors
        if (response.status >= 500) {
          console.warn('⚠️ Server error, falling back to localStorage');
          return this.loadFromLocalStorage(sessionKey);
        }
        // For auth errors (401, 403) or other client errors, don't fallback to localStorage
        console.error('❌ Client error, not falling back to localStorage');
        return null;
      }

      const result = await response.json();
      console.log('✅ Session data loaded from API successfully:', {
        hasData: !!result.data,
        dataKeys: result.data ? Object.keys(result.data) : [],
        hasTransactions: result.data?.dashboard?.transactions?.length > 0,
        transactionCount: result.data?.dashboard?.transactions?.length || 0
      });
      return result.data;

    } catch (error) {
      console.error('❌ Error loading session data:', error);
      // Only fallback to localStorage for network errors, not auth/validation errors
      if (error instanceof TypeError) {
        console.warn('⚠️ Network error, falling back to localStorage');
        return this.loadFromLocalStorage(sessionKey);
      }
      console.error('❌ Non-network error, not falling back to localStorage');
      return null;
    }
  }

  /**
   * Save session data to server
   */
  async saveSessionData(sessionKey: string, data: SessionData): Promise<boolean> {
    try {
      await this.initialize();
      
      if (!this.supabase) {
        console.warn('⚠️ Supabase not available, falling back to localStorage');
        const result = this.saveToLocalStorage(sessionKey, data);
        if (result) {
          console.log('💾 Session data saved to localStorage:', sessionKey);
        }
        return result;
      }

      const user = await this.getCurrentUser();
      if (!user) {
        console.warn('⚠️ No authenticated user, skipping server save');
        return false;
      }

      console.log('🔍 Attempting to save session data to API:', {
        sessionKey,
        userId: user.id,
        dataSize: JSON.stringify(data).length,
        hasTransactions: !!data.dashboard?.transactions,
        transactionCount: data.dashboard?.transactions?.length || 0
      });

      // Prepare data for server storage
      const sessionData = {
        ...data,
        timestamp: new Date().toISOString()
      };

      // Use our Next.js API route instead of direct Supabase calls
      const response = await fetch('/api/session-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await this.supabase.auth.getSession()).data.session?.access_token || ''}`
        },
        body: JSON.stringify({
          sessionKey,
          sessionData
        })
      });

      if (!response.ok) {
        console.error('❌ Failed to save session data to API:', response.status, response.statusText);
        
        // Fallback to localStorage
        const result = this.saveToLocalStorage(sessionKey, data);
        if (result) {
          console.log('💾 Session data saved to localStorage (fallback):', sessionKey);
        }
        return result;
      }

      const result = await response.json();
      console.log('✅ Session data saved to API successfully:', {
        sessionKey,
        recordId: result.id,
        userId: user.id
      });
      return true;

    } catch (error) {
      console.error('❌ Error saving session data:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        sessionKey,
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Fallback to localStorage
      const result = this.saveToLocalStorage(sessionKey, data);
      if (result) {
        console.log('💾 Session data saved to localStorage (fallback):', sessionKey);
      }
      return result;
    }
  }

  /**
   * Delete session data from server
   */
  async deleteSessionData(sessionKey: string): Promise<boolean> {
    try {
      await this.initialize();
      
      if (!this.supabase) {
        console.warn('⚠️ Supabase not available, clearing localStorage');
        return this.deleteFromLocalStorage(sessionKey);
      }

      const user = await this.getCurrentUser();
      if (!user) {
        console.warn('⚠️ No authenticated user, clearing localStorage');
        return this.deleteFromLocalStorage(sessionKey);
      }

      console.log('🗑️ Deleting session data from API for key:', sessionKey);

      // Use our Next.js API route instead of direct Supabase calls
      const response = await fetch(`/api/session-data?key=${encodeURIComponent(sessionKey)}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await this.supabase.auth.getSession()).data.session?.access_token || ''}`
        }
      });

      if (!response.ok) {
        console.error('❌ Failed to delete session data from API:', response.status, response.statusText);
        // Fallback to localStorage
        return this.deleteFromLocalStorage(sessionKey);
      }

      console.log('✅ Session data deleted from API successfully');
      return true;

    } catch (error) {
      console.error('❌ Error deleting session data:', error);
      // Fallback to localStorage
      return this.deleteFromLocalStorage(sessionKey);
    }
  }

  /**
   * Clear all session data for the current user
   */
  async clearAllSessionData(): Promise<boolean> {
    try {
      await this.initialize();
      
      if (!this.supabase) {
        console.warn('⚠️ Supabase not available, clearing localStorage');
        return this.clearAllLocalStorage();
      }

      const user = await this.getCurrentUser();
      if (!user) {
        console.warn('⚠️ No authenticated user, clearing localStorage');
        return this.clearAllLocalStorage();
      }

      console.log('🗑️ Clearing all session data from API for user:', user.id);

      // Use our Next.js API route instead of direct Supabase calls
      const response = await fetch('/api/session-data?clearAll=true', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await this.supabase.auth.getSession()).data.session?.access_token || ''}`
        }
      });

      if (!response.ok) {
        console.error('❌ Failed to clear session data from API:', response.status, response.statusText);
        // Fallback to localStorage
        return this.clearAllLocalStorage();
      }

      console.log('✅ All session data cleared from API successfully');
      return true;

    } catch (error) {
      console.error('❌ Error clearing session data:', error);
      // Fallback to localStorage
      return this.clearAllLocalStorage();
    }
  }

  // Fallback methods for localStorage
  private saveToLocalStorage(sessionKey: string, data: SessionData): boolean {
    try {
      if (typeof window === 'undefined') return false;
      
      const storageKey = `accrued_session_${sessionKey}`;
      localStorage.setItem(storageKey, JSON.stringify({
        ...data,
        timestamp: new Date().toISOString()
      }));
      
      console.log('✅ Session data saved to localStorage');
      return true;
    } catch (error) {
      console.error('❌ Error saving to localStorage:', error);
      return false;
    }
  }

  private loadFromLocalStorage(sessionKey: string): SessionData | null {
    try {
      if (typeof window === 'undefined') return null;
      
      const storageKey = `accrued_session_${sessionKey}`;
      const data = localStorage.getItem(storageKey);
      
      if (!data) return null;
      
      const parsed = JSON.parse(data);
      console.log('✅ Session data loaded from localStorage');
      return parsed;
    } catch (error) {
      console.error('❌ Error loading from localStorage:', error);
      return null;
    }
  }

  private deleteFromLocalStorage(sessionKey: string): boolean {
    try {
      if (typeof window === 'undefined') return false;
      
      const storageKey = `accrued_session_${sessionKey}`;
      localStorage.removeItem(storageKey);
      
      console.log('✅ Session data deleted from localStorage');
      return true;
    } catch (error) {
      console.error('❌ Error deleting from localStorage:', error);
      return false;
    }
  }

  private clearAllLocalStorage(): boolean {
    try {
      if (typeof window === 'undefined') return false;
      
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('accrued_session_')) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      console.log(`✅ Cleared ${keysToRemove.length} session keys from localStorage`);
      return true;
    } catch (error) {
      console.error('❌ Error clearing localStorage:', error);
      return false;
    }
  }
}

// Export singleton instance
export const sessionDataService = SessionDataService.getInstance(); 