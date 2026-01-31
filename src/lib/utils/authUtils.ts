import { getSupabaseClient } from '@/lib/supabase';

// Helper function to make authenticated API calls
export async function makeAuthenticatedRequest(url: string, options: RequestInit = {}) {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    throw new Error('Supabase client not available');
  }

  // Get the current session
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError) {
    console.error('Session error:', sessionError);
    throw new Error('Failed to get authentication session');
  }

  // Add authentication header if session exists
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Merge with existing headers if they exist
  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      if (typeof value === 'string') {
        headers[key] = value;
      }
    });
  }

  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  return fetch(url, {
    ...options,
    headers,
  });
}

// Helper function to handle API errors gracefully
export function handleApiError(error: any, context: string): Error {
  console.error(`API error in ${context}:`, error);
  
  if (error instanceof Error) {
    // Network or other errors
    if (error.message.includes('fetch')) {
      return new Error('Network error - please check your connection');
    }
    return error;
  }
  
  // Default error message
  return new Error(`Failed to ${context}`);
}

// Helper function to check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return false;
  }

  try {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session?.access_token;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
} 