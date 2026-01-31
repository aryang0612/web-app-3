'use client';

import React, { useState, useEffect } from 'react';
import { Client } from '../lib/types';
import { ClientService } from '../lib/clientService';

interface ClientSelectorModalProps {
  isOpen: boolean;
  onSelect: (clientId: string) => void;
  onClose: () => void;
}

export default function ClientSelectorModal({ isOpen, onSelect, onClose }: ClientSelectorModalProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setClients(ClientService.getInstance().getAllClients());
    }
  }, [isOpen]);

  const handleCreate = () => {
    if (!newName.trim() || !newEmail.trim()) return;
    setCreating(true);
    const client = ClientService.getInstance().createClient(newName.trim(), newEmail.trim());
    setClients(prev => [...prev, client]);
    setNewName('');
    setNewEmail('');
    setCreating(false);
    onSelect(client.id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 font-inter">Select or Create Client</h3>
        <div className="mb-6">
          <div className="mb-2 text-[14px] font-medium text-slate-700 dark:text-slate-300 font-inter">Existing Clients</div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {clients.length === 0 && <div className="text-slate-400 text-[14px] font-inter">No clients found.</div>}
            {clients.map(client => (
              <button
                key={client.id}
                onClick={() => onSelect(client.id)}
                className="w-full text-left px-4 py-2.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border border-slate-200 dark:border-gray-700 mb-1"
              >
                <div className="font-medium text-slate-900 dark:text-white text-[15px] font-inter">{client.name}</div>
                <div className="text-[13px] text-slate-500 dark:text-slate-400 font-inter">{client.email}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="mb-6">
          <div className="mb-2 text-[14px] font-medium text-slate-700 dark:text-slate-300 font-inter">Create New Client</div>
          <input
            type="text"
            placeholder="Client Name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            className="w-full mb-2 px-4 py-2.5 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-[15px] font-inter"
          />
          <input
            type="email"
            placeholder="Client Email"
            value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
            className="w-full mb-2 px-4 py-2.5 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-[15px] font-inter"
          />
          <button
            onClick={handleCreate}
            disabled={!newName.trim() || !newEmail.trim() || creating}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed text-[15px] font-inter"
          >
            {creating ? 'Creating...' : 'Create & Select'}
          </button>
        </div>
        <button onClick={onClose} className="w-full mt-2 px-4 py-2.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-[15px] font-inter">Cancel</button>
      </div>
    </div>
  );
} 