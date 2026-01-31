import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '../supabase';
import { makeAuthenticatedRequest, handleApiError } from '../utils/authUtils';

export interface SelectedClient {
  id: string;
  name: string;
  industry: string;
  business_type: string;
  province: string;
  is_active: boolean;
  role: 'owner' | 'admin' | 'user';
}

export interface UseSelectedClientReturn {
  selectedClient: SelectedClient | null;
  isLoading: boolean;
  error: string | null;
  switchClient: (client: SelectedClient) => Promise<void>;
  clearClient: () => void;
  hasClient: boolean;
}

export function useSelectedClient(): UseSelectedClientReturn {
  const [selectedClient, setSelectedClient] = useState<SelectedClient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = getSupabaseClient();

  // Load selected client from localStorage and sync with server
  useEffect(() => {
    const loadSelectedClient = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // If no Supabase client, return early
        if (!supabase) {
          setSelectedClient(null);
          setIsLoading(false);
          return;
        }

        // Try to load from server first with authentication
        try {
          const response = await makeAuthenticatedRequest('/api/clients/switch', {
            method: 'GET',
          });

          if (response.ok) {
            const data = await response.json();
            if (data.client) {
              setSelectedClient(data.client);
              // Also update localStorage (browser only)
              if (typeof window !== 'undefined') {
                localStorage.setItem('selectedClient', JSON.stringify(data.client));
              }
            }
          } else if (response.status === 401) {
            // Not authenticated - clear any stored client
            setSelectedClient(null);
            if (typeof window !== 'undefined') {
              localStorage.removeItem('selectedClient');
            }
          } else {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (apiError) {
          console.warn('Failed to load from server, using localStorage fallback:', apiError);
          
          // Fallback to localStorage
          if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('selectedClient');
            if (stored) {
              setSelectedClient(JSON.parse(stored));
            }
          }
        }
      } catch (err) {
        const handledError = handleApiError(err, 'load selected client');
        setError(handledError.message);
        
        // Final fallback to localStorage
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('selectedClient');
          if (stored) {
            setSelectedClient(JSON.parse(stored));
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadSelectedClient();
  }, [supabase]);

  const switchClient = async (client: SelectedClient) => {
    try {
      setError(null);
      setSelectedClient(client);
      if (typeof window !== 'undefined') {
        localStorage.setItem('selectedClient', JSON.stringify(client));
      }

      // Sync with server if available
      if (supabase) {
        try {
          const response = await makeAuthenticatedRequest('/api/clients/switch', {
            method: 'POST',
            body: JSON.stringify({ clientId: client.id }),
          });

          if (!response.ok) {
            if (response.status === 401) {
              console.warn('Not authenticated - client switch saved locally only');
            } else {
              throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
          }
        } catch (apiError) {
          console.warn('Failed to sync with server, client switch saved locally:', apiError);
        }
      }
    } catch (err) {
      const handledError = handleApiError(err, 'switch client');
      setError(handledError.message);
    }
  };

  const clearClient = () => {
    setSelectedClient(null);
    localStorage.removeItem('selectedClient');
  };

  return {
    selectedClient,
    isLoading,
    error,
    switchClient,
    clearClient,
    hasClient: !!selectedClient,
  };
} 