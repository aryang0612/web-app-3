'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Plus, Building2, Users, Calendar, DollarSign } from 'lucide-react';
import { useClient } from '../context/ClientContext';
import { ClientService } from '../lib/clientService';
import { Client } from '../lib/types';
import ClientSelectorModal from './ClientSelectorModal';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import { mockClients, MockClient } from '../data/mockClients';

export default function ClientDropdown() {
  const { clientId, clientName, setClient, clearClient, isClientSelected } = useClient();
  const { session } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [clients, setClients] = useState<MockClient[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load mock clients
  useEffect(() => {
    const loadClients = async () => {
      try {
        setLoading(true);
        // Use mock clients instead of API call
        setClients(mockClients);
        
        // Set default client if none selected
        if (!isClientSelected && mockClients.length > 0) {
          setClient(mockClients[0].id, mockClients[0].name);
        }
      } catch (error) {
        console.error('Error loading clients:', error);
        setClients([]);
      } finally {
        setLoading(false);
      }
    };

      loadClients();
  }, [isClientSelected, setClient]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node) &&
          dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown when pressing Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleClientSelect = (clientId: string, clientName: string) => {
    setClient(clientId, clientName);
    setIsOpen(false);
  };

  const handleToggle = () => {
    console.log('🔍 ClientDropdown toggle clicked, current state:', isOpen);
    setIsOpen(!isOpen);
    console.log('🔍 ClientDropdown new state:', !isOpen);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggle();
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleModalSelect = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setClient(client.id, client.name);
    }
    setShowModal(false);
  };

  // Get current client details
  const currentClient = clients.find(c => c.id === clientId);
  const displayClients = clients.slice(0, 8); // Show first 8 clients in dropdown

  return (
    <>
      <div className="relative">
        <button
          ref={buttonRef}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 shadow-sm border border-slate-200 dark:border-slate-700"
          aria-label="Select client"
          title={clientName || "Select Client"}
        >
          <Building2 className="w-5 h-5" />
        </button>

        {/* Enhanced Dropdown Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, scale: 0.95, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-[9999] backdrop-blur-sm"
            >
              {/* Header */}
              <div className="px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    Select Client
                  </span>
                </div>
              </div>

              {/* Client List */}
              <div className="py-1 max-h-64 overflow-y-auto">
                {loading ? (
                  <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                    Loading clients...
                  </div>
                ) : displayClients.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                    No clients found
                  </div>
                ) : (
                  displayClients.map((client, index) => (
                    <motion.button
                      key={client.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.2 }}
                      onClick={() => handleClientSelect(client.id, client.name)}
                      className={`
                        w-full flex items-center justify-between px-4 py-3 text-sm transition-all duration-200 group
                        ${clientId === client.id
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                          : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700'
                        }
                      `}
                      role="option"
                      aria-selected={clientId === client.id}
                    >
                      <div className="flex-1 text-left">
                        <div className="font-medium text-gray-900 dark:text-white truncate">
                          {client.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {client.industry} • {client.transactionCount} transactions
                        </div>
                      </div>
                      {clientId === client.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))
                )}
                
                {/* Actions */}
                <div className="border-t border-gray-200 dark:border-gray-700 mt-1 pt-1">
                  <motion.button
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.2 }}
                      onClick={() => {
                        setIsOpen(false);
                        router.push('/dashboard?tab=clients');
                      }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>View All Clients</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Client Selector Modal */}
      <ClientSelectorModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSelect={handleModalSelect}
      />
    </>
  );
} 