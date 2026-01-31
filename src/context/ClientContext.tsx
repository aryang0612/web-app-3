'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Client interface
export interface Client {
  id: string;
  name: string;
}

// Mock clients data
const mockClients: Client[] = [
  { id: 'client-1', name: 'Brosler Consulting' },
  { id: 'client-2', name: 'Sangeetic Technologies' },
  { id: 'client-3', name: 'Aldenaire Consulting Group' },
  { id: 'client-4', name: 'Sparx Motors & Auto Parts' },
  { id: 'client-5', name: 'Westport Estates Development' },
  { id: 'client-6', name: 'Haircuts by Fred Salon' },
  { id: 'client-7', name: 'TechCorp Solutions Inc.' },
  { id: 'client-8', name: 'Green Earth Consulting' },
  { id: 'client-9', name: 'Urban Design Studio' },
  { id: 'client-10', name: 'Coastal Retail Group' },
  { id: 'client-11', name: 'Meridian Financial Services' },
  { id: 'client-12', name: 'Blue Horizon Construction' },
  { id: 'client-13', name: 'Silver Lining Healthcare' },
  { id: 'client-14', name: 'Golden Gate Restaurants' },
  { id: 'client-15', name: 'Emerald City Real Estate' },
  { id: 'client-16', name: 'Crimson Peak Manufacturing' },
  { id: 'client-17', name: 'Azure Sky Marketing' },
  { id: 'client-18', name: 'Verdant Valley Farms' },
  { id: 'client-19', name: 'Cobalt Digital Agency' },
  { id: 'client-20', name: 'Amber Wave Logistics' },
  { id: 'client-21', name: 'Sapphire Security Systems' },
  { id: 'client-22', name: 'Ruby Red Productions' },
  { id: 'client-23', name: 'Diamond Edge Engineering' },
  { id: 'client-24', name: 'Platinum Partners LLC' },
  { id: 'client-25', name: 'Sterling Silver Investments' }
];

// Client context type
export interface ClientContextType {
  clientId: string | null;
  clientName: string | null;
  setClient: (id: string, name: string) => void;
  clearClient: () => void;
  isClientSelected: boolean;
  availableClients: Client[];
}

// Create the context
const ClientContext = createContext<ClientContextType | undefined>(undefined);

// Provider component
interface ClientProviderProps {
  children: ReactNode;
}

export function ClientProvider({ children }: ClientProviderProps) {
  const [clientId, setClientId] = useState<string | null>('client-1'); // Default to first mock client
  const [clientName, setClientName] = useState<string | null>('Brosler Consulting'); // Default to first mock client name

  // Load client from localStorage on mount, but default to mock client if none saved
  useEffect(() => {
    const savedClientId = localStorage.getItem('xero_client_id');
    const savedClientName = localStorage.getItem('xero_client_name');
    
    if (savedClientId && savedClientName) {
      setClientId(savedClientId);
      setClientName(savedClientName);
    } else {
      // Set default mock client
      setClientId('client-1');
      setClientName('Brosler Consulting');
      localStorage.setItem('xero_client_id', 'client-1');
      localStorage.setItem('xero_client_name', 'Brosler Consulting');
    }
  }, []);

  // Set client and persist to localStorage
  const setClient = (id: string, name: string) => {
    console.log('🔍 ClientContext: setClient called with:', { id, name });
    setClientId(id);
    setClientName(name);
    localStorage.setItem('xero_client_id', id);
    localStorage.setItem('xero_client_name', name);
    console.log('🔍 ClientContext: client state updated, new clientId:', id);
  };

  // Clear client and remove from localStorage
  const clearClient = () => {
    setClientId(null);
    setClientName(null);
    localStorage.removeItem('xero_client_id');
    localStorage.removeItem('xero_client_name');
  };

  const isClientSelected = clientId !== null;

  const value: ClientContextType = {
    clientId,
    clientName,
    setClient,
    clearClient,
    isClientSelected,
    availableClients: mockClients,
  };

  return (
    <ClientContext.Provider value={value}>
      {children}
    </ClientContext.Provider>
  );
}

// Custom hook to use the client context
export function useClient(): ClientContextType {
  const context = useContext(ClientContext);
  if (context === undefined) {
    throw new Error('useClient must be used within a ClientProvider');
  }
  return context;
} 