import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '../supabase';
import { makeAuthenticatedRequest, handleApiError } from '../utils/authUtils';

export interface ClientData {
  id: string;
  name: string;
  industry: string;
  business_type: string;
  province: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  is_active: boolean;
  role: 'owner' | 'admin' | 'user';
  stats?: {
    total_transactions: number;
    total_revenue: number;
    monthly_avg: number;
    last_upload: string | null;
  };
}

export interface UseClientsReturn {
  clients: ClientData[];
  isLoading: boolean;
  error: string | null;
  refreshClients: () => Promise<void>;
  createClient: (clientData: Omit<ClientData, 'id' | 'role' | 'stats'>) => Promise<ClientData | null>;
  updateClient: (id: string, updates: Partial<ClientData>) => Promise<ClientData | null>;
  deleteClient: (id: string) => Promise<boolean>;
}

export function useClients(): UseClientsReturn {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = getSupabaseClient();

  const fetchClients = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // If no Supabase client, return empty array
      if (!supabase) {
        setClients([]);
        setIsLoading(false);
        return;
      }

      const response = await makeAuthenticatedRequest('/api/clients/list', {
        method: 'GET',
      });

      if (!response.ok) {
        if (response.status === 401) {
          setClients([]);
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setClients(data.clients || []);
    } catch (err) {
      const handledError = handleApiError(err, 'fetch clients');
      setError(handledError.message);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  const createClient = useCallback(async (clientData: Omit<ClientData, 'id' | 'role' | 'stats'>): Promise<ClientData | null> => {
    try {
      setError(null);

      if (!supabase) {
        throw new Error('Database not available');
      }

      const response = await makeAuthenticatedRequest('/api/clients/create', {
        method: 'POST',
        body: JSON.stringify(clientData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      await fetchClients(); // Refresh the list
      return data.client;
    } catch (err) {
      const handledError = handleApiError(err, 'create client');
      setError(handledError.message);
      return null;
    }
  }, [fetchClients, supabase]);

  const updateClient = useCallback(async (id: string, updates: Partial<ClientData>): Promise<ClientData | null> => {
    try {
      setError(null);

      if (!supabase) {
        throw new Error('Database not available');
      }

      const response = await makeAuthenticatedRequest(`/api/clients/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      await fetchClients(); // Refresh the list
      return data.client;
    } catch (err) {
      const handledError = handleApiError(err, 'update client');
      setError(handledError.message);
      return null;
    }
  }, [fetchClients, supabase]);

  const deleteClient = useCallback(async (id: string): Promise<boolean> => {
    try {
      setError(null);

      if (!supabase) {
        throw new Error('Database not available');
      }

      const response = await makeAuthenticatedRequest(`/api/clients/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      await fetchClients(); // Refresh the list
      return true;
    } catch (err) {
      const handledError = handleApiError(err, 'delete client');
      setError(handledError.message);
      return false;
    }
  }, [fetchClients, supabase]);

  const refreshClients = useCallback(async () => {
    await fetchClients();
  }, [fetchClients]);

  // Initial load
  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // Listen for authentication changes
  useEffect(() => {
    if (!supabase) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          await fetchClients();
        } else if (event === 'SIGNED_OUT') {
          setClients([]);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [fetchClients, supabase]);

  return {
    clients,
    isLoading,
    error,
    refreshClients,
    createClient,
    updateClient,
    deleteClient,
  };
} 