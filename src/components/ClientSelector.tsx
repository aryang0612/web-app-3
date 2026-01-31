'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Plus } from 'lucide-react';
import { useClient } from '../context/ClientContext';
import ClientSelectorModal from './ClientSelectorModal';

export default function ClientSelector() {
  const { clientId, clientName, setClient, clearClient, isClientSelected, availableClients } = useClient();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const [showModal, setShowModal] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Calculate dropdown position when opening
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  }, [isOpen]);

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
    setIsOpen(!isOpen);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggle();
    }
  };

  const handleCreateNewClient = () => {
    setIsOpen(false);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleModalSelect = (clientId: string) => {
    const client = availableClients.find(c => c.id === clientId);
    if (client) {
      setClient(clientId, client.name);
    }
    setShowModal(false);
  };

  return (
    <>
      {/* Client Selector Button */}
      <button
        ref={buttonRef}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={`
          flex items-center gap-3 px-5 py-3 rounded-2xl text-[15px] font-semibold transition-all duration-300 font-inter shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]
          ${isClientSelected
            ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700 shadow-purple-500/25'
            : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60'
          }
        `}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={isClientSelected ? `Current client: ${clientName}` : 'Select a client'}
      >
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-white font-bold text-sm">
            {isClientSelected ? clientName?.charAt(0) : 'C'}
          </span>
        </div>
        <span className="truncate text-ellipsis whitespace-nowrap" title={isClientSelected ? `Client: ${clientName}` : 'Select Client'}>
          {isClientSelected ? clientName : 'Select Client'}
        </span>
        <ChevronDown 
          className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {/* Dropdown Menu - Portal */}
      {isOpen && typeof window !== 'undefined' && createPortal(
        <div 
          ref={dropdownRef}
          className="fixed z-[99999] bg-white/95 dark:bg-black/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60"
          style={{
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            width: Math.max(dropdownPosition.width, 280), // Increased minimum width
            minWidth: '280px',
            maxHeight: '400px',
            overflowY: 'auto'
          }}
        >
          <div className="p-2">
            <div className="px-4 py-3 border-b border-slate-200/60 dark:border-slate-700/60">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Select Client</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Choose from your client list</p>
            </div>
            
            {availableClients.length === 0 && (
              <div className="px-4 py-6 text-center">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-slate-400 text-lg">👥</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">No clients found</p>
              </div>
            )}
            
            <div className="py-2">
              {availableClients.map((client) => (
              <button
                key={client.id}
                onClick={() => handleClientSelect(client.id, client.name)}
                className={`
                    w-full flex items-center gap-3 px-4 py-3 text-[15px] transition-all duration-200 font-medium rounded-xl
                  ${clientId === client.id
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }
                `}
                role="option"
                aria-selected={clientId === client.id}
              >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-sm ${
                    clientId === client.id 
                      ? 'bg-white/20' 
                      : 'bg-gradient-to-br from-blue-500 to-purple-600'
                  }`}>
                    <span className={`font-bold text-sm ${
                      clientId === client.id ? 'text-white' : 'text-white'
                    }`}>
                      {client.name.charAt(0)}
                    </span>
                  </div>
                  <span className="truncate flex-1 text-left">{client.name}</span>
                {clientId === client.id && (
                    <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                )}
              </button>
            ))}
            </div>
            
            {/* Create New Client Option */}
            <div className="border-t border-slate-200/60 dark:border-slate-700/60 pt-2 mt-2">
              <button
                onClick={handleCreateNewClient}
                className="w-full flex items-center gap-3 px-4 py-3 text-[15px] text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-all duration-200 font-medium rounded-xl"
              >
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span>Create New Client</span>
              </button>
              
              {/* Clear Client Option */}
              {isClientSelected && (
                <button
                  onClick={() => {
                    clearClient();
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[15px] text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-all duration-200 font-medium rounded-xl mt-1"
                >
                  <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                    <span className="text-red-600 dark:text-red-400 text-sm">✕</span>
                  </div>
                  <span>Clear Client</span>
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Client Selector Modal */}
      <ClientSelectorModal
        isOpen={showModal}
        onSelect={handleModalSelect}
        onClose={handleModalClose}
      />
    </>
  );
} 