'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Users, 
  Building2, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  UserCheck,
  UserX,
  Settings,
  Mail,
  Calendar,
  ArrowRight,
  Shield,
  Crown,
  UserPlus,
  Building
} from 'lucide-react';

interface PendingUser {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  business_name: string;
  created_at: string;
  status: 'pending' | 'active' | 'suspended';
  org_id: string | null;
}

interface Organization {
  id: string;
  name: string;
  industry: string | null;
  province: string;
  created_at: string;
  user_count: number;
}

export default function AdminOrganizationAssignment() {
  const { user, session } = useAuth();
  const router = useRouter();
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<PendingUser | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showCreateOrgModal, setShowCreateOrgModal] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [newOrgName, setNewOrgName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'active'>('all');
  const [autoApproving, setAutoApproving] = useState(false);

  // Check if user is admin
  useEffect(() => {
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (user && !adminEmails.includes(user.email || '')) {
      router.push('/dashboard');
      return;
    }
    
    if (!user) {
      router.push('/login');
      return;
    }

    loadAdminData();
  }, [user, router]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null); // Clear any previous errors
      await Promise.all([
        loadPendingUsers(),
        loadOrganizations(),
      ]);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setError('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingUsers = async () => {
    try {
      console.log('🔍 Loading pending users...');
      
      // Get the current session token from AuthContext
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        return;
      }
      
      const response = await fetch('/api/admin/pending-users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      console.log('📡 Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📊 Response data:', data);
        
        if (data.users && Array.isArray(data.users)) {
          setPendingUsers(data.users);
          console.log('✅ Loaded users:', data.users.length);
        } else {
          console.error('❌ Invalid response format:', data);
          setError('Invalid response format from server');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to load pending users:', errorData);
        setError(errorData.error || `HTTP ${response.status}: Failed to load users`);
      }
    } catch (err) {
      console.error('❌ Error loading pending users:', err);
      setError('Network error: Failed to load users');
    }
  };

  const loadOrganizations = async () => {
    try {
      // Get the current session token from AuthContext
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        return;
      }
      
      const response = await fetch('/api/admin/organizations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrganizations(data.organizations || []);
      } else {
        const errorData = await response.json();
        console.error('Failed to load organizations:', errorData);
        setError(errorData.error || 'Failed to load organizations');
      }
    } catch (err) {
      console.error('Error loading organizations:', err);
      setError('Failed to load organizations');
    }
  };

  const approveUser = async (userId: string, orgId: string) => {
    try {
      // Get the current session token from AuthContext
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        return;
      }
      
      const response = await fetch('/api/admin/approve-user', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          orgId,
        }),
      });

      if (response.ok) {
        console.log('User approved successfully');
        // Reload data
        await loadAdminData();
        setShowAssignmentModal(false);
        setSelectedUser(null);
        setSelectedOrgId('');
      } else {
        console.error('Failed to approve user');
      }
    } catch (err) {
      console.error('Error approving user:', err);
    }
  };

  const createOrganization = async (name: string) => {
    try {
      // Get the current session token from AuthContext
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        return null;
      }
      
      const response = await fetch('/api/admin/organizations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          industry: 'Technology',
          province: 'ON',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Organization created:', data);
        await loadOrganizations();
        return data.organization.id;
      } else {
        const errorData = await response.json();
        console.error('Failed to create organization:', errorData);
        return null;
      }
    } catch (err) {
      console.error('Error creating organization:', err);
      return null;
    }
  };

  const handleAssignUser = async () => {
    if (!selectedUser || !selectedOrgId) return;

    try {
      // If creating new organization
      let orgId = selectedOrgId;
      if (selectedOrgId === 'new' && newOrgName.trim()) {
        const newOrgId = await createOrganization(newOrgName.trim());
        if (!newOrgId) {
          console.error('Failed to create organization');
          return;
        }
        orgId = newOrgId;
      }

      await approveUser(selectedUser.user_id, orgId);
    } catch (err) {
      console.error('Error assigning user:', err);
    }
  };

  const autoApproveAll = async () => {
    try {
      setAutoApproving(true);
      console.log('🚀 Starting auto-approval of all existing users...');
      
      // Get the current session token from AuthContext
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        setAutoApproving(false);
        return;
      }
      
      const response = await fetch('/api/admin/auto-approve', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Auto-approval successful:', data);
        
        // Show success message
        alert(`✅ Successfully auto-approved all existing users!\n\n📊 Stats:\n• Total Users: ${data.stats.totalUsers}\n• Active Users: ${data.stats.activeUsers}\n• Default Organization: ${data.stats.defaultOrganization}`);
        
        // Reload data
        await loadAdminData();
      } else {
        const errorData = await response.json();
        console.error('❌ Auto-approval failed:', errorData);
        setError(`Failed to auto-approve users: ${errorData.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('❌ Error auto-approving users:', err);
      setError('Failed to auto-approve users');
    } finally {
      setAutoApproving(false);
    }
  };

  const filteredUsers = pendingUsers.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.full_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || user.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Crown className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                Organization Assignment
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Assign users to organizations and approve their access
              </p>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | 'pending' | 'active')}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Users</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
          </select>
          
          {/* Auto-approve all button */}
          <button
            onClick={autoApproveAll}
            disabled={autoApproving}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
          >
            {autoApproving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Auto-Approving All Users...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                🚀 Auto-Approve All Existing Users
              </>
            )}
          </button>
        </div>

        {/* Organizations Section */}
        <div className="mb-8 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Organizations ({organizations.length})
              </h2>
              <button
                onClick={() => {
                  setNewOrgName('');
                  setShowCreateOrgModal(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Create Organization
              </button>
            </div>
            
            {organizations.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">No organizations found</p>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                  Create your first organization to get started
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {organizations.map((org) => (
                  <motion.div
                    key={org.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-900 dark:text-white">
                          {org.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {org.industry || 'Technology'} • {org.province}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        {org.user_count} {org.user_count === 1 ? 'member' : 'members'}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">
                        {new Date(org.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          </div>
        )}

        {/* Users List */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Users ({filteredUsers.length})
              </h2>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  Pending: {filteredUsers.filter(u => u.status === 'pending').length}
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  Active: {filteredUsers.filter(u => u.status === 'active').length}
                </span>
              </div>
            </div>
            
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">No users found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredUsers.map((user) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                        <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-900 dark:text-white">
                          {user.full_name}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {user.email}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          Joined {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.status === 'pending' 
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      }`}>
                        {user.status}
                      </span>
                      
                      {user.status === 'pending' && (
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowAssignmentModal(true);
                          }}
                          className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                        >
                          Assign
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Assignment Modal */}
        {showAssignmentModal && selectedUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4"
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Assign User to Organization
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    User
                  </label>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedUser.full_name}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Organization
                  </label>
                  <select
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select organization...</option>
                    <option value="new">Create new organization</option>
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name} ({org.user_count} users)
                      </option>
                    ))}
                  </select>
                </div>

                {selectedOrgId === 'new' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      New Organization Name
                    </label>
                    <input
                      type="text"
                      value={newOrgName}
                      onChange={(e) => setNewOrgName(e.target.value)}
                      placeholder="Enter organization name..."
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowAssignmentModal(false);
                      setSelectedUser(null);
                      setSelectedOrgId('');
                      setNewOrgName('');
                    }}
                    className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAssignUser}
                    disabled={!selectedOrgId || (selectedOrgId === 'new' && !newOrgName.trim())}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Assign & Approve
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Create Organization Modal */}
        {showCreateOrgModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4"
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Create New Organization
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={newOrgName}
                    onChange={(e) => setNewOrgName(e.target.value)}
                    placeholder="Enter organization name..."
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowCreateOrgModal(false);
                      setNewOrgName('');
                    }}
                    className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      if (newOrgName.trim()) {
                        const newOrgId = await createOrganization(newOrgName.trim());
                        if (newOrgId) {
                          setShowCreateOrgModal(false);
                          setNewOrgName('');
                          await loadOrganizations();
                        }
                      }
                    }}
                    disabled={!newOrgName.trim()}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Create Organization
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
} 