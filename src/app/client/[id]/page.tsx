'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Client, LedgerFile, Transaction } from '../../../lib/types';
import { ClientService } from '../../../lib/clientService';
import { AppIcons } from '../../../lib/iconSystem';

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  const [client, setClient] = useState<Client | null>(null);
  const [expandedLedger, setExpandedLedger] = useState<string | null>(null);

  useEffect(() => {
    const service = ClientService.getInstance();
    const found = service.getClientById(clientId);
    setClient(found);
  }, [clientId]);

  if (!client) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-black dark:to-neutral-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Client Not Found</h2>
          <button onClick={() => router.push('/dashboard')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const stats = {
    totalFiles: client.ledgers.length,
    totalTransactions: client.ledgers.reduce((sum, l) => sum + l.transactions.length, 0),
    totalSpend: client.ledgers.reduce((sum, l) => sum + l.transactions.reduce((s, t) => s + (t.amount < 0 ? Math.abs(t.amount) : 0), 0), 0),
    aiCoded: client.ledgers.reduce((sum, l) => sum + l.transactions.filter(t => t.accountCode && t.accountCode !== '').length, 0),
    lastExport: client.ledgers.length > 0 ? new Date(Math.max(...client.ledgers.map(l => new Date(l.uploadedAt).getTime()))).toLocaleDateString() : 'N/A',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-black dark:to-neutral-900">
      <div className="container mx-auto px-4 py-8">
        <button onClick={() => router.push('/dashboard')} className="mb-6 flex items-center text-blue-600 hover:underline">
          <AppIcons.navigation.back className="w-5 h-5 mr-1" /> Back to Dashboard
        </button>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{client.name}</h1>
          <p className="text-slate-600 dark:text-slate-300">{client.email}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-gray-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Files</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalFiles}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-gray-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Transactions</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalTransactions}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-gray-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Spend</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">${stats.totalSpend.toLocaleString()}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-gray-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">AI Coded</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.aiCoded}</p>
          </div>
        </div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Ledgers</h2>
        <div className="space-y-4">
          {client.ledgers.map((ledger) => (
            <div key={ledger.id} className="bg-white dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 shadow-sm">
              <button
                className="w-full flex justify-between items-center px-6 py-4 text-left focus:outline-none"
                onClick={() => setExpandedLedger(expandedLedger === ledger.id ? null : ledger.id)}
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{ledger.account.name} ({ledger.account.type})</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{ledger.fileName} • Uploaded {new Date(ledger.uploadedAt).toLocaleDateString()}</div>
                </div>
                <AppIcons.navigation.expand className={`w-5 h-5 transition-transform ${expandedLedger === ledger.id ? 'rotate-180' : ''}`} />
              </button>
              {expandedLedger === ledger.id && (
                <div className="px-6 pb-6">
                  <div className="mb-2 text-sm text-slate-600 dark:text-slate-300">Account Last 4: <span className="font-mono">{ledger.account.last4}</span></div>
                  <div className="mb-4 text-sm text-slate-600 dark:text-slate-300">Transactions: {ledger.transactions.length}</div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-gray-700">
                          <th className="px-2 py-1 text-left">Date</th>
                          <th className="px-2 py-1 text-left">Description</th>
                          <th className="px-2 py-1 text-right">Amount</th>
                          <th className="px-2 py-1 text-left">Category</th>
                          <th className="px-2 py-1 text-center">AI Score</th>
                          <th className="px-2 py-1 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledger.transactions.map((tx) => (
                          <tr key={tx.id} className="border-b border-slate-100 dark:border-gray-700">
                            <td className="px-2 py-1 whitespace-nowrap">{tx.date}</td>
                            <td className="px-2 py-1 whitespace-nowrap">{tx.description}</td>
                            <td className="px-2 py-1 whitespace-nowrap text-right">${tx.amount.toLocaleString()}</td>
                            <td className="px-2 py-1 whitespace-nowrap">{tx.category}</td>
                            <td className="px-2 py-1 whitespace-nowrap text-center">{tx.confidence ?? '-'}</td>
                            <td className="px-2 py-1 whitespace-nowrap text-center">
                              {tx.isApproved ? (
                                <span className="inline-block px-2 py-0.5 rounded bg-green-100 text-green-800 text-xs">Approved</span>
                              ) : (
                                <span className="inline-block px-2 py-0.5 rounded bg-yellow-100 text-yellow-800 text-xs">Pending</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 