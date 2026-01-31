'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { 
  Plus, 
  Grid3X3,
  List,
  Filter,
  Download,
  Upload,
  Settings,
  BarChart3,
  Users,
  Sparkles,
  Activity,
  Zap,
  TrendingUp,
  Clock,
  AlertCircle,
  Building2,
  Search,
  Filter as FilterIcon
} from 'lucide-react';
import NavigationBar from '../../components/NavigationBar';
import ClientCreationModal from '../../components/ClientCreationModal';

interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  industry?: string;
  business_type?: string;
  province?: string;
  status: 'active' | 'inactive' | 'archived';
  notes?: string;
  created_at: string;
  updated_at: string;
  stats: {
    totalFiles: number;
    totalTransactions: number;
    reconciledTransactions: number;
    totalAmount: number;
    lastActivity: string;
    reconciliationRate: number;
  };
  accounts: Array<{
    id: string;
    name: string;
    type: string;
    bank_name?: string;
    is_active: boolean;
  }>;
}

export default function ClientsPage() {
  const router = useRouter();
  const { user, session } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showClientModal, setShowClientModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showDetailDrawer, setShowDetailDrawer] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'archived'>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
    loadClients();
    }
  }, [user]);

  const loadClients = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = session?.access_token;
      if (!token) {
        setError('Authentication required');
        return;
      }

      const response = await fetch('/api/clients/list', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setClients(data.clients || []);
        setFilteredClients(data.clients || []);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to load clients');
    }
    } catch (error) {
      console.error('Failed to load clients:', error);
      setError('Failed to load clients');
    } finally {
    setIsLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchTerm(query);
    filterClients(query, filterStatus);
  };

  const handleFilterChange = (status: 'all' | 'active' | 'inactive' | 'archived') => {
    setFilterStatus(status);
    filterClients(searchTerm, status);
  };

  const filterClients = (search: string, status: 'all' | 'active' | 'inactive' | 'archived') => {
    let filtered = clients;

    // Filter by status
    if (status !== 'all') {
      filtered = filtered.filter(client => client.status === status);
    }

    // Filter by search term
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(client => 
        client.name.toLowerCase().includes(searchLower) ||
        client.email?.toLowerCase().includes(searchLower) ||
        client.industry?.toLowerCase().includes(searchLower) ||
        client.business_type?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredClients(filtered);
  };

  const handleCreateClient = () => {
    setShowClientModal(true);
  };

  const handleCreateClientSubmit = async (clientData: any) => {
    console.log('🔍 ClientsPage: handleCreateClientSubmit called');
    console.log('🔍 ClientsPage: Client data received:', clientData);
    
    try {
      const token = session?.access_token;
      if (!token) {
        console.error('❌ ClientsPage: No authentication token');
        throw new Error('Authentication required');
      }

      console.log('🔍 ClientsPage: Making API request to /api/clients/create');
      console.log('🔍 ClientsPage: Request body:', JSON.stringify(clientData, null, 2));
      
      const response = await fetch('/api/clients/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      console.log('🔍 ClientsPage: Response status:', response.status);
      console.log('🔍 ClientsPage: Response headers:', Object.fromEntries(response.headers.entries()));

      if (response.ok) {
        const data = await response.json();
        console.log('✅ ClientsPage: Client created successfully:', data.client);
        console.log('🔍 ClientsPage: Reloading client list...');
        await loadClients(); // Reload the client list
        console.log('✅ ClientsPage: Client list reloaded');
      } else {
        const errorData = await response.json();
        console.error('❌ ClientsPage: API error response:', errorData);
        throw new Error(errorData.error || 'Failed to create client');
      }
    } catch (error) {
      console.error('❌ ClientsPage: Failed to create client:', error);
      console.error('❌ ClientsPage: Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  };

  const handleClientClick = (client: Client) => {
    router.push(`/clients/${client.id}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'inactive':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'archived':
        return 'bg-gray-100 text-gray-800 dark:bg-black/30 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-black/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Activity className="w-3 h-3" />;
      case 'inactive':
        return <Clock className="w-3 h-3" />;
      case 'archived':
        return <AlertCircle className="w-3 h-3" />;
      default:
        return <Activity className="w-3 h-3" />;
    }
  };

  if (isLoading) {
    return (
      <>
        <NavigationBar activeSection="dashboard" />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-black dark:to-neutral-900 flex items-center justify-center">
              <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading clients...</p>
              </div>
            </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <NavigationBar activeSection="dashboard" />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-black dark:to-neutral-900 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Error</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
            <button
              onClick={loadClients}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <NavigationBar activeSection="dashboard" />
      <div 
        className="min-h-screen"
        style={{ backgroundColor: 'var(--theme-bg-primary)' }}
      >
        <div className="container mx-auto px-6 py-8">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Client Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Manage your organization's clients and their financial data
                </p>
              </div>
              
              <motion.button
                onClick={handleCreateClient}
                className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Plus className="w-5 h-5" />
                Add New Client
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Clients</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{clients.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Activity className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Clients</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {clients.filter(c => c.status === 'active').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Files</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {clients.reduce((sum, client) => sum + client.stats.totalFiles, 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {clients.reduce((sum, client) => sum + client.stats.totalTransactions, 0)}
                  </p>
                </div>
                </div>
              </div>
          </motion.div>

          {/* Search and Filter */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200 dark:border-gray-700 mb-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search clients..."
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 w-full"
                  />
                </div>
                
                {/* Filter */}
                <select
                  value={filterStatus}
                  onChange={(e) => handleFilterChange(e.target.value as 'all' | 'active' | 'inactive' | 'archived')}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                    onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'grid'
                      ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    }`}
                  >
                    <Grid3X3 className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'list'
                      ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    }`}
                  >
                    <List className="w-5 h-5" />
                </button>
              </div>
                </div>
              </motion.div>

          {/* Clients Grid/List */}
                  <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`${
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'space-y-4'
            }`}
                  >
                    {filteredClients.map((client, index) => (
                      <motion.div
                        key={client.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                          onClick={() => handleClientClick(client)}
                className={`bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl border border-gray-200 dark:border-gray-700 p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 ${
                  viewMode === 'list' ? 'flex items-center justify-between' : ''
                }`}
              >
                {viewMode === 'grid' ? (
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg">
                          {client.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {client.name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {client.email || 'No email'}
                          </p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(client.status)}`}>
                        {getStatusIcon(client.status)}
                        {client.status}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Industry:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {client.industry || 'General'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Files:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {client.stats.totalFiles}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Transactions:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {client.stats.totalTransactions}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Reconciliation:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {client.stats.reconciliationRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>Last activity</span>
                        <span>{new Date(client.stats.lastActivity).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-semibold">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {client.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {client.email || 'No email'} • {client.industry || 'General'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {client.stats.totalFiles} files
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {client.stats.totalTransactions} transactions
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(client.status)}`}>
                        {getStatusIcon(client.status)}
                        {client.status}
                      </span>
                    </div>
                  </div>
                )}
                      </motion.div>
                    ))}
                  </motion.div>

              {filteredClients.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No clients found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Get started by adding your first client'
                }
              </p>
            </motion.div>
          )}

          {/* Client Creation Modal */}
          <ClientCreationModal
            isOpen={showClientModal}
            onClose={() => setShowClientModal(false)}
            onCreateClient={handleCreateClientSubmit}
          />
        </div>
      </div>
    </>
  );
} 