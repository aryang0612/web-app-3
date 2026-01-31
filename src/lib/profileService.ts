import { getSupabaseClient } from './supabase';

export interface Profile {
  id: string;
  user_id: string;
  display_name?: string;
  business_name?: string;
  profile_picture_url?: string;
  province?: string;
  subscription_tier?: string;
  organization_id?: string;
  has_saved_session?: boolean;
  created_at: string;
  updated_at: string;
}

export class ProfileService {
  /**
   * Get user profile with proper RLS handling
   * Tries client-side query first, falls back to API if RLS blocks it
   */
  static async getUserProfile(userId: string): Promise<Profile | null> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ ProfileService: Supabase client not available');
      return null;
    }

    try {
      console.log('🔍 ProfileService: Attempting direct database query...');
      
      // First, try the direct database query (respects RLS)
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('❌ ProfileService: Direct query failed:', {
          error,
          message: error.message,
          code: error.code,
          details: error.details
        });

        // Check if this is an RLS error
        const isRLSError = error.code === 'PGRST116' || 
                          error.message?.includes('row security') ||
                          error.message?.includes('permission denied');

        if (isRLSError) {
          console.log('🔄 ProfileService: RLS error detected, trying API fallback...');
          return await this.getProfileViaAPI();
        } else {
          console.error('❌ ProfileService: Unexpected database error:', error);
          return null;
        }
      }

      console.log('✅ ProfileService: Direct query successful:', profile);
      return profile;
      
    } catch (error) {
      console.error('❌ ProfileService: Unexpected error:', error);
      return await this.getProfileViaAPI();
    }
  }

  /**
   * Get profile via API (bypasses RLS using service role)
   */
  private static async getProfileViaAPI(): Promise<Profile | null> {
    try {
      console.log('🔄 ProfileService: Attempting API fallback...');
      
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('❌ ProfileService: Supabase client not available for API fallback');
        return null;
      }
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        console.error('❌ ProfileService: No session token available for API call');
        return null;
      }

      const response = await fetch('/api/settings/profile', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (!response.ok) {
        console.error('❌ ProfileService: API call failed:', response.status);
        return null;
      }

      const profileData = await response.json();
      console.log('✅ ProfileService: API fallback successful:', profileData);
      return profileData;
      
    } catch (error) {
      console.error('❌ ProfileService: API fallback failed:', error);
      return null;
    }
  }

  /**
   * Create or update user profile
   */
  static async createOrUpdateProfile(profileData: Partial<Profile>): Promise<Profile | null> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ ProfileService: Supabase client not available');
      return null;
    }

    try {
      console.log('🔍 ProfileService: Creating/updating profile...');
      
      const { data: profile, error } = await supabase
        .from('profiles')
        .upsert(profileData, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        console.error('❌ ProfileService: Profile update failed:', error);
        return null;
      }

      console.log('✅ ProfileService: Profile updated successfully:', profile);
      return profile;
      
    } catch (error) {
      console.error('❌ ProfileService: Profile update error:', error);
      return null;
    }
  }

  /**
   * Check if user has a profile
   */
  static async hasProfile(userId: string): Promise<boolean> {
    const profile = await this.getUserProfile(userId);
    return profile !== null;
  }
} 