'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
  Crown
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

interface AdminStats {
  totalUsers: number;
  pendingUsers: number;
  activeUsers: number;
  totalOrganizations: number;
  recentApprovals: number;
}

export default function AdminPanel() {
  const { user, session } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    pendingUsers: 0,
    activeUsers: 0,
    totalOrganizations: 0,
    recentApprovals: 0,
  });
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<PendingUser | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [newOrgName, setNewOrgName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'active'>('all');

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
      await Promise.all([
        loadStats(),
        loadPendingUsers(),
        loadOrganizations(),
      ]);
    } catch (err) {
      setError('Failed to load admin data');
      console.error('Admin data loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        return;
      }
      
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadPendingUsers = async () => {
    try {
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        return;
      }
      
      const response = await fetch('/api/admin/pending-users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setPendingUsers(data.users || []);
      }
    } catch (error) {
      console.error('Failed to load pending users:', error);
    }
  };

  const loadOrganizations = async () => {
    try {
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        return;
      }
      
      const response = await fetch('/api/admin/organizations', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setOrganizations(data.organizations || []);
      }
    } catch (error) {
      console.error('Failed to load organizations:', error);
    }
  };

  const approveUser = async (userId: string, orgId: string) => {
    try {
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        return;
      }
      
      const response = await fetch('/api/admin/approve-user', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, orgId }),
      });

      if (response.ok) {
        await loadAdminData(); // Refresh data
        setShowApprovalModal(false);
        setSelectedUser(null);
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to approve user');
      }
    } catch (error) {
      setError('Failed to approve user');
      console.error('Approval error:', error);
    }
  };

  const createOrganization = async (name: string) => {
    try {
      const token = session?.access_token;
      
      if (!token) {
        console.error('❌ No authentication token available');
        setError('Authentication required. Please log in again.');
        return null;
      }
      
      const response = await fetch('/api/admin/organizations', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });

      if (response.ok) {
        const newOrg = await response.json();
        setOrganizations(prev => [...prev, newOrg.organization]);
        setNewOrgName('');
        return newOrg.organization.id;
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to create organization');
        return null;
      }
    } catch (error) {
      setError('Failed to create organization');
      console.error('Organization creation error:', error);
      return null;
    }
  };

  const handleApproveUser = async () => {
    if (!selectedUser) return;

    let orgId = selectedOrgId;
    
    // If creating new organization
    if (selectedOrgId === 'new' && newOrgName.trim()) {
      const newOrgId = await createOrganization(newOrgName.trim());
      if (!newOrgId) return;
      orgId = newOrgId;
    }

    await approveUser(selectedUser.user_id, orgId);
  };

  const handleReassignUser = async () => {
    if (!selectedUser) return;

    let orgId = selectedOrgId;
    
    // If creating new organization
    if (selectedOrgId === 'new' && newOrgName.trim()) {
      const newOrgId = await createOrganization(newOrgName.trim());
      if (!newOrgId) return;
      orgId = newOrgId;
    }

    try {
      const token = session?.access_token;
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      const response = await fetch('/api/admin/reassign-user', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: selectedUser.user_id,
          orgId: orgId
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`✅ User reassigned successfully!\n\n${selectedUser.full_name} is now part of the selected organization.`);
        setShowReassignModal(false);
        setSelectedUser(null);
        setSelectedOrgId('');
        setNewOrgName('');
        await loadAdminData(); // Reload data
      } else {
        const errorData = await response.json();
        setError(`Failed to reassign user: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      setError('Failed to reassign user');
      console.error('Reassign error:', error);
    }
  };

  const handleAutoApproveAll = async () => {
    try {
      const token = session?.access_token;
      
      if (!token) {
        setError('Authentication required');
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
        alert(`✅ Successfully auto-approved all users!\n\n📊 Stats:\n• Total Users: ${data.stats.totalUsers}\n• Active Users: ${data.stats.activeUsers}\n• Default Organization: ${data.stats.defaultOrganization}`);
        await loadAdminData(); // Reload data
      } else {
        const errorData = await response.json();
        setError(`Failed to auto-approve users: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      setError('Failed to auto-approve users');
      console.error('Auto-approve error:', error);
    }
  };

  const handleCreateDefaultOrg = async () => {
    try {
      const newOrgId = await createOrganization('Default Organization');
      if (newOrgId) {
        alert('✅ Default organization created successfully!');
        await loadOrganizations();
      }
    } catch (error) {
      setError('Failed to create default organization');
      console.error('Create default org error:', error);
    }
  };

  const filteredUsers = pendingUsers.filter(user => {
    const matchesSearch = user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.business_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || user.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Error</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
          <button
            onClick={loadAdminData}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        {/* Header */}
      <div className="bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Crown className="w-8 h-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Admin Dashboard
                </h1>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <Shield className="w-4 h-4" />
                <span>Restricted Access</span>
              </div>
        </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-slate-600 dark:text-slate-400">Logged in as</p>
                                        <p className="font-medium text-slate-900 dark:text-white">tina@rpfaccounting.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-slate-200 dark:border-slate-700 mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Quick Actions</h3>
              <p className="text-slate-600 dark:text-slate-400">Common admin tasks</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => window.open('mailto:support@ledgrly.ai', '_blank')}
                className="inline-flex items-center px-3 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm"
              >
                <Mail className="w-4 h-4 mr-2" />
                Contact Support
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="inline-flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Dashboard
              </button>
                    </div>
                  </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Total Users</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalUsers}</p>
                  </div>
                </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Pending Approval</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.pendingUsers}</p>
                    </div>
                  </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Active Users</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.activeUsers}</p>
                  </div>
                </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Building2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Organizations</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalOrganizations}</p>
                    </div>
                  </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <UserCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Recent Approvals</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.recentApprovals}</p>
                  </div>
                </div>
          </motion.div>
        </div>

        {/* Bulk Actions Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden mb-6"
        >
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Bulk Actions</h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Manage multiple users at once
                </p>
              </div>
                          <div className="flex items-center gap-3">
              <button
                onClick={handleAutoApproveAll}
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Auto-Approve All Users
              </button>
              <button
                onClick={handleCreateDefaultOrg}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Building2 className="w-4 h-4 mr-2" />
                Create Default Org
              </button>
              <button
                onClick={() => router.push('/admin/organization-assignment')}
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                <Settings className="w-4 h-4 mr-2" />
                Organization Assignment
              </button>
                    </div>
                  </div>
                  </div>
        </motion.div>

        {/* Pending Users Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">User Management</h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} • {pendingUsers.filter(u => u.status === 'pending').length} pending • {pendingUsers.filter(u => u.status === 'active').length} active
                </p>
              </div>
              <div className="flex items-center gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
            </div>

                {/* Filter */}
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as 'all' | 'pending' | 'active')}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                </select>
              </div>
            </div>
          </div>

              <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    User
                      </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Business
                      </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Status
                      </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Joined
                      </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {filteredUsers.map((user) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                          <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-white">
                          {user.full_name}
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          {user.email}
                        </div>
                          </div>
                        </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-900 dark:text-white">
                        {user.business_name}
                      </div>
                        </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.status === 'pending' 
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                          : user.status === 'active'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {user.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {user.status === 'active' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {user.status === 'suspended' && <AlertCircle className="w-3 h-3 mr-1" />}
                        {user.status}
                          </span>
                        </td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                      {new Date(user.created_at).toLocaleDateString()}
                        </td>
                    <td className="px-6 py-4 text-right">
                      {user.status === 'pending' ? (
                            <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowApprovalModal(true);
                          }}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
                        >
                          <UserCheck className="w-3 h-3 mr-1" />
                          Approve
                            </button>
                      ) : user.status === 'active' ? (
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-md text-green-800 bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Approved
                          </span>
                              <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowReassignModal(true);
                            }}
                            className="inline-flex items-center px-2 py-1 border border-slate-300 dark:border-slate-600 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
                          >
                            Reassign
                              </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-md text-red-800 bg-red-100 dark:bg-red-900/30 dark:text-red-400">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Suspended
                        </span>
                      )}
                        </td>
                  </motion.tr>
                    ))}
                  </tbody>
                </table>

            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                  No users found
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'All users have been approved!'
                  }
                </p>
              </div>
            )}
          </div>
        </motion.div>
                </div>

      {/* Approval Modal */}
      <AnimatePresence>
        {showApprovalModal && selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-black rounded-xl shadow-xl max-w-md w-full p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <UserCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Approve User
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Assign {selectedUser.full_name} to an organization
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Organization
                  </label>
                  <select
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select organization...</option>
                    <option value="new">+ Create new organization</option>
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
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
          </div>
        )}

                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-2">User Details</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Name:</span>
                      <span className="text-slate-900 dark:text-white">{selectedUser.full_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Email:</span>
                      <span className="text-slate-900 dark:text-white">{selectedUser.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Business:</span>
                      <span className="text-slate-900 dark:text-white">{selectedUser.business_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Joined:</span>
                      <span className="text-slate-900 dark:text-white">
                        {new Date(selectedUser.created_at).toLocaleDateString()}
                      </span>
                    </div>
              </div>
              </div>
            </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowApprovalModal(false);
                    setSelectedUser(null);
                    setSelectedOrgId('');
                    setNewOrgName('');
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApproveUser}
                  disabled={!selectedOrgId || (selectedOrgId === 'new' && !newOrgName.trim())}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <UserCheck className="w-4 h-4 mr-2" />
                  Approve & Assign
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Reassign Modal */}
        {showReassignModal && selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-black rounded-xl shadow-xl max-w-md w-full p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Reassign User
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Move {selectedUser.full_name} to a different organization
                  </p>
              </div>
            </div>

              <div className="space-y-4">
                    <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    New Organization
                  </label>
                  <select
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select organization...</option>
                    <option value="new">+ Create new organization</option>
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
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                )}

                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-2">User Details</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Name:</span>
                      <span className="text-slate-900 dark:text-white">{selectedUser.full_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Email:</span>
                      <span className="text-slate-900 dark:text-white">{selectedUser.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Status:</span>
                      <span className="text-slate-900 dark:text-white capitalize">{selectedUser.status}</span>
                </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowReassignModal(false);
                    setSelectedUser(null);
                    setSelectedOrgId('');
                    setNewOrgName('');
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReassignUser}
                  disabled={!selectedOrgId || (selectedOrgId === 'new' && !newOrgName.trim())}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Reassign User
                </button>
            </div>
            </motion.div>
          </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
} 