'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import NavigationBar from '../../../components/NavigationBar';
import AccountTransactionView from '../../../components/AccountTransactionView';
import { 
  ArrowLeft,
  Edit,
  Save,
  X,
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  Building2,
  Briefcase,
  FileText,
  Calendar,
  CreditCard,
  DollarSign,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  Trash2,
  Eye,
  Download,
  Upload,
  BarChart3,
  Receipt,
  FolderOpen,
  Activity,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  FileUp,
  Users,
  Tag,
  Star,
  Filter,
  Search,
  ChevronDown,
  XCircle,
  AlertTriangle,
  Info,
  ExternalLink,
  Copy,
  Share2,
  Archive,
  RefreshCw,
  Zap,
  Target,
  PieChart,
  LineChart,
  Database,
  HardDrive,
  Paperclip,
  MessageSquare,
  Bell,
  Lock,
  Unlock,
  Shield,
  Award,
  Trophy,
  Gift,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Smile,
  Frown,
  Meh,
  Sparkles,
  CheckSquare,
  Hash,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Home,
  ClipboardList,
  FolderPlus,
  PiggyBank,
  Wallet,
  Landmark,
  Coins,
  Banknote
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AddAccountModal from '../../../components/AddAccountModal';
import MockTransactionTable from '../../../components/MockTransactionTable';
import TransactionTable from '@/components/TransactionTable';
import { mockAccounts } from '@/data/mockAccounts';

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

interface TeamMember {
  user_id: string;
  email: string;
  full_name?: string;
  role?: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assigned_to?: string;
  due_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'meeting' | 'call' | 'email' | 'document' | 'reminder';
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface Account {
  id: string;
  name: string;
  type: 'bank' | 'credit_card' | 'savings' | 'investment' | 'loan' | 'other';
  bank_name?: string;
  account_number?: string;
  balance: number;
  currency: string;
  is_active: boolean;
  last_reconciled?: string;
  created_at: string;
  updated_at: string;
  stats?: {
    totalTransactions: number;
    reconciledTransactions: number;
    pendingTransactions: number;
    lastActivity?: string;
  };
}

interface Transaction {
  id: string;
  account_id: string;
  date: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  category?: string;
  reference?: string;
  is_reconciled: boolean;
  reconciled_at?: string;
  reconciled_by?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

type TabType = 'overview' | 'accounts' | 'files' | 'tasks' | 'notes' | 'timeline' | 'reports' | 'settings';

interface BankStatement {
  id: string;
  filename: string;
  uploaded_at: string;
  total_transactions: number;
  reconciled_transactions: number;
  unreconciled_transactions: number;
  total_amount: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  transactions: Transaction[];
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, session } = useAuth();
  
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<Partial<Client>>({});
  
  // New state for functionality
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium' as const, assigned_to: '', due_date: '' });
  const [newNote, setNewNote] = useState({ title: '', content: '', type: 'general' as const });
  
  // Team assignment states
  const [showBookkeeperDropdown, setShowBookkeeperDropdown] = useState(false);
  const [showReviewerDropdown, setShowReviewerDropdown] = useState(false);
  const [assignedBookkeeper, setAssignedBookkeeper] = useState<string>('');
  const [assignedReviewer, setAssignedReviewer] = useState<string>('');

  const [showAccountModal, setShowAccountModal] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Partial<Account>>({
    name: '',
    type: 'bank',
    bank_name: '',
    account_number: '',
    balance: 0,
    currency: 'CAD',
    is_active: true,
    last_reconciled: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  // Transaction view state
  const [showTransactionView, setShowTransactionView] = useState(false);
  const [selectedAccountForTransactions, setSelectedAccountForTransactions] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  const [bankStatements, setBankStatements] = useState<BankStatement[]>([]);
  const [selectedBankStatement, setSelectedBankStatement] = useState<BankStatement | null>(null);
  const [showBankStatementDetails, setShowBankStatementDetails] = useState(false);
  const [activeAccountTab, setActiveAccountTab] = useState('all');
  
  // Mock data for CSV integration
  const [mockAccounts, setMockAccounts] = useState<any[]>([]);
  const [mockTransactions, setMockTransactions] = useState<any[]>([]);

  const clientId = params.id as string;

  useEffect(() => {
    const tab = searchParams.get('tab') as TabType;
    if (tab && ['overview', 'accounts', 'files', 'tasks', 'notes', 'timeline', 'reports', 'settings'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
      loadClientData();
    loadTeamMembers();
    loadTasks();
    loadNotes();
    loadAccounts();
    loadBankStatements(); // Add this line
  }, [clientId]);

  useEffect(() => {
    if (session && clientId && activeTab === 'settings') {
      loadTeamMembers();
    }
  }, [session, clientId, activeTab]);

  useEffect(() => {
    if (session && clientId && activeTab === 'tasks') {
      loadTasks();
    }
  }, [session, clientId, activeTab]);

  useEffect(() => {
    if (session && clientId && activeTab === 'notes') {
      loadNotes();
    }
  }, [session, clientId, activeTab]);

  useEffect(() => {
    if (session && clientId && activeTab === 'accounts') {
      loadAccounts();
      loadMockData();
    }
  }, [session, clientId, activeTab]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.dropdown-container')) {
        setShowBookkeeperDropdown(false);
        setShowReviewerDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const loadClientData = async () => {
    try {
      setLoading(true);
      
      // Show mock data for any client ID
      console.log('🔍 Loading mock client data for ID:', clientId);
      
      // Create realistic mock client data
      const mockClient: Client = {
        id: clientId,
        name: 'Bryan Brosler',
        email: 'info@broslerconsulting.com',
        phone: '+1 (416) 555-0123',
        website: 'https://broslerconsulting.com',
        address: '123 Bay Street, Suite 1000',
        industry: 'Technology',
        business_type: 'Corporation',
        province: 'Ontario',
        status: 'active',
        notes: 'High-value technology consulting client. Specializes in AI and machine learning solutions.',
        created_at: '2024-01-15T10:30:00Z',
        updated_at: '2024-08-02T14:45:00Z',
        stats: {
          totalFiles: 47,
          totalTransactions: 11847,
          reconciledTransactions: 11336,
          totalAmount: 2470000,
          lastActivity: '2024-08-02T14:30:00Z',
          reconciliationRate: 0.957
        },
        accounts: [
          {
            id: 'acc-001',
            name: 'Operating Account',
            type: 'bank',
            bank_name: 'Royal Bank of Canada',
            is_active: true
          },
          {
            id: 'acc-002',
            name: 'Credit Card',
            type: 'credit_card',
            bank_name: 'American Express',
            is_active: true
          },
          {
            id: 'acc-003',
            name: 'Savings Account',
            type: 'savings',
            bank_name: 'TD Canada Trust',
            is_active: true
          }
        ]
      };

      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      console.log('✅ Mock client data loaded successfully:', mockClient);
      setClient(mockClient);
        setError(null);
    } catch (error) {
      console.error('❌ Error loading mock client data:', error);
      setError('Error loading client data');
    } finally {
      setLoading(false);
    }
  };

  const loadTeamMembers = async () => {
    try {
      setLoadingTeam(true);
      
      // Mock team members data
      const mockTeamMembers: TeamMember[] = [
        {
          user_id: 'user-001',
          email: 'sarah.johnson@ledgrly.com',
          full_name: 'Sarah Johnson',
          role: 'Senior Bookkeeper'
        },
        {
          user_id: 'user-002',
          email: 'mike.chen@ledgrly.com',
          full_name: 'Mike Chen',
          role: 'Tax Specialist'
        },
        {
          user_id: 'user-003',
          email: 'emma.davis@ledgrly.com',
          full_name: 'Emma Davis',
          role: 'Financial Analyst'
        }
      ];
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('✅ Mock team members loaded:', mockTeamMembers);
      setTeamMembers(mockTeamMembers);
    } catch (error) {
      console.error('Error loading team members:', error);
    } finally {
      setLoadingTeam(false);
    }
  };

  const loadTasks = async () => {
    try {
      setLoadingTasks(true);
      
      // Mock tasks data
      const mockTasks: Task[] = [
        {
          id: 'task-001',
          title: 'Review Q3 Financial Statements',
          description: 'Complete review of Q3 financial statements and prepare for board meeting',
          priority: 'high',
          status: 'in_progress',
          assigned_to: 'sarah.johnson@ledgrly.com',
          due_date: '2024-08-15T17:00:00Z',
          created_by: 'system',
          created_at: '2024-08-01T09:00:00Z',
          updated_at: '2024-08-02T14:30:00Z'
        },
        {
          id: 'task-002',
          title: 'Reconcile Credit Card Transactions',
          description: 'Reconcile all credit card transactions for July 2024',
          priority: 'medium',
          status: 'completed',
          assigned_to: 'mike.chen@ledgrly.com',
          due_date: '2024-08-10T17:00:00Z',
          created_by: 'system',
          created_at: '2024-07-28T10:00:00Z',
          updated_at: '2024-08-01T16:45:00Z'
        },
        {
          id: 'task-003',
          title: 'Prepare Tax Filing Documents',
          description: 'Gather all necessary documents for annual tax filing',
          priority: 'urgent',
          status: 'pending',
          assigned_to: 'emma.davis@ledgrly.com',
          due_date: '2024-08-20T17:00:00Z',
          created_by: 'system',
          created_at: '2024-08-02T11:00:00Z',
          updated_at: '2024-08-02T11:00:00Z'
        }
      ];
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      console.log('✅ Mock tasks loaded:', mockTasks);
      setTasks(mockTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoadingTasks(false);
    }
  };

  const loadNotes = async () => {
    try {
      setLoadingNotes(true);
      
      // Mock notes data
      const mockNotes: Note[] = [
        {
          id: 'note-001',
          title: 'Client Meeting - Q3 Review',
          content: 'Met with Bryan to discuss Q3 financial performance. Revenue up 15% from Q2. Discussed expansion plans for Q4.',
          type: 'meeting',
          created_by: 'sarah.johnson@ledgrly.com',
          created_at: '2024-08-02T14:00:00Z',
          updated_at: '2024-08-02T14:00:00Z'
        },
        {
          id: 'note-002',
          title: 'Tax Planning Discussion',
          content: 'Discussed tax optimization strategies for the upcoming fiscal year. Recommended setting up additional retirement accounts.',
          type: 'call',
          created_by: 'mike.chen@ledgrly.com',
          created_at: '2024-08-01T11:30:00Z',
          updated_at: '2024-08-01T11:30:00Z'
        },
        {
          id: 'note-003',
          title: 'Bank Reconciliation Issue',
          content: 'Found discrepancy in credit card reconciliation. Contacted bank for clarification. Issue resolved on 2024-07-30.',
          type: 'general',
          created_by: 'emma.davis@ledgrly.com',
          created_at: '2024-07-30T16:45:00Z',
          updated_at: '2024-07-30T16:45:00Z'
        }
      ];
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 400));
      
      console.log('✅ Mock notes loaded:', mockNotes);
      setNotes(mockNotes);
    } catch (error) {
      console.error('Error loading notes:', error);
    } finally {
      setLoadingNotes(false);
    }
  };

  const loadAccounts = async () => {
    try {
      setLoadingAccounts(true);
      
      // Mock accounts data
      const mockAccounts: Account[] = [
        {
          id: 'acc-001',
          name: 'Operating Account',
          type: 'bank',
          bank_name: 'Royal Bank of Canada',
          account_number: '****1234',
          balance: 125000,
          currency: 'CAD',
          is_active: true,
          last_reconciled: '2024-08-01T16:30:00Z',
          created_at: '2024-01-15T10:30:00Z',
          updated_at: '2024-08-02T14:45:00Z',
          stats: {
            totalTransactions: 847,
            reconciledTransactions: 823,
            pendingTransactions: 24,
            lastActivity: '2024-08-02T14:30:00Z'
          }
        },
        {
          id: 'acc-002',
          name: 'Credit Card',
          type: 'credit_card',
          bank_name: 'American Express',
          account_number: '****5678',
          balance: -15420,
          currency: 'CAD',
          is_active: true,
          last_reconciled: '2024-07-31T15:45:00Z',
          created_at: '2024-01-15T10:30:00Z',
          updated_at: '2024-08-01T15:45:00Z',
          stats: {
            totalTransactions: 156,
            reconciledTransactions: 142,
            pendingTransactions: 14,
            lastActivity: '2024-08-01T15:30:00Z'
          }
        },
        {
          id: 'acc-003',
          name: 'Savings Account',
          type: 'savings',
          bank_name: 'TD Canada Trust',
          account_number: '****9012',
          balance: 450000,
          currency: 'CAD',
          is_active: true,
          last_reconciled: '2024-08-02T10:15:00Z',
          created_at: '2024-01-15T10:30:00Z',
          updated_at: '2024-08-02T10:15:00Z',
          stats: {
            totalTransactions: 23,
            reconciledTransactions: 23,
            pendingTransactions: 0,
            lastActivity: '2024-08-02T10:00:00Z'
          }
        }
      ];
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      console.log('✅ Mock accounts loaded:', mockAccounts);
      setAccounts(mockAccounts);
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setLoadingAccounts(false);
    }
  };

  const createTask = async () => {
    try {
      const token = session?.access_token;
      if (!token) return;

      const response = await fetch(`/api/clients/${clientId}/tasks`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTask),
      });

      if (response.ok) {
        const data = await response.json();
        setTasks(prev => [data.task, ...prev]);
        setNewTask({ title: '', description: '', priority: 'medium', assigned_to: '', due_date: '' });
        setShowTaskModal(false);
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const createNote = async () => {
    try {
      const token = session?.access_token;
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`/api/clients/${clientId}/notes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newNote),
      });

      if (response.ok) {
        await loadNotes();
        setNewNote({ title: '', content: '', type: 'general' });
        setShowNoteModal(false);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create note');
      }
    } catch (error) {
      console.error('Failed to create note:', error);
      setError('Failed to create note');
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const token = session?.access_token;
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`/api/clients/${clientId}/notes?noteId=${noteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await loadNotes();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete note');
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
      setError('Failed to delete note');
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      const token = session?.access_token;
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`/api/clients/${clientId}/tasks?taskId=${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await loadTasks();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete task');
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
      setError('Failed to delete task');
    }
  };

  const assignTeamMember = async (role: 'bookkeeper' | 'reviewer', userId: string) => {
    try {
      const token = session?.access_token;
      if (!token) return;

      // For now, we'll just update the local state
      // In a real app, you'd make an API call to update the assignment
      if (role === 'bookkeeper') {
        setAssignedBookkeeper(userId);
        setShowBookkeeperDropdown(false);
      } else {
        setAssignedReviewer(userId);
        setShowReviewerDropdown(false);
      }

      console.log(`Assigned ${role}: ${userId}`);
    } catch (error) {
      console.error('Error assigning team member:', error);
    }
  };

  const getAssignedMember = (role: 'bookkeeper' | 'reviewer') => {
    const userId = role === 'bookkeeper' ? assignedBookkeeper : assignedReviewer;
    return teamMembers.find(member => member.user_id === userId);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const token = session?.access_token;
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editData),
      });

      if (response.ok) {
        await loadClientData();
        setShowEditModal(false);
        setEditData({});
        setIsSaving(false);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update client');
      }
    } catch (error) {
      console.error('Failed to update client:', error);
      setError('Failed to update client');
      setIsSaving(false);
    }
  };

  const handleEdit = () => {
    if (client) {
      setEditData({
        name: client.name,
        email: client.email,
        phone: client.phone,
        website: client.website,
        address: client.address,
        industry: client.industry,
        business_type: client.business_type,
        province: client.province,
        notes: client.notes
      });
      setShowEditModal(true);
    }
  };

  const handleCancel = () => {
    setShowEditModal(false);
    setEditData({});
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-black/20 dark:text-gray-400';
      case 'archived':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-black/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckSquare className="w-4 h-4 text-green-500" />;
      case 'inactive':
        return <Clock className="w-4 h-4 text-gray-500" />;
      case 'archived':
        return <Archive className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getClientAvatar = (client: Client) => {
    const initials = client.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    return (
      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
        {initials}
      </div>
    );
  };

  const getClientTags = (client: Client) => {
    const tags = [];
    if (client.industry) tags.push({ label: client.industry, icon: Building2, color: 'blue' });
    if (client.business_type) tags.push({ label: client.business_type, icon: Briefcase, color: 'purple' });
    if (client.stats.totalTransactions > 100) tags.push({ label: 'High Volume', icon: TrendingUp, color: 'green' });
    if (client.stats.reconciliationRate < 0.8) tags.push({ label: 'Needs Review', icon: Search, color: 'yellow' });
    tags.push({ label: 'GST Registered', icon: Receipt, color: 'emerald' });
    
    return tags;
  };

  const getRealProfilePicture = (email: string) => {
    // Map specific emails to real human photos for consistency
    const photoMap: { [key: string]: string } = {
      'sarah.johnson@ledgrly.com': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'mike.chen@ledgrly.com': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'emma.davis@ledgrly.com': 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'james.wilson@ledgrly.com': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'lisa.martinez@ledgrly.com': 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'david.brown@ledgrly.com': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'rachel.green@ledgrly.com': 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'alex.taylor@ledgrly.com': 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop&crop=face&auto=format&q=80'
    };

    // Return mapped photo or a default based on email hash
    if (photoMap[email]) {
      return photoMap[email];
    }

    // Fallback: use a set of diverse professional photos based on email hash
    const fallbackPhotos = [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'https://images.unsplash.com/photo-1494790108755-2616b612b1fd?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face&auto=format&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&h=150&fit=crop&crop=face&auto=format&q=80'
    ];

    const emailHash = email.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return fallbackPhotos[emailHash % fallbackPhotos.length];
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'accounts', label: 'Accounts', icon: CreditCard },
    { id: 'files', label: 'Files', icon: FolderOpen },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'notes', label: 'Notes', icon: MessageSquare },
    { id: 'timeline', label: 'Timeline', icon: Activity },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },

  ];

  const handleAddAccount = () => {
    setShowAddAccountModal(true);
  };

  const handleCreateAccount = async (accountData: any) => {
    try {
      setIsCreatingAccount(true);
      const token = session?.access_token;
      if (!token) {
        setError('No authentication token');
        return;
      }

      console.log('🔍 Creating account for client:', clientId);
      
      // Transform the form data to match the API expectations
      const transformedData = {
        name: accountData.name,
        type: accountData.type,
        bank_name: accountData.bankName,
        account_number: accountData.accountNumber,
        balance: accountData.openingBalance || 0,
        currency: accountData.currency,
        is_active: accountData.isActive,
        institution_code: accountData.institutionCode,
        transit_number: accountData.transitNumber,
        notes: accountData.notes,
        account_code: accountData.accountCode
      };

      const response = await fetch(`/api/clients/${clientId}/accounts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformedData),
      });

      console.log('🔍 Create account response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Account created successfully:', data.account);
        
        // Add the new account to the local state
        setAccounts(prev => [...prev, data.account]);
        setShowAddAccountModal(false);
        setError(null);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to create account:', response.status, errorData);
        setError(`Failed to create account: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Error creating account:', error);
      setError('Network error creating account');
    } finally {
      setIsCreatingAccount(false);
    }
  };

  const createAccount = async (accountData: Partial<Account>) => {
    try {
      setIsCreatingAccount(true);
      const token = session?.access_token;
      if (!token) {
        setError('No authentication token');
        return;
      }

      console.log('🔍 Creating account for client:', clientId);
      const response = await fetch(`/api/clients/${clientId}/accounts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(accountData),
      });

      console.log('🔍 Create account response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Account created successfully:', data.account);
        
        // Add the new account to the local state
        setAccounts(prev => [...prev, data.account]);
        setShowAccountModal(false);
    setSelectedAccount({
      name: '',
      type: 'bank',
      bank_name: '',
      account_number: '',
      balance: 0,
      currency: 'CAD',
      is_active: true,
      last_reconciled: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
        setError(null);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to create account:', response.status, errorData);
        setError(`Failed to create account: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Error creating account:', error);
      setError('Network error creating account');
    } finally {
      setIsCreatingAccount(false);
    }
  };

  const handleViewTransactions = async (account: Account) => {
    setSelectedAccountForTransactions(account);
    setShowTransactionView(true);
    setLoadingTransactions(true);
    
    try {
      // Load transactions for this account
      const token = session?.access_token;
      if (!token) {
        setError('No authentication token');
        return;
      }

      // For now, we'll create mock transactions
      // In a real implementation, you'd fetch from your API
      const mockTransactions = [
        {
          id: '1',
          date: '2024-01-15',
          description: 'Office Supplies - Staples',
          amount: -125.50,
          category: 'Office Supplies',
          match: null,
          status: 'categorized' as const,
          aiSuggestion: ['Office Supplies', 'Business Expenses', 'Administrative']
        },
        {
          id: '2',
          date: '2024-01-14',
          description: 'Client Payment - ABC Corp',
          amount: 2500.00,
          category: 'Client Revenue',
          match: null,
          status: 'categorized' as const,
          aiSuggestion: ['Client Revenue', 'Income', 'Services']
        },
        {
          id: '3',
          date: '2024-01-13',
          description: 'Uber Ride - Client Meeting',
          amount: -45.75,
          category: null,
          match: null,
          status: 'uncategorized' as const,
          aiSuggestion: ['Travel', 'Transportation', 'Business Expenses']
        },
        {
          id: '4',
          date: '2024-01-12',
          description: 'Coffee Shop - Team Meeting',
          amount: -32.80,
          category: null,
          match: null,
          status: 'uncategorized' as const,
          aiSuggestion: ['Food & Dining', 'Business Expenses', 'Team Building']
        },
        {
          id: '5',
          date: '2024-01-11',
          description: 'Software Subscription - QuickBooks',
          amount: -89.99,
          category: 'Software & Tools',
          match: 'QuickBooks Monthly',
          status: 'matched' as const,
          confidence: 95,
          aiSuggestion: ['Software & Tools', 'Business Expenses', 'Technology']
        }
      ];

      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
      setError('Failed to load transactions');
    } finally {
      setLoadingTransactions(false);
    }
  };

  const handleReconcileAccount = async (account: Account) => {
    setSelectedAccountForTransactions(account);
    setShowTransactionView(true);
    setLoadingTransactions(true);
    
    try {
      // Load transactions for this account (same as view transactions for now)
      const token = session?.access_token;
      if (!token) {
        setError('No authentication token');
        return;
      }

      // For now, we'll create mock transactions
      // In a real implementation, you'd fetch from your API
      const mockTransactions = [
        {
          id: '1',
          date: '2024-01-15',
          description: 'Office Supplies - Staples',
          amount: -125.50,
          category: 'Office Supplies',
          match: null,
          status: 'categorized' as const,
          aiSuggestion: ['Office Supplies', 'Business Expenses', 'Administrative']
        },
        {
          id: '2',
          date: '2024-01-14',
          description: 'Client Payment - ABC Corp',
          amount: 2500.00,
          category: 'Client Revenue',
          match: null,
          status: 'categorized' as const,
          aiSuggestion: ['Client Revenue', 'Income', 'Services']
        },
        {
          id: '3',
          date: '2024-01-13',
          description: 'Uber Ride - Client Meeting',
          amount: -45.75,
          category: null,
          match: null,
          status: 'uncategorized' as const,
          aiSuggestion: ['Travel', 'Transportation', 'Business Expenses']
        },
        {
          id: '4',
          date: '2024-01-12',
          description: 'Coffee Shop - Team Meeting',
          amount: -32.80,
          category: null,
          match: null,
          status: 'uncategorized' as const,
          aiSuggestion: ['Food & Dining', 'Business Expenses', 'Team Building']
        },
        {
          id: '5',
          date: '2024-01-11',
          description: 'Software Subscription - QuickBooks',
          amount: -89.99,
          category: 'Software & Tools',
          match: 'QuickBooks Monthly',
          status: 'matched' as const,
          confidence: 95,
          aiSuggestion: ['Software & Tools', 'Business Expenses', 'Technology']
        }
      ];

      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Error loading transactions for reconciliation:', error);
      setError('Failed to load transactions for reconciliation');
    } finally {
      setLoadingTransactions(false);
    }
  };

  const handleTransactionUpdate = (updatedTransaction: any) => {
    setTransactions(prev => 
      prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t)
    );
  };

  const handleBulkCategorize = (transactionIds: string[], category: string) => {
    setTransactions(prev => 
      prev.map(t => 
        transactionIds.includes(t.id) 
          ? { ...t, category, status: 'categorized' as const }
          : t
      )
    );
  };

  const handleReconcile = () => {
    // Implement reconciliation logic
    console.log('Reconciling account:', selectedAccountForTransactions?.id);
  };

  // Load bank statements (files that have been processed)
  const loadBankStatements = async () => {
    try {
      // This would typically fetch from your API
      // For now, we'll create mock data from existing files
      const mockStatements: BankStatement[] = [
        {
          id: '1',
          filename: 'RBC_Statement_January_2025.pdf',
          uploaded_at: '2025-01-15T10:30:00Z',
          total_transactions: 45,
          reconciled_transactions: 38,
          unreconciled_transactions: 7,
          total_amount: 12543.67,
          status: 'completed',
          transactions: [
            {
              id: '1',
              account_id: '1',
              date: '2025-01-15',
              description: 'Office Supplies - Staples',
              amount: -125.50,
              type: 'debit',
              category: 'Office Supplies',
              reference: 'STAPLES-001',
              is_reconciled: true,
              reconciled_at: '2025-01-16T09:00:00Z',
              reconciled_by: 'user123',
              notes: 'Monthly office supplies',
              created_at: '2025-01-15T10:30:00Z',
              updated_at: '2025-01-16T09:00:00Z'
            },
            {
              id: '2',
              account_id: '1',
              date: '2025-01-14',
              description: 'Client Payment - ABC Corp',
              amount: 5000.00,
              type: 'credit',
              category: 'Revenue',
              reference: 'INV-2025-001',
              is_reconciled: true,
              reconciled_at: '2025-01-16T09:00:00Z',
              reconciled_by: 'user123',
              notes: 'Q1 consulting services',
              created_at: '2025-01-15T10:30:00Z',
              updated_at: '2025-01-16T09:00:00Z'
            },
            {
              id: '3',
              account_id: '1',
              date: '2025-01-13',
              description: 'Unknown Transaction',
              amount: -89.99,
              type: 'debit',
              category: undefined,
              reference: 'UNKNOWN-001',
              is_reconciled: false,
              notes: 'Needs categorization',
              created_at: '2025-01-15T10:30:00Z',
              updated_at: '2025-01-15T10:30:00Z'
            }
          ]
        },
        {
          id: '2',
          filename: 'TD_Statement_December_2024.pdf',
          uploaded_at: '2024-12-20T14:15:00Z',
          total_transactions: 32,
          reconciled_transactions: 29,
          unreconciled_transactions: 3,
          total_amount: 8765.43,
          status: 'completed',
          transactions: [
            {
              id: '4',
              account_id: '2',
              date: '2024-12-19',
              description: 'Software Subscription - QuickBooks',
              amount: -89.99,
              type: 'debit',
              category: 'Software & Tools',
              reference: 'QB-001',
              is_reconciled: true,
              reconciled_at: '2024-12-20T16:00:00Z',
              reconciled_by: 'user123',
              notes: 'Monthly QuickBooks subscription',
              created_at: '2024-12-20T14:15:00Z',
              updated_at: '2024-12-20T16:00:00Z'
            }
          ]
        }
      ];
      
      setBankStatements(mockStatements);
    } catch (error) {
      console.error('Error loading bank statements:', error);
    }
  };

  const loadMockData = async () => {
    try {
      console.log('Loading mock CSV data...');
      
      // Mock data for CSV integration
      const mockData = {
        accounts: [
          {
            id: 'chase-checking-account',
            name: 'Chase Checking Account',
            type: 'checking',
            bank_name: 'Chase',
            account_number: '****1234',
            balance: 6196.52,
            currency: 'USD',
            is_active: true,
            stats: {
              totalTransactions: 22,
              reconciledTransactions: 18,
              pendingTransactions: 4
            }
          },
          {
            id: 'wells-fargo-savings',
            name: 'Wells Fargo Savings',
            type: 'savings',
            bank_name: 'Wells Fargo',
            account_number: '****5678',
            balance: 13058.90,
            currency: 'USD',
            is_active: true,
            stats: {
              totalTransactions: 11,
              reconciledTransactions: 9,
              pendingTransactions: 2
            }
          },
          {
            id: 'bofa-business',
            name: 'Bank of America Business',
            type: 'business',
            bank_name: 'Bank of America',
            account_number: '****9012',
            balance: 20880.99,
            currency: 'USD',
            is_active: true,
            stats: {
              totalTransactions: 19,
              reconciledTransactions: 15,
              pendingTransactions: 4
            }
          },
          {
            id: 'amex-credit-card',
            name: 'American Express Credit Card',
            type: 'credit',
            bank_name: 'American Express',
            account_number: '****3456',
            balance: -1250.00,
            currency: 'USD',
            is_active: true,
            stats: {
              totalTransactions: 21,
              reconciledTransactions: 17,
              pendingTransactions: 4
            }
          }
        ],
        transactions: [
          // Chase Checking transactions
          { id: 'tx-1', accountId: 'chase-checking-account', date: '2024-07-02', description: 'Direct Deposit - Salary', payee: 'WaterWorks Inc', category: 'Income', amount: 3250, balance: 6097.32, isCategorized: true, isETransfer: false },
          { id: 'tx-2', accountId: 'chase-checking-account', date: '2024-07-03', description: 'Rent Payment', payee: 'Sunset Apartments', category: 'Housing', amount: -1850, balance: 4247.32, isCategorized: true, isETransfer: false },
          { id: 'tx-3', accountId: 'chase-checking-account', date: '2024-07-05', description: 'Grocery Shopping', payee: 'Whole Foods Market', category: 'Food & Dining', amount: -89.23, balance: 4030.64, isCategorized: true, isETransfer: false },
          { id: 'tx-4', accountId: 'chase-checking-account', date: '2024-07-07', description: 'Gas Station', payee: 'Shell', category: 'Transportation', amount: -52.18, balance: 3978.46, isCategorized: true, isETransfer: false },
          { id: 'tx-5', accountId: 'chase-checking-account', date: '2024-07-10', description: 'Online Transfer Out', payee: 'Ally Bank', category: 'Transfer', amount: -1500, balance: 3871.71, isCategorized: false, isETransfer: true },
          
          // Wells Fargo Savings transactions
          { id: 'tx-6', accountId: 'wells-fargo-savings', date: '2024-07-03', description: 'Transfer from Checking', payee: 'Internal Transfer', category: 'Transfer', amount: 500, balance: 15920.87, isCategorized: false, isETransfer: true },
          { id: 'tx-7', accountId: 'wells-fargo-savings', date: '2024-07-05', description: 'Investment Transfer', payee: 'Vanguard', category: 'Investment', amount: -2000, balance: 13920.87, isCategorized: true, isETransfer: false },
          { id: 'tx-8', accountId: 'wells-fargo-savings', date: '2024-07-10', description: 'Automatic Savings', payee: 'Wells Fargo', category: 'Transfer', amount: 250, balance: 14170.87, isCategorized: false, isETransfer: true },
          { id: 'tx-9', accountId: 'wells-fargo-savings', date: '2024-07-20', description: 'Interest Payment', payee: 'Wells Fargo', category: 'Income', amount: 18.45, balance: 12989.32, isCategorized: true, isETransfer: false },
          { id: 'tx-10', accountId: 'wells-fargo-savings', date: '2024-07-22', description: 'Online Transfer Out', payee: 'Ally Bank', category: 'Transfer', amount: -1500, balance: 12970.87, isCategorized: false, isETransfer: true },
          
          // Bank of America Business transactions
          { id: 'tx-11', accountId: 'bofa-business', date: '2024-07-02', description: 'Client Payment - Invoice #1247', payee: 'ABC Marketing LLC', category: 'Income', amount: 4500, balance: 13425.43, isCategorized: true, isETransfer: false },
          { id: 'tx-12', accountId: 'bofa-business', date: '2024-07-03', description: 'Office Rent', payee: 'Downtown Office Complex', category: 'Business Expenses', amount: -2200, balance: 11225.43, isCategorized: true, isETransfer: false },
          { id: 'tx-13', accountId: 'bofa-business', date: '2024-07-05', description: 'Software Subscription', payee: 'Adobe Creative Suite', category: 'Business Expenses', amount: -79.99, balance: 11145.44, isCategorized: true, isETransfer: false },
          { id: 'tx-14', accountId: 'bofa-business', date: '2024-07-09', description: 'E-Transfer', payee: 'XYZ Corp', category: 'Income', amount: 2800, balance: 13753.66, isCategorized: true, isETransfer: true },
          { id: 'tx-15', accountId: 'bofa-business', date: '2024-07-10', description: 'Freelancer Payment', payee: 'Jane Smith Design', category: 'Business Expenses', amount: -850, balance: 12903.66, isCategorized: true, isETransfer: false },
          
          // American Express Credit Card transactions
          { id: 'tx-16', accountId: 'amex-credit-card', date: '2024-07-02', description: 'Online Shopping', payee: 'Amazon', category: 'Shopping', amount: 156.78, balance: -156.78, isCategorized: true, isETransfer: false },
          { id: 'tx-17', accountId: 'amex-credit-card', date: '2024-07-03', description: 'Grocery Store', payee: 'Trader Joe\'s', category: 'Food & Dining', amount: 67.45, balance: -224.23, isCategorized: true, isETransfer: false },
          { id: 'tx-18', accountId: 'amex-credit-card', date: '2024-07-05', description: 'Gas Station', payee: '76', category: 'Transportation', amount: 58.32, balance: -282.55, isCategorized: true, isETransfer: false },
          { id: 'tx-19', accountId: 'amex-credit-card', date: '2024-07-07', description: 'Restaurant', payee: 'The Cheesecake Factory', category: 'Food & Dining', amount: 89.67, balance: -372.22, isCategorized: true, isETransfer: false },
          { id: 'tx-20', accountId: 'amex-credit-card', date: '2024-07-08', description: 'Subscription Service', payee: 'Netflix', category: 'Entertainment', amount: 15.99, balance: -388.21, isCategorized: true, isETransfer: false }
        ]
      };
      
      setMockAccounts(mockData.accounts);
      setMockTransactions(mockData.transactions);
      console.log('Mock data loaded:', mockData.accounts.length, 'accounts,', mockData.transactions.length, 'transactions');
    } catch (error) {
      console.error('Error loading mock data:', error);
    }
  };

  // Save transactions to ledger (called when "Save to Ledger" is clicked)
  const saveToLedger = async (fileId: string, transactions: Transaction[]) => {
    try {
      // This would typically save to your database
      console.log('Saving transactions to ledger for file:', fileId);
      console.log('Transactions:', transactions);
      
      // Update bank statements with new data
      setBankStatements(prev => {
        const existing = prev.find(bs => bs.id === fileId);
        if (existing) {
          return prev.map(bs => 
            bs.id === fileId 
              ? {
                  ...bs,
                  transactions: [...bs.transactions, ...transactions],
                  total_transactions: bs.transactions.length + transactions.length,
                  reconciled_transactions: bs.transactions.filter(t => t.is_reconciled).length + transactions.filter(t => t.is_reconciled).length,
                  unreconciled_transactions: bs.transactions.filter(t => !t.is_reconciled).length + transactions.filter(t => !t.is_reconciled).length
                }
              : bs
          );
        } else {
          // Create new bank statement
          const newStatement: BankStatement = {
            id: fileId,
            filename: `File_${fileId}.pdf`,
            uploaded_at: new Date().toISOString(),
            total_transactions: transactions.length,
            reconciled_transactions: transactions.filter(t => t.is_reconciled).length,
            unreconciled_transactions: transactions.filter(t => !t.is_reconciled).length,
            total_amount: transactions.reduce((sum, t) => sum + t.amount, 0),
            status: 'completed',
            transactions
          };
          return [...prev, newStatement];
        }
      });
      
      // Show success notification
      alert('Transactions saved to ledger successfully!');
    } catch (error) {
      console.error('Error saving to ledger:', error);
      alert('Failed to save transactions to ledger');
    }
  };

  // Handle bank statement selection
  const handleBankStatementClick = (statement: BankStatement) => {
    setSelectedBankStatement(statement);
    setShowBankStatementDetails(true);
  };

  if (loading) {
  return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-black dark:via-neutral-900 dark:to-black">
        <NavigationBar activeSection="dashboard" />
        <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
              <div className="lg:col-span-2 space-y-6">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
                <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-black dark:via-neutral-900 dark:to-black">
        <NavigationBar activeSection="dashboard" />
        <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {error || 'Client not found'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
              {error || `The client with ID "${clientId}" doesn't exist in your organization. This could be because:`}
            </p>
            {!error && (
              <div className="text-left max-w-md mx-auto mb-6 text-sm text-gray-600 dark:text-gray-400">
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>The client was deleted or moved to another organization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>You don't have permission to access this client</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>The client ID in the URL is incorrect</span>
                  </li>
                </ul>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => router.back()}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
            >
              Go Back
            </button>
              <button
                onClick={() => router.push('/clients')}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                View All Clients
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen overflow-x-hidden"
      style={{ backgroundColor: 'var(--theme-bg-primary)' }}
    >
      <NavigationBar activeSection="dashboard" />
      
      <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12 py-8 pt-24">
        {/* Client Header - Contact Card Style */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12 py-6">
          {/* Back Button */}
          <div className="mb-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors rounded-xl hover:bg-white/50 dark:hover:bg-gray-800/50"
                >
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>
          </div>

          {/* Contact Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-8 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-start gap-6 lg:gap-8">
              {/* Profile Picture - Left */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                className="relative flex-shrink-0"
                  >
                <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-2xl overflow-hidden shadow-lg border-4 border-white/30 dark:border-gray-700/50 bg-gradient-to-br from-blue-500/20 to-purple-600/20 backdrop-blur-sm">
                                           <img
                       src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face&auto=format&q=80"
                       alt="Bryan Brosler"
                       className="w-full h-full object-cover object-center"
                       style={{ objectPosition: 'center 30%' }}
                     />
                    </div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl blur-md opacity-20 group-hover:opacity-30 transition-opacity"></div>
                  </motion.div>

              {/* Details - Right */}
              <div className="flex-1 min-w-0">
                {/* Name and Status */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {client.name}
                      </h1>
                    <div className="flex items-center gap-3">
                      {getStatusIcon(client.status)}
                      <span className={`inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full ${getStatusColor(client.status)}`}>
                        {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                      </span>
                    </div>
                  </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleEdit}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                        title="Edit Client"
                      >
                    <Edit className="w-4 h-4" />
                      </motion.button>
                    </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {client.email && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                        <Mail className="w-4 h-4 text-blue-500" />
                  </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Email</p>
                        <p className="text-sm text-gray-900 dark:text-white">{client.email}</p>
                </div>
            </div>
                  )}
                  
                  {client.phone && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                        <Phone className="w-4 h-4 text-green-500" />
          </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Phone</p>
                        <p className="text-sm text-gray-900 dark:text-white">{client.phone}</p>
                      </div>
                    </div>
                  )}

                  {client.website && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                        <Globe className="w-4 h-4 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Website</p>
                        <p className="text-sm text-gray-900 dark:text-white">{client.website}</p>
                      </div>
                  </div>
                )}

                  {client.industry && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-orange-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Industry</p>
                        <p className="text-sm text-gray-900 dark:text-white">{client.industry}</p>
                      </div>
                  </div>
                )}
                </div>

                {/* Additional Information */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                    <span>Client since {formatDate(client.created_at)}</span>
          </div>
                  {client.business_type && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      <span>{client.business_type}</span>
        </div>
                  )}
                  {client.province && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{client.province}</span>
              </div>
                  )}
            </div>
              </div>
            </div>
          </motion.div>
            </div>
        {/* Dashboard-style Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="flex gap-1 bg-white/70 dark:bg-black/70 backdrop-blur-xl rounded-2xl p-1.5 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as TabType)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  activeTab === id
                    ? 'bg-purple-400 text-white shadow-lg scale-105'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-gray-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
                {activeTab === id && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />
                )}
              </button>
            ))}
            </div>
          </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg overflow-hidden"
          >
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Header Section */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-6"
                >
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Client Overview
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Complete financial snapshot and activity summary
                  </p>
                </motion.div>

                {/* Enhanced Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Transactions Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 dark:from-blue-900/20 dark:via-blue-800/20 dark:to-cyan-800/20 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-700/50 shadow-lg hover:shadow-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                        className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors"
                      >
                        <Receipt className="w-6 h-6 text-blue-500" />
                      </motion.div>
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUpRight className="w-4 h-4 text-blue-500" />
                      </motion.div>
                    </div>
                      <div>
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">Total Transactions</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {client.stats.totalTransactions.toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-600 dark:text-green-400 font-medium">+12.5% from last month</span>
              </div>
              </div>
                  </motion.div>

                  {/* Files Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-emerald-50 via-green-100 to-teal-100 dark:from-emerald-900/20 dark:via-green-800/20 dark:to-teal-800/20 rounded-2xl p-6 border border-emerald-200/50 dark:border-emerald-700/50 shadow-lg hover:shadow-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                        className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors"
                      >
                        <FolderOpen className="w-6 h-6 text-emerald-500" />
                      </motion.div>
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                      </motion.div>
                    </div>
                      <div>
                      <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">Documents</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                          {client.stats.totalFiles}
                        </p>
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-blue-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Last upload: 2 hours ago</span>
            </div>
            </div>
                  </motion.div>

                  {/* Total Amount Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-purple-50 via-violet-100 to-indigo-100 dark:from-purple-900/20 dark:via-violet-800/20 dark:to-indigo-800/20 rounded-2xl p-6 border border-purple-200/50 dark:border-purple-700/50 shadow-lg hover:shadow-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                        className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center group-hover:bg-purple-500/20 transition-colors"
                      >
                        <DollarSign className="w-6 h-6 text-purple-500" />
                      </motion.div>
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUpRight className="w-4 h-4 text-purple-500" />
                      </motion.div>
                    </div>
                      <div>
                      <p className="text-sm font-medium text-purple-600 dark:text-purple-400 mb-1">Total Volume</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {formatCurrency(client.stats.totalAmount)}
                      </p>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-600 dark:text-green-400 font-medium">+8.2% this quarter</span>
            </div>
          </div>
                  </motion.div>
                </div>

                {/* Reconciliation Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-200/50 dark:border-green-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm text-green-600 dark:text-green-400 font-medium">Reconciled</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {client.stats.reconciledTransactions.toLocaleString()}
                        </p>
              </div>
            </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-4 border border-yellow-200/50 dark:border-yellow-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      </div>
                      <div>
                        <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Pending</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {(client.stats.totalTransactions - client.stats.reconciledTransactions).toLocaleString()}
                        </p>
            </div>
            </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-xl p-4 border border-pink-200/50 dark:border-pink-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-pink-500/10 rounded-lg flex items-center justify-center">
                        <Receipt className="w-5 h-5 text-pink-500" />
                      </div>
                      <div>
                        <p className="text-sm text-pink-600 dark:text-pink-400 font-medium">GST Refund</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {formatCurrency(0)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
          </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  {/* Client Summary - Enhanced */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                    className="xl:col-span-2 bg-gradient-to-br from-gray-50/80 to-gray-100/80 dark:from-gray-800/80 dark:to-gray-900/80 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 backdrop-blur-sm"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-blue-500" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Client Information</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-gray-200/30 dark:border-gray-600/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                              <Hash className="w-4 h-4 text-blue-500" />
              </div>
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Organization ID</span>
              </div>
                          <span className="font-mono text-sm font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                            ORG-{client.id.slice(0, 8)}
                          </span>
            </div>

                        <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-gray-200/30 dark:border-gray-600/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                              <Shield className="w-4 h-4 text-green-500" />
            </div>
                            <span className="text-gray-600 dark:text-gray-400 font-medium">GST Status</span>
            </div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="font-bold text-green-600 dark:text-green-400">Registered</span>
          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-gray-200/30 dark:border-gray-600/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                            <Building2 className="w-4 h-4 text-purple-500" />
        </div>
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Entity Type</span>
                        </div>
                          <span className="font-bold text-gray-900 dark:text-white">{client.business_type || 'Corporation'}</span>
                      </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-gray-200/30 dark:border-gray-600/30 cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                            <User className="w-4 h-4 text-orange-500" />
                          </div>
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Bookkeeper</span>
                        </div>
                        <div className="flex items-center gap-2 relative dropdown-container">
                          {loadingTeam ? (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                              <span className="text-gray-500 dark:text-gray-400">Loading...</span>
                            </div>
                          ) : teamMembers.length > 0 ? (
                            <>
                              <div className="flex items-center gap-2">
                                  <img
                                    src={getRealProfilePicture(getAssignedMember('bookkeeper')?.email || teamMembers[0]?.email || 'sarah.johnson@ledgrly.com')}
                                    alt={getAssignedMember('bookkeeper')?.full_name || getAssignedMember('bookkeeper')?.email || teamMembers[0]?.full_name || teamMembers[0]?.email}
                                    className="w-7 h-7 rounded-full shadow-md"
                                  />
                                  <span className="font-bold text-gray-900 dark:text-white text-sm">
                                  {getAssignedMember('bookkeeper')?.full_name || 
                                   getAssignedMember('bookkeeper')?.email || 
                                   teamMembers[0]?.full_name || 
                                     teamMembers[0]?.email || 'Sarah Johnson'}
                                </span>
                              </div>
                              <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                onClick={() => setShowBookkeeperDropdown(!showBookkeeperDropdown)}
                                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                              >
                                <ChevronDown className={`w-3 h-3 transition-transform ${showBookkeeperDropdown ? 'rotate-180' : ''}`} />
                              </motion.button>
                              
                              {/* Bookkeeper Dropdown */}
                              {showBookkeeperDropdown && (
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -10 }}
                                    className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
                                >
                                  <div className="py-2">
                                    {teamMembers.map((member) => (
                                      <button
                                        key={member.user_id}
                                        onClick={() => assignTeamMember('bookkeeper', member.user_id)}
                                          className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                                        >
                                          <img
                                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.email}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`}
                                            alt={member.full_name || member.email}
                                            className="w-6 h-6 rounded-full"
                                          />
                                          <div className="flex flex-col">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                          {member.full_name || member.email}
                                        </span>
                                            {member.role && (
                                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {member.role}
                                              </span>
                                            )}
                                          </div>
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </>
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400">No team members</span>
                          )}
                        </div>
                      </div>

                        <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-gray-200/30 dark:border-gray-600/30 cursor-pointer group">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                              <Eye className="w-4 h-4 text-emerald-500" />
                        </div>
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Reviewer</span>
                          </div>
                          <div className="flex items-center gap-2 relative dropdown-container">
                          {loadingTeam ? (
                            <span className="text-gray-500 dark:text-gray-400">Loading...</span>
                          ) : teamMembers.length > 0 ? (
                            <>
                              <div className="flex items-center gap-2">
                                  {getAssignedMember('reviewer') ? (
                                    <>
                                      <img
                                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${getAssignedMember('reviewer')?.email}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`}
                                        alt={getAssignedMember('reviewer')?.full_name || getAssignedMember('reviewer')?.email}
                                        className="w-7 h-7 rounded-full shadow-md"
                                      />
                                      <span className="font-bold text-gray-900 dark:text-white text-sm">
                                        {getAssignedMember('reviewer')?.full_name || getAssignedMember('reviewer')?.email}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <div className="w-7 h-7 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                        <User className="w-4 h-4 text-gray-400" />
                                </div>
                                      <span className="font-medium text-gray-500 dark:text-gray-400 text-sm">
                                        Not assigned
                                </span>
                                    </>
                                  )}
                              </div>
                              <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                onClick={() => setShowReviewerDropdown(!showReviewerDropdown)}
                                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                              >
                                <ChevronDown className={`w-3 h-3 transition-transform ${showReviewerDropdown ? 'rotate-180' : ''}`} />
                              </motion.button>
                              
                              {/* Reviewer Dropdown */}
                              {showReviewerDropdown && (
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -10 }}
                                    className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
                                >
                                  <div className="py-2">
                                    <button
                                      onClick={() => assignTeamMember('reviewer', '')}
                                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-3"
                                    >
                                        <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                          <User className="w-3 h-3 text-gray-400" />
                                        </div>
                                      Not assigned
                                    </button>
                                    {teamMembers.map((member) => (
                                      <button
                                        key={member.user_id}
                                        onClick={() => assignTeamMember('reviewer', member.user_id)}
                                          className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                                        >
                                          <img
                                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.email}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`}
                                            alt={member.full_name || member.email}
                                            className="w-6 h-6 rounded-full"
                                          />
                                          <div className="flex flex-col">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                          {member.full_name || member.email}
                                        </span>
                                            {member.role && (
                                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {member.role}
                                              </span>
                                            )}
                                          </div>
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </>
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400">No team members</span>
                          )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Activity Timeline - Enhanced */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 }}
                    className="bg-gradient-to-br from-indigo-50/80 to-purple-50/80 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-indigo-200/50 dark:border-indigo-700/50 backdrop-blur-sm"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center">
                        <Activity className="w-5 h-5 text-indigo-500" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Activity Timeline</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.9 }}
                        className="flex items-start gap-4 p-3 bg-white/50 dark:bg-gray-700/50 rounded-xl hover:bg-white/70 dark:hover:bg-gray-600/50 transition-colors border border-white/50 dark:border-gray-600/50"
                      >
                        <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                          <Upload className="w-4 h-4 text-blue-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">File uploaded</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">Bank Statement.pdf</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">2 hours ago</p>
                        </div>
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-3"></div>
                      </motion.div>

                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.0 }}
                        className="flex items-start gap-4 p-3 bg-white/50 dark:bg-gray-700/50 rounded-xl hover:bg-white/70 dark:hover:bg-gray-600/50 transition-colors border border-white/50 dark:border-gray-600/50"
                      >
                        <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Reconciliation completed</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">47 transactions processed</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">1 day ago</p>
                        </div>
                        <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-3"></div>
                      </motion.div>

                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.1 }}
                        className="flex items-start gap-4 p-3 bg-white/50 dark:bg-gray-700/50 rounded-xl hover:bg-white/70 dark:hover:bg-gray-600/50 transition-colors border border-white/50 dark:border-gray-600/50"
                      >
                        <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                          <Sparkles className="w-4 h-4 text-purple-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">AI categorization applied</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">85% accuracy rate</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">2 days ago</p>
                        </div>
                        <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0 mt-3"></div>
                      </motion.div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full p-3 text-sm text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl hover:bg-indigo-100/50 dark:hover:bg-indigo-800/30 transition-colors border border-indigo-200/50 dark:border-indigo-700/50"
                      >
                        View Complete Timeline
                      </motion.button>
                    </div>
                  </motion.div>
          </div>

                {/* Tasks and Files Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Open Tasks - Enhanced */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                    className="bg-gradient-to-br from-amber-50/80 to-orange-50/80 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 border border-amber-200/50 dark:border-amber-700/50 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                          <ClipboardList className="w-5 h-5 text-amber-500" />
                  </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Open Tasks</h3>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        className="text-amber-600 dark:text-amber-400 text-sm font-medium hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                      >
                        View All
                      </motion.button>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-amber-200/30 dark:border-amber-600/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-red-500/10 rounded-lg flex items-center justify-center">
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          </div>
                  <div>
                        <p className="font-medium text-gray-900 dark:text-white">Review Q4 expenses</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Due Dec 31</p>
                      </div>
                    </div>
                        <span className="px-3 py-1 text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400 rounded-full">High Priority</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-amber-200/30 dark:border-amber-600/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <Database className="w-4 h-4 text-blue-500" />
                          </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Reconcile bank account</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Due Dec 15</p>
                      </div>
                        </div>
                        <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 rounded-full">Medium Priority</span>
                    </div>
                  </div>
                </motion.div>

                  {/* Recent Files - Enhanced */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 }}
                    className="bg-gradient-to-br from-teal-50/80 to-cyan-50/80 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-2xl p-6 border border-teal-200/50 dark:border-teal-700/50 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-500/10 rounded-xl flex items-center justify-center">
                          <FolderOpen className="w-5 h-5 text-teal-500" />
                  </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Recent Files</h3>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        className="text-teal-600 dark:text-teal-400 text-sm font-medium hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                      >
                        View All
                      </motion.button>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-teal-200/30 dark:border-teal-600/30">
                      <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-4 h-4 text-blue-500" />
                          </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Bank Statement.pdf</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Uploaded 2 hours ago</p>
                            </div>
                            </div>
                        <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">Linked</span>
                          </div>
                      
                      <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-gray-700/60 rounded-xl hover:bg-white/80 dark:hover:bg-gray-600/60 transition-colors border border-teal-200/30 dark:border-teal-600/30">
                      <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-4 h-4 text-green-500" />
                          </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Receipts.csv</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Uploaded 1 day ago</p>
                        </div>
                    </div>
                        <span className="px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400 rounded-full">Unlinked</span>
                  </div>
                  </div>
                </motion.div>
                </div>
              </div>
            )}

            {activeTab === 'files' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Files & Documents
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Upload and manage client documents
                    </p>
                      </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-medium transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <Upload className="w-4 h-4" />
                    Upload File
                  </motion.button>
                      </div>

                {client.stats.totalFiles === 0 ? (
                  <div className="text-center py-12">
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4"
                    >
                      <FolderPlus className="w-8 h-8 text-gray-400" />
                    </motion.div>
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No files uploaded yet
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">
                      Drop files here to get started with document management
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
                    >
                      Upload First File
                    </motion.button>
                      </div>
                ) : (
                  <div className="space-y-6">
                    {/* Files Header */}
                    <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {client.stats.totalFiles} files uploaded
                      </div>
                      <div className="flex items-center gap-3">
                        <select className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                          <option>All files</option>
                          <option>Bank statements</option>
                          <option>Receipts</option>
                          <option>Tax documents</option>
                          <option>Invoices</option>
                        </select>
                        <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                          <Filter className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Files Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* Bank Statement Files */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200/50 dark:border-blue-700/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-blue-500" />
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                            Processed
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">RBC Statement Jan 2024.pdf</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Bank Statement • 2.4 MB</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Uploaded 2 hours ago</span>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span>156 transactions</span>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-700/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                            <Receipt className="w-5 h-5 text-emerald-500" />
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                            Linked
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Expenses Q4 2024.csv</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Expense Report • 1.8 MB</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Uploaded 1 day ago</span>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span>89 expenses</span>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200/50 dark:border-purple-700/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-purple-500" />
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400 rounded-full">
                            Processing
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">TD Credit Card Dec 2024.pdf</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Credit Card Statement • 3.2 MB</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Uploaded 2 days ago</span>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-yellow-500" />
                            <span>Processing...</span>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl p-4 border border-orange-200/50 dark:border-orange-700/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
                            <Receipt className="w-5 h-5 text-orange-500" />
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                            Categorized
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Office Supplies Receipts.zip</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Receipt Bundle • 15.7 MB</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Uploaded 3 days ago</span>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span>23 receipts</span>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-900/20 dark:to-rose-800/20 rounded-xl p-4 border border-rose-200/50 dark:border-rose-700/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-rose-500/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-rose-500" />
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                            Complete
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Tax Documents 2024.pdf</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Tax Filing • 8.9 MB</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Uploaded 1 week ago</span>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span>Ready for filing</span>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 rounded-xl p-4 border border-teal-200/50 dark:border-teal-700/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 bg-teal-500/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-teal-500" />
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                            Reconciled
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Payroll Summary Nov 2024.xlsx</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Payroll Data • 2.1 MB</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Uploaded 2 weeks ago</span>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span>45 employees</span>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* File Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                      <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Processed</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">42</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                            <Clock className="w-4 h-4 text-yellow-500" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Processing</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">3</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-red-500/10 rounded-lg flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Errors</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">2</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <HardDrive className="w-4 h-4 text-blue-500" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Size</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">127 MB</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-gradient-to-br from-gray-50/80 to-gray-100/80 dark:from-gray-800/80 dark:to-gray-900/80 rounded-xl p-6 border border-gray-200/50 dark:border-gray-700/50">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent File Activity</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 bg-white/60 dark:bg-gray-700/60 rounded-lg">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <Upload className="w-4 h-4 text-blue-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">RBC Statement Jan 2024.pdf uploaded</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">2 hours ago • 156 transactions extracted</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 bg-white/60 dark:bg-gray-700/60 rounded-lg">
                          <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">Expenses Q4 2024.csv processed</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">1 day ago • All expenses categorized</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-white/60 dark:bg-gray-700/60 rounded-lg">
                          <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-purple-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">AI categorization completed</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">2 days ago • 23 receipts auto-categorized</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}



            {activeTab === 'tasks' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Tasks & Notes
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Manage client-specific tasks and notes
                    </p>
                    </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowTaskModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-medium transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <Plus className="w-4 h-4" />
                    Add Task
                  </motion.button>
                  </div>
                  
                {loadingTasks ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                      <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      Loading tasks...
                    </h4>
                  </div>
                ) : tasks.length > 0 ? (
                  <div className="space-y-4">
                    {tasks.map((task) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{task.title}</h4>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                task.priority === 'urgent' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                task.priority === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              }`}>
                                {task.priority}
                              </span>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                task.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                task.status === 'in_progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                'bg-gray-100 text-gray-700 dark:bg-black/30 dark:text-gray-400'
                              }`}>
                                {task.status.replace('_', ' ')}
                              </span>
                            </div>
                            {task.description && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{task.description}</p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                              {task.due_date && (
                                <span>Due: {formatDate(task.due_date)}</span>
                              )}
                              <span>Created: {formatDate(task.created_at)}</span>
                            </div>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => deleteTask(task.id)}
                            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
                            title="Delete task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Sparkles className="w-6 h-6 text-gray-400" />
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      No tasks yet
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Create tasks to track client-specific work
                    </p>
                  </div>
                )}
                              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-8">
                {/* Apple-style Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <MessageSquare className="w-6 h-6 text-white" />
                    </div>
                  <div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Notes & Insights
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Capture important moments and decisions
                    </p>
                  </div>
                  </div>
                  
                  {/* Apple-style Add Button */}
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowNoteModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 hover:from-blue-600 hover:via-purple-600 hover:to-blue-700 text-white rounded-2xl font-medium transition-all duration-300 flex items-center gap-3 shadow-xl hover:shadow-2xl border border-white/20"
                  >
                    <Plus className="w-5 h-5" />
                    <span className="tracking-wide">Add Note</span>
                  </motion.button>
                </div>

                {loadingNotes ? (
                  <div className="text-center py-12">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm"
                    >
                      <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    </motion.div>
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      Loading your notes...
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400">
                      Gathering insights and memories
                    </p>
                  </div>
                ) : notes.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {notes.map((note, index) => (
                      <motion.div
                        key={note.id}
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        whileHover={{ 
                          scale: 1.02, 
                          y: -4,
                          transition: { duration: 0.2 }
                        }}
                        className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-2xl rounded-3xl p-6 border border-white/30 dark:border-gray-700/30 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden"
                      >
                        {/* Gradient Background Effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        
                        {/* Note Header */}
                        <div className="relative flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h4 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {note.title}
                              </h4>
                              <span className={`px-3 py-1 text-xs font-medium rounded-full border ${
                                note.type === 'meeting' ? 'bg-blue-100/80 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800' :
                                note.type === 'call' ? 'bg-green-100/80 text-green-700 dark:bg-green-900/40 dark:text-green-300 border-green-200 dark:border-green-800' :
                                note.type === 'email' ? 'bg-purple-100/80 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800' :
                                note.type === 'document' ? 'bg-orange-100/80 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 border-orange-200 dark:border-orange-800' :
                                note.type === 'reminder' ? 'bg-red-100/80 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800' :
                                'bg-gray-100/80 text-gray-700 dark:bg-black/40 dark:text-gray-300 border-gray-200 dark:border-gray-800'
                              }`}>
                                {note.type.charAt(0).toUpperCase() + note.type.slice(1)}
                              </span>
                            </div>
                            
                            {/* Note Content */}
                            <div className="space-y-3">
                              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                                {note.content}
                              </p>
                              
                              {/* Note Footer */}
                              <div className="flex items-center justify-between pt-3 border-t border-gray-200/50 dark:border-gray-700/50">
                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                  <Calendar className="w-3 h-3" />
                                  <span>{formatDate(note.created_at)}</span>
                            </div>
                                
                                {/* Action Buttons */}
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                                    title="Edit note"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => deleteNote(note.id)}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                            title="Delete note"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-16"
                  >
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                      <MessageSquare className="w-10 h-10 text-gray-400" />
                    </div>
                    <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      No notes yet
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
                      Start capturing important insights, decisions, and memories for this client
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowNoteModal(true)}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium transition-all duration-300 flex items-center gap-3 mx-auto shadow-xl hover:shadow-2xl"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="tracking-wide">Create Your First Note</span>
                    </motion.button>
                  </motion.div>
                )}
              </div>
            )}

            {activeTab === 'timeline' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Activity Timeline
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Complete chronological activity feed
                  </p>
                </div>

                {/* Timeline Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <select className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                      <option>All activities</option>
                      <option>File uploads</option>
                      <option>Transactions</option>
                      <option>Team actions</option>
                      <option>System events</option>
                    </select>
                    <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                      <Filter className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Timeline Content */}
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 opacity-20"></div>
                  
                  <div className="space-y-6">
                    {/* Today Section */}
                    <div className="sticky top-0 z-10 bg-white/80 dark:bg-black/80 backdrop-blur-xl py-2">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Today - January 15, 2024
                  </h4>
                    </div>

                    {/* Timeline Items */}
                    <div className="space-y-6">
                      {/* File Upload Activity */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <Upload className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-blue-50/80 to-blue-100/80 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200/50 dark:border-blue-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">File Upload Completed</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">2 hours ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            <strong>RBC Statement Jan 2024.pdf</strong> was successfully uploaded and processed. 156 transactions were automatically extracted and categorized.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                              156 transactions
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by Sarah Johnson</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Reconciliation Activity */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-green-50/80 to-green-100/80 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-4 border border-green-200/50 dark:border-green-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">Reconciliation Completed</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">4 hours ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Successfully reconciled <strong>December 2024 transactions</strong>. All 142 transactions matched with bank records.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                              100% match rate
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by Mike Chen</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Team Assignment Activity */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <Users className="w-5 h-5 text-purple-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-purple-50/80 to-purple-100/80 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200/50 dark:border-purple-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">Team Assignment Updated</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">6 hours ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            <strong>Sarah Johnson</strong> was assigned as the primary bookkeeper for this client. Email notifications have been sent.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400 rounded-full">
                              Role: Bookkeeper
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by Admin</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Yesterday Section */}
                      <div className="sticky top-0 z-10 bg-white/80 dark:bg-black/80 backdrop-blur-xl py-2 mt-8">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Yesterday - January 14, 2024
                        </h4>
                      </div>

                      {/* AI Categorization Activity */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-orange-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <Sparkles className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-orange-50/80 to-orange-100/80 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl p-4 border border-orange-200/50 dark:border-orange-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">AI Categorization Completed</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">1 day ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            AI categorization completed for <strong>Q4 2024 Expenses</strong>. 89 expenses were automatically categorized with 94% confidence.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 rounded-full">
                              94% accuracy
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by AI Engine</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Report Generation Activity */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <FileText className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-emerald-50/80 to-emerald-100/80 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">GST Report Generated</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">1 day ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            <strong>GST Summary Report</strong> for Q4 2024 was generated and sent to client. Report includes $12,450 in refundable GST.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-full">
                              $12,450 refund
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by Emma Davis</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Earlier This Week */}
                      <div className="sticky top-0 z-10 bg-white/80 dark:bg-black/80 backdrop-blur-xl py-2 mt-8">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          January 12, 2024
                        </h4>
                      </div>

                      {/* Discrepancy Alert */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <AlertTriangle className="w-5 h-5 text-rose-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-rose-50/80 to-rose-100/80 dark:from-rose-900/20 dark:to-rose-800/20 rounded-xl p-4 border border-rose-200/50 dark:border-rose-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">Discrepancy Resolved</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">3 days ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Reconciliation discrepancy in <strong>Credit Card Statement</strong> was resolved. $127.50 variance was due to pending transaction processing.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                              Resolved
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by Mike Chen</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* Client Communication */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-teal-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <MessageSquare className="w-5 h-5 text-teal-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-teal-50/80 to-teal-100/80 dark:from-teal-900/20 dark:to-teal-800/20 rounded-xl p-4 border border-teal-200/50 dark:border-teal-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">Client Meeting Scheduled</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">3 days ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Quarterly review meeting scheduled with <strong>Bryan Brosler</strong> for January 18th. Agenda includes tax planning and expense optimization.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-teal-100 text-teal-700 dark:bg-teal-900/20 dark:text-teal-400 rounded-full">
                              Upcoming
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by Sarah Johnson</span>
                          </div>
                        </div>
                      </motion.div>

                      {/* System Backup */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className="relative z-10 w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-md">
                          <Archive className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-indigo-50/80 to-indigo-100/80 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-xl p-4 border border-indigo-200/50 dark:border-indigo-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-semibold text-gray-900 dark:text-white">Data Backup Completed</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">1 week ago</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Automated backup of all client data completed successfully. 47 files and 11,847 transactions backed up to secure cloud storage.
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400 rounded-full">
                              127 MB backed up
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">by System</span>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>

                {/* Load More Button */}
                <div className="text-center pt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-medium transition-all duration-300 flex items-center gap-2 mx-auto shadow-lg hover:shadow-xl"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Load More Activity
                  </motion.button>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-6">
                          <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Reports & Analytics
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    GST summaries, expense breakdowns, and exports
                  </p>
                </div>

                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                    <BarChart3 className="w-6 h-6 text-gray-400" />
                  </div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                    No reports available
                            </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Reports will be generated as data becomes available
                            </p>
                          </div>
                        </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-8">
                {/* Client Details Card */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Client Details</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Basic information and preferences</p>
                      </div>
                      </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Entity Type</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 dark:text-white">{client?.business_type || 'Not set'}</span>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowEditModal(true)}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            <Edit className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Star className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Industry</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 dark:text-white">{client?.industry || 'Not set'}</span>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowEditModal(true)}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            <Edit className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Province</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 dark:text-white">{client?.province || 'Not set'}</span>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowEditModal(true)}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            <Edit className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Globe className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Website</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {client?.website ? (
                            <a href={client.website.startsWith('http') ? client.website : `https://${client.website}`} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                              {client.website}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400">Not set</span>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowEditModal(true)}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            <Edit className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Tag className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Client ID</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium text-gray-900 dark:text-white">{client?.id?.slice(0, 8).toUpperCase() || 'N/A'}</span>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              navigator.clipboard.writeText(client?.id || '');
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            <Copy className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Assigned Team Card */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-purple-500" />
                      </div>
                        <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Assigned Team</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Manage team assignments</p>
                          </div>
                          </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <User className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Bookkeeper</span>
                        </div>
                        <div className="flex items-center gap-2 relative dropdown-container">
                          {loadingTeam ? (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                              <span className="text-gray-500 dark:text-gray-400">Loading...</span>
                            </div>
                          ) : teamMembers.length > 0 ? (
                            <>
                              <div className="flex items-center gap-2">
                                {getAssignedMember('bookkeeper') || teamMembers[0] ? (
                                  <>
                                    <img 
                                      src={getRealProfilePicture(getAssignedMember('bookkeeper')?.email || teamMembers[0]?.email || 'sarah.johnson@ledgrly.com')}
                                      alt={getAssignedMember('bookkeeper')?.full_name || getAssignedMember('bookkeeper')?.email || teamMembers[0]?.full_name || teamMembers[0]?.email}
                                      className="w-6 h-6 rounded-full border-2 border-blue-500"
                                    />
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {getAssignedMember('bookkeeper')?.full_name || 
                                       getAssignedMember('bookkeeper')?.email || 
                                       teamMembers[0]?.full_name || 
                                       teamMembers[0]?.email || 'Team Member'}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                                      <User className="w-3 h-3 text-gray-400" />
                                    </div>
                                    <span className="font-medium text-gray-500 dark:text-gray-400">
                                      Not assigned
                                    </span>
                                  </>
                                )}
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowBookkeeperDropdown(!showBookkeeperDropdown)}
                                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                              >
                                <ChevronDown className={`w-3 h-3 transition-transform ${showBookkeeperDropdown ? 'rotate-180' : ''}`} />
                              </motion.button>
                              
                              {/* Bookkeeper Dropdown */}
                              {showBookkeeperDropdown && (
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -10 }}
                                  className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
                                >
                                  <div className="py-2">
                                    {teamMembers.map((member) => (
                                      <button
                                        key={member.user_id}
                                        onClick={() => assignTeamMember('bookkeeper', member.user_id)}
                                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                                      >
                                        <img 
                                          src={getRealProfilePicture(member.email)}
                                          alt={member.full_name || member.email}
                                          className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-600"
                                        />
                                        <div className="flex-1">
                                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {member.full_name || member.email}
                                          </span>
                                          <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {member.role}
                                          </div>
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </>
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400">No team members</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Eye className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-400">Reviewer</span>
                        </div>
                        <div className="flex items-center gap-2 relative dropdown-container">
                          {loadingTeam ? (
                            <span className="text-gray-500 dark:text-gray-400">Loading...</span>
                          ) : teamMembers.length > 0 ? (
                            <>
                              <div className="flex items-center gap-2">
                                {getAssignedMember('reviewer') ? (
                                  <>
                                    <img 
                                      src={getRealProfilePicture(getAssignedMember('reviewer')?.email || 'mike.chen@ledgrly.com')}
                                      alt={getAssignedMember('reviewer')?.full_name || getAssignedMember('reviewer')?.email}
                                      className="w-6 h-6 rounded-full border-2 border-green-500"
                                    />
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {getAssignedMember('reviewer')?.full_name || getAssignedMember('reviewer')?.email}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                                      <User className="w-3 h-3 text-gray-400" />
                                    </div>
                                    <span className="font-medium text-gray-500 dark:text-gray-400">
                                      Not assigned
                                    </span>
                                  </>
                                )}
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowReviewerDropdown(!showReviewerDropdown)}
                                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                              >
                                <ChevronDown className={`w-3 h-3 transition-transform ${showReviewerDropdown ? 'rotate-180' : ''}`} />
                              </motion.button>
                              
                              {/* Reviewer Dropdown */}
                              {showReviewerDropdown && (
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -10 }}
                                  className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
                                >
                                  <div className="py-2">
                                    <button
                                      onClick={() => assignTeamMember('reviewer', '')}
                                      className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                                    >
                                      <div className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                                        <User className="w-3 h-3 text-gray-400" />
                                      </div>
                                      <div className="flex-1">
                                        <span className="text-sm text-gray-500 dark:text-gray-400">Not assigned</span>
                                      </div>
                                    </button>
                                    {teamMembers.map((member) => (
                                      <button
                                        key={member.user_id}
                                        onClick={() => assignTeamMember('reviewer', member.user_id)}
                                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                                      >
                                        <img 
                                          src={getRealProfilePicture(member.email)}
                                          alt={member.full_name || member.email}
                                          className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-600"
                                        />
                                        <div className="flex-1">
                                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {member.full_name || member.email}
                                          </span>
                                          <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {member.role}
                                          </div>
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </>
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400">No team members</span>
                          )}
                        </div>
                      </div>


                    </div>
                  </motion.div>
                </div>

                {/* Toggles + Preferences */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <Settings className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Preferences & Toggles</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Configure automation and settings</p>
                          </div>
                          </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Auto-Categorization</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">AI-powered categorization</p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative w-12 h-6 bg-blue-500 rounded-full p-1 transition-colors"
                      >
                        <motion.div
                          className="w-4 h-4 bg-white rounded-full shadow-md"
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                      </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Target className="w-4 h-4 text-purple-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Smart Matching</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Auto-match transactions</p>
                      </div>
                    </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative w-12 h-6 bg-blue-500 rounded-full p-1 transition-colors"
                      >
                        <motion.div
                          className="w-4 h-4 bg-white rounded-full shadow-md"
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">GST Registered</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Tax compliance</p>
              </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative w-12 h-6 bg-green-500 rounded-full p-1 transition-colors"
                      >
                        <motion.div
                          className="w-4 h-4 bg-white rounded-full shadow-md ml-6"
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Globe className="w-4 h-4 text-orange-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Language</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Preferred language</p>
                      </div>
                    </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">EN</span>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </motion.button>
                      </div>
                  </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Lock className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Visibility</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Client access level</p>
                      </div>
                    </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Private</span>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </motion.button>
                  </div>
                </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Bell className="w-4 h-4 text-red-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Alerts</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Notification settings</p>
              </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative w-12 h-6 bg-gray-300 rounded-full p-1 transition-colors"
                      >
                        <motion.div
                          className="w-4 h-4 bg-white rounded-full shadow-md"
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>

                {/* Notes + Documents Upload */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Documents & Notes</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Upload documents and add notes</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Upload className="w-4 h-4 text-blue-500" />
                          <span className="text-gray-600 dark:text-gray-400">Engagement Letter</span>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-3 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                        >
                          Upload
                        </motion.button>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <MessageSquare className="w-4 h-4 text-green-500" />
                          <span className="text-gray-600 dark:text-gray-400">Custom Notes</span>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-3 py-1 text-xs bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                        >
                          Add
                        </motion.button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <ExternalLink className="w-4 h-4 text-purple-500" />
                          <span className="text-gray-600 dark:text-gray-400">Client Portal</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500 dark:text-gray-400">Not linked</span>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-3 py-1 text-xs bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors"
                          >
                            Link
                          </motion.button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100/50 dark:hover:bg-gray-600/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Shield className="w-4 h-4 text-red-500" />
                          <span className="text-gray-600 dark:text-gray-400">Data Export</span>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-3 py-1 text-xs bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                        >
                          Export
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Danger Zone */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-red-50/50 dark:bg-red-900/20 backdrop-blur-xl rounded-2xl p-6 border border-red-200/50 dark:border-red-700/50"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-red-900 dark:text-red-100">Danger Zone</h3>
                      <p className="text-sm text-red-700 dark:text-red-300">Irreversible actions</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-red-100/50 dark:bg-red-800/30 rounded-lg">
                    <div>
                      <p className="font-medium text-red-900 dark:text-red-100">Delete Client</p>
                      <p className="text-sm text-red-700 dark:text-red-300">Permanently remove this client and all associated data</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Delete Client
                    </motion.button>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="bg-blue-50/50 dark:bg-blue-900/20 backdrop-blur-xl rounded-2xl p-6 border border-blue-200/50 dark:border-blue-700/50"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <Plus className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">Add New Account</h3>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Add a new bank account, credit card, or investment account</p>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddAccount}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-xl font-medium transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <Plus className="w-4 h-4" />
                    Add Account
                  </motion.button>
                </motion.div>
              </div>
            )}

            {activeTab === 'accounts' && (
              <div className="space-y-8">
                {/* Apple-style Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                  <div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Bank Accounts
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Manage client's financial accounts and reconciliation
                    </p>
                  </div>
                  </div>
                  
                  {/* Apple-style Add Button */}
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddAccount}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 hover:from-purple-600 hover:via-purple-700 hover:to-purple-800 text-white rounded-2xl font-medium transition-all duration-300 flex items-center gap-3 shadow-xl hover:shadow-2xl border border-white/20"
                  >
                    <Plus className="w-5 h-5" />
                    <span className="tracking-wide">Add Account</span>
                  </motion.button>
                </div>

                {/* Dashboard-style Mini Navigation */}
                <div className="flex justify-center mb-8">
                  <div className="flex gap-1 bg-white/70 dark:bg-black/70 backdrop-blur-xl rounded-2xl p-1.5 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                    {[
                      { id: 'all', icon: CreditCard, label: 'All Accounts' },
                      { id: 'bank', icon: Building2, label: 'Bank' },
                      { id: 'credit', icon: CreditCard, label: 'Credit' },
                      { id: 'savings', icon: PiggyBank, label: 'Savings' },
                      { id: 'investment', icon: TrendingUp, label: 'Investment' }
                    ].map(({ id, icon: Icon, label }) => (
                      <button
                        key={id}
                        onClick={() => {
                          console.log('🎯 Clicked account tab:', id);
                          setActiveAccountTab(id);
                        }}
                        className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                          activeAccountTab === id
                            ? 'bg-purple-400 text-white shadow-lg scale-105'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-gray-800/50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="hidden sm:inline">{label}</span>
                        {activeAccountTab === id && (
                          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Debug Info */}
                <div className="text-center text-xs text-gray-500 mb-4">
                  Active Tab: {activeAccountTab} | Accounts: {accounts.length}
                </div>

                {loadingAccounts ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                      <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      Loading accounts...
                    </h4>
                  </div>
                ) : accounts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {accounts.map((account, index) => (
                      <motion.div
                        key={account.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 ${
                              account.type === 'bank' ? 'bg-blue-500/10' :
                              account.type === 'credit_card' ? 'bg-purple-500/10' :
                              account.type === 'savings' ? 'bg-green-500/10' :
                              account.type === 'investment' ? 'bg-yellow-500/10' :
                              'bg-gray-500/10'
                            } rounded-lg flex items-center justify-center`}>
                              {account.type === 'bank' ? (
                                <Landmark className="w-5 h-5 text-blue-500" />
                              ) : account.type === 'credit_card' ? (
                                <CreditCard className="w-5 h-5 text-purple-500" />
                              ) : account.type === 'savings' ? (
                                <PiggyBank className="w-5 h-5 text-green-500" />
                              ) : account.type === 'investment' ? (
                                <TrendingUp className="w-5 h-5 text-yellow-500" />
                              ) : account.type === 'loan' ? (
                                <DollarSign className="w-5 h-5 text-red-500" />
                              ) : (
                                <Wallet className="w-5 h-5 text-gray-500" />
                              )}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">{account.name}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {account.bank_name} • {account.account_number}
                              </p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            account.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-700 dark:bg-black/30 dark:text-gray-400'
                          }`}>
                            {account.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Balance</span>
                            <span className={`font-semibold ${
                              account.balance < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
                            }`}>
                              {formatCurrency(account.balance)} {account.currency}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Transactions</span>
                            <span className="text-sm text-gray-900 dark:text-white">
                              {account.stats?.totalTransactions || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Reconciled</span>
                            <span className="text-sm text-green-600 dark:text-green-400">
                              {account.stats?.reconciledTransactions || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Pending</span>
                            <span className="text-sm text-orange-600 dark:text-orange-400">
                              {account.stats?.pendingTransactions || 0}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex gap-2">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleViewTransactions(account)}
                              className="flex-1 px-3 py-2 bg-purple-400 text-white text-sm rounded-lg font-medium hover:bg-purple-500 transition-colors"
                            >
                              View Transactions
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleReconcileAccount(account)}
                              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                              Reconcile
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                    {/* Add Account Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: accounts.length * 0.1 }}
                      whileHover={{ scale: 1.02, y: -2 }}
                      onClick={handleAddAccount}
                      className="bg-purple-50/80 dark:bg-purple-900/20 backdrop-blur-xl rounded-xl p-6 border-2 border-dashed border-purple-300 dark:border-purple-600 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center min-h-[200px] cursor-pointer"
                    >
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-700 rounded-full flex items-center justify-center mb-4">
                        <Plus className="w-6 h-6 text-purple-500" />
                      </div>
                      <h4 className="font-medium text-purple-900 dark:text-purple-100 mb-2">Add New Account</h4>
                      <p className="text-sm text-purple-600 dark:text-purple-400 text-center">
                        Add a new bank account, credit card, or investment account
                      </p>
                    </motion.div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                      <CreditCard className="w-6 h-6 text-gray-400" />
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      No accounts yet
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Add the client's first bank account to get started
                    </p>
                  </div>
                )}

                {/* Transaction Table with CSV Data */}
                <div className="mt-8">
                  <TransactionTable className="w-full" transactions={mockTransactions} />
                </div>
              </div>
            )}

            {/* {activeTab === 'bank-statements' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Bank Statements
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      View and manage uploaded bank statements and their transactions
                    </p>
                  </div>
                </div>

                {bankStatements.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bankStatements.map((statement, index) => (
                      <motion.div
                        key={statement.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                        onClick={() => handleBankStatementClick(statement)}
                        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                              <FileText className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {statement.filename}
                              </h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {formatDate(statement.uploaded_at)}
                              </p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            statement.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            statement.status === 'processing' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            statement.status === 'error' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                            'bg-gray-100 text-gray-700 dark:bg-black/30 dark:text-gray-400'
                          }`}>
                            {statement.status.charAt(0).toUpperCase() + statement.status.slice(1)}
                          </span>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                              {statement.total_transactions}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Reconciled</span>
                            <span className="text-sm text-green-600 dark:text-green-400">
                              {statement.reconciled_transactions}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Unreconciled</span>
                            <span className="text-sm text-orange-600 dark:text-orange-400">
                              {statement.unreconciled_transactions}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Total Amount</span>
                            <span className={`text-sm font-semibold ${
                              statement.total_amount < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
                            }`}>
                              {formatCurrency(statement.total_amount)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Transactions
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No bank statements yet
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                      Upload and process bank statements to see them here
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors flex items-center gap-2 mx-auto"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Statement
                    </motion.button>
                  </div>
                )}
              </div>
            )} */}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Edit Client Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white dark:bg-black rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <Edit className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit Client</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Update client information</p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCancel}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Client Name
                      </label>
                      <input
                        type="text"
                      value={editData.name || ''}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter client name"
                      />
                    </div>

                    <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                      value={editData.email || ''}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter email address"
                      />
                    </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={editData.phone || ''}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={editData.website || ''}
                      onChange={(e) => setEditData({ ...editData, website: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter website URL"
                    />
                </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Industry
                    </label>
                    <select
                      value={editData.industry || ''}
                      onChange={(e) => setEditData({ ...editData, industry: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select industry</option>
                      <option value="Hospitality">Hospitality</option>
                      <option value="Retail">Retail</option>
                      <option value="Technology">Technology</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Real Estate">Real Estate</option>
                      <option value="Professional Services">Professional Services</option>
                      <option value="Other">Other</option>
                    </select>
              </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Business Type
                    </label>
                    <select
                      value={editData.business_type || ''}
                      onChange={(e) => setEditData({ ...editData, business_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select business type</option>
                      <option value="Corporation">Corporation</option>
                      <option value="Partnership">Partnership</option>
                      <option value="Sole Proprietorship">Sole Proprietorship</option>
                      <option value="LLC">LLC</option>
                      <option value="Non-Profit">Non-Profit</option>
                    </select>
          </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Province
                    </label>
                    <select
                      value={editData.province || ''}
                      onChange={(e) => setEditData({ ...editData, province: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select province</option>
                      <option value="AB">Alberta</option>
                      <option value="BC">British Columbia</option>
                      <option value="MB">Manitoba</option>
                      <option value="NB">New Brunswick</option>
                      <option value="NL">Newfoundland and Labrador</option>
                      <option value="NS">Nova Scotia</option>
                      <option value="ON">Ontario</option>
                      <option value="PE">Prince Edward Island</option>
                      <option value="QC">Quebec</option>
                      <option value="SK">Saskatchewan</option>
                    </select>
        </div>
      </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Address
                  </label>
                  <textarea
                    value={editData.address || ''}
                    onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter full address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={editData.notes || ''}
                    onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Add any additional notes about this client"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Creation Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create New Task</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Add a new task for this client</p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter task description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Priority
                    </label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newTask.due_date}
                      onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Assign To
                  </label>
                  <select
                    value={newTask.assigned_to}
                    onChange={(e) => setNewTask({ ...newTask, assigned_to: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select team member</option>
                    {teamMembers.map((member) => (
                      <option key={member.user_id} value={member.user_id}>
                        {member.full_name || member.email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={createTask}
                  disabled={!newTask.title}
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                  Create Task
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Note Creation Modal */}
      <AnimatePresence>
        {showNoteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create New Note</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Add a new note for this client</p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Note Title *
                  </label>
                  <input
                    type="text"
                    value={newNote.title}
                    onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter note title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Note Type
                  </label>
                  <select
                    value={newNote.type}
                    onChange={(e) => setNewNote({ ...newNote, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="general">General</option>
                    <option value="meeting">Meeting</option>
                    <option value="call">Call</option>
                    <option value="email">Email</option>
                    <option value="document">Document</option>
                    <option value="reminder">Reminder</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Content *
                  </label>
                  <textarea
                    value={newNote.content}
                    onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter note content"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNoteModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={createNote}
                  disabled={!newNote.title || !newNote.content}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                  Create Note
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Auto-Save Indicator */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2, duration: 0.5 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full p-3 shadow-lg border border-gray-200/50 dark:border-gray-700/50 cursor-pointer group"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-3 h-3 bg-green-500 rounded-full"
          />
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            All changes saved
          </div>
        </motion.div>
      </motion.div>

      {/* Account Modal */}
      <AnimatePresence>
        {showAccountModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Account</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Enter account details</p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Name *
                  </label>
                  <input
                    type="text"
                    value={selectedAccount?.name || ''}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter account name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Type *
                  </label>
                  <select
                    value={selectedAccount?.type || 'bank'}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, type: e.target.value as Account['type'] })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="bank">Bank</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="savings">Savings</option>
                    <option value="investment">Investment</option>
                    <option value="loan">Loan</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={selectedAccount?.bank_name || ''}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, bank_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter bank name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Number *
                  </label>
                  <input
                    type="text"
                    value={selectedAccount?.account_number || ''}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, account_number: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter account number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Balance *
                  </label>
                  <input
                    type="number"
                    value={selectedAccount?.balance || ''}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, balance: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter balance"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Currency *
                  </label>
                  <input
                    type="text"
                    value={selectedAccount?.currency || ''}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, currency: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter currency"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Last Reconciled
                  </label>
                  <input
                    type="date"
                    value={selectedAccount?.last_reconciled || ''}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, last_reconciled: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter last reconciled date"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Is Active *
                  </label>
                  <select
                    value={selectedAccount?.is_active ? 'yes' : 'no'}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, is_active: e.target.value === 'yes' })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAccountModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (selectedAccount && selectedAccount.name && selectedAccount.type) {
                      createAccount({
                        name: selectedAccount.name,
                        type: selectedAccount.type,
                        bank_name: selectedAccount.bank_name || '',
                        account_number: selectedAccount.account_number || '',
                        balance: selectedAccount.balance || 0,
                        currency: selectedAccount.currency || 'CAD',
                        is_active: selectedAccount.is_active || true,
                        last_reconciled: selectedAccount.last_reconciled || ''
                      });
                    }
                  }}
                  disabled={!selectedAccount?.name || !selectedAccount?.type || isCreatingAccount}
                  className="px-6 py-2 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-lg font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreatingAccount ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                  <Plus className="w-4 h-4" />
                  Add Account
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Add Account Modal */}
      <AddAccountModal
        isOpen={showAddAccountModal}
        onClose={() => setShowAddAccountModal(false)}
        onSubmit={handleCreateAccount}
        clientId={clientId}
      />

      {/* Apple-style Transaction View Modal */}
      <AnimatePresence>
        {showTransactionView && selectedAccountForTransactions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white/95 dark:bg-black/95 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden border border-white/20 dark:border-gray-700/30"
            >
              {/* Apple-style Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedAccountForTransactions.name}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      {selectedAccountForTransactions.bank_name} • {formatCurrency(selectedAccountForTransactions.balance)}
                    </p>
                  </div>
                </div>
                
                {/* Apple-style Close Button */}
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowTransactionView(false)}
                  className="w-10 h-10 bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-700/50"
                >
                  <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </motion.button>
              </div>

              {/* Apple-style Content */}
              <div className="h-full overflow-hidden">
              <AccountTransactionView
                account={{
                  id: selectedAccountForTransactions.id,
                  name: selectedAccountForTransactions.name,
                  type: selectedAccountForTransactions.type,
                  bankBalance: selectedAccountForTransactions.balance,
                  ledgerBalance: selectedAccountForTransactions.balance,
                  syncStatus: 'synced' as const
                }}
                transactions={transactions}
                onTransactionUpdate={handleTransactionUpdate}
                onBulkCategorize={handleBulkCategorize}
                onReconcile={handleReconcile}
                onSaveToLedger={(transactions) => {
                  // Convert AccountTransactionView Transaction type to our Transaction type
                  const convertedTransactions: Transaction[] = transactions.map(t => ({
                    id: t.id,
                    account_id: selectedAccountForTransactions.id,
                    date: t.date,
                    description: t.description,
                    amount: t.amount,
                    type: t.amount < 0 ? 'debit' : 'credit',
                    category: t.category || undefined,
                    reference: t.match || undefined,
                    is_reconciled: t.reconciled || false,
                    notes: t.notes,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                  }));
                  saveToLedger(selectedAccountForTransactions.id, convertedTransactions);
                }}
              />
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bank Statement Details Modal */}
      <AnimatePresence>
        {showBankStatementDetails && selectedBankStatement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white dark:bg-black rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {selectedBankStatement.filename}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatDate(selectedBankStatement.uploaded_at)} • {selectedBankStatement.total_transactions} transactions
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowBankStatementDetails(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                        <FileText className="w-4 h-4 text-blue-500" />
                      </div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedBankStatement.total_transactions}
                    </p>
                  </div>
                  
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Reconciled</span>
                    </div>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {selectedBankStatement.reconciled_transactions}
                    </p>
                  </div>
                  
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                        <AlertCircle className="w-4 h-4 text-orange-500" />
                      </div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Unreconciled</span>
                    </div>
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                      {selectedBankStatement.unreconciled_transactions}
                    </p>
                  </div>
                  
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-purple-500" />
                      </div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Amount</span>
                    </div>
                    <p className={`text-2xl font-bold ${
                      selectedBankStatement.total_amount < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
                    }`}>
                      {formatCurrency(selectedBankStatement.total_amount)}
                    </p>
                  </div>
                </div>

                {/* Transactions Table */}
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Transactions</h4>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search transactions..."
                          className="pl-10 pr-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                      >
                        <Filter className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Date</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Description</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Category</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Amount</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedBankStatement.transactions.map((transaction) => (
                          <tr key={transaction.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                              {formatDate(transaction.date)}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                              <div className="max-w-xs truncate" title={transaction.description}>
                                {transaction.description}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-sm">
                              {transaction.category ? (
                                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs">
                                  {transaction.category}
                                </span>
                              ) : (
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">
                                  Uncategorized
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-sm">
                              <span className={`font-medium ${
                                transaction.amount < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                              }`}>
                                {formatCurrency(transaction.amount)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm">
                              {transaction.is_reconciled ? (
                                <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                  <CheckCircle className="w-3 h-3" />
                                  Reconciled
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
                                  <AlertCircle className="w-3 h-3" />
                                  Unreconciled
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Last updated: {formatDate(selectedBankStatement.uploaded_at)}
                </div>
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    onClick={() => setShowBankStatementDetails(false)}
                  >
                    Close
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                  >
                    Export Statement
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 