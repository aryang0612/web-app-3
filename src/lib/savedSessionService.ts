import { getSupabaseClient } from './supabase';

export class SavedSessionService {
  private supabase = getSupabaseClient();

  /**
   * Check if user has a saved session
   */
  async hasSavedSession(): Promise<boolean> {
    try {
      if (!this.supabase) {
        console.warn('⚠️ Supabase not available, returning false for saved session');
        return false;
      }

      // Get the current session first
      const { data: { session }, error: sessionError } = await this.supabase.auth.getSession();
      if (sessionError) {
        console.error('❌ SavedSessionService: Error getting session:', sessionError);
        return false;
      }

      if (!session) {
        console.warn('⚠️ No active session, returning false for saved session');
        return false;
      }

      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) {
        console.warn('⚠️ No authenticated user, returning false for saved session');
        return false;
      }

      console.log('🔍 SavedSessionService: Checking saved session state for user:', user.id);

      // Check if we have a valid access token
      if (!session.access_token) {
        console.warn('⚠️ No access token available, returning false for saved session');
        return false;
      }

      const response = await fetch('/api/settings/saved-session', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (!response.ok) {
        console.error('❌ SavedSessionService: Failed to check saved session state:', response.status, response.statusText);
        
        // If it's an auth error, try to refresh the session
        if (response.status === 401) {
          console.log('🔄 SavedSessionService: Attempting to refresh session...');
          const { data: { session: refreshedSession }, error: refreshError } = await this.supabase.auth.refreshSession();
          
          if (refreshError) {
            console.error('❌ SavedSessionService: Failed to refresh session:', refreshError);
            return false;
          }
          
          if (refreshedSession?.access_token) {
            console.log('✅ SavedSessionService: Session refreshed, retrying request...');
            const retryResponse = await fetch('/api/settings/saved-session', {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${refreshedSession.access_token}`
              }
            });
            
            if (retryResponse.ok) {
              const result = await retryResponse.json();
              console.log('✅ SavedSessionService: Retrieved saved session state after refresh:', result);
              return result.hasSavedSession || false;
            } else {
              console.error('❌ SavedSessionService: Retry request failed:', retryResponse.status);
              return false;
            }
          }
        }
        
        return false;
      }

      const result = await response.json();
      console.log('✅ SavedSessionService: Retrieved saved session state:', result);
      
      return result.hasSavedSession || false;
    } catch (error) {
      console.error('❌ SavedSessionService: Error checking saved session:', error);
      return false;
    }
  }

  /**
   * Set the saved session state
   */
  async setSavedSession(hasSavedSession: boolean): Promise<boolean> {
    try {
      if (!this.supabase) {
        console.warn('⚠️ Supabase not available, cannot set saved session state');
        return false;
      }

      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) {
        console.warn('⚠️ No authenticated user, cannot set saved session state');
        return false;
      }

      console.log('📝 SavedSessionService: Setting saved session state:', {
        userId: user.id,
        hasSavedSession
      });

      const response = await fetch('/api/settings/saved-session', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await this.supabase.auth.getSession()).data.session?.access_token || ''}`
        },
        body: JSON.stringify({ hasSavedSession })
      });

      if (!response.ok) {
        console.error('❌ SavedSessionService: Failed to set saved session state:', response.status);
        return false;
      }

      const result = await response.json();
      console.log('✅ SavedSessionService: Set saved session state successfully:', result);
      
      return result.success || false;
    } catch (error) {
      console.error('❌ SavedSessionService: Error setting saved session state:', error);
      return false;
    }
  }

  /**
   * Clear the saved session state (set to false)
   */
  async clearSavedSession(): Promise<boolean> {
    return this.setSavedSession(false);
  }

  /**
   * Set the saved session state to true
   */
  async setHasSavedSession(): Promise<boolean> {
    return this.setSavedSession(true);
  }
}

export const savedSessionService = new SavedSessionService(); 