'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../lib/hooks/useProfile';
import NavigationBar from '../../components/NavigationBar';
import SmartSearchBar from '../../components/SmartSearchBar';
import SearchResults from '../../components/SearchResults';
import DashboardStats from '../../components/DashboardStats';
import DashboardHeader from '../../components/DashboardHeader';
import ClientOverview from '../../components/ClientOverview';
import AccountsOverview from '../../components/AccountsOverview';
import TasksAndActions from '../../components/TasksAndActions';
import ClientCreationModal from '../../components/ClientCreationModal';
import AnimatedFileUploader from '../../components/AnimatedFileUploader';
import ShopifyPayoutModal from '../../components/ShopifyPayoutModal';
import demoClients from '../../demoClients';
import { 
  Search,
  TrendingUp,
  Users, 
  FileText, 
  DollarSign,
  CheckCircle,
  Activity,
  Zap,
  Target,
  Award,
  Clock,
  Upload,
  FolderOpen,
  CheckSquare,
  AlertCircle,
  BarChart3,
  Settings,
  Plus,
  MoreHorizontal,
  Eye,
  Download,
  Trash2,
  Edit,
  Calendar,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Filter,
  Home,
  Building2,
  Receipt,
  ClipboardList,
  FolderPlus,
  Sparkles,
  FileCheck,
  AlertTriangle
} from 'lucide-react';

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
  profilePicture?: string;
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

type TabType = 'Dashboard' | 'Accounts' | 'Transactions' | 'Tasks' | 'Uploads';

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, session } = useAuth();
  const { profile } = useProfile();
  const [activeTab, setActiveTab] = useState<TabType>('Dashboard');
  const [clients, setClients] = useState<Client[]>([]);
  const [systemStats, setSystemStats] = useState<any>({});
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showShopifyModal, setShowShopifyModal] = useState(false);
  
  // Debug logging
  console.log('🔍 Dashboard: showClientModal state:', showClientModal);
  console.log('🔍 Dashboard: Current activeTab:', activeTab);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showDetailDrawer, setShowDetailDrawer] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Handle URL parameters for tab selection
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    console.log('🔍 Dashboard: URL tab parameter:', tabParam);
    console.log('🔍 Dashboard: All search params:', Object.fromEntries(searchParams.entries()));
    if (tabParam) {
      const normalizedTab = tabParam.charAt(0).toUpperCase() + tabParam.slice(1).toLowerCase();
      console.log('🔍 Dashboard: Normalized tab:', normalizedTab);
      if (['Dashboard', 'Accounts', 'Transactions', 'Tasks', 'Uploads'].includes(normalizedTab)) {
        console.log('🔍 Dashboard: Setting active tab to:', normalizedTab);
        setActiveTab(normalizedTab as TabType);
      }
    }
  }, [searchParams]);

  // Log when activeTab changes
  useEffect(() => {
    console.log('🔍 Dashboard: activeTab changed to:', activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (user) {
    loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Hard coded demo client data using new client logos
      const enrichedClients: Client[] = demoClients.map((client, index) => {
        // Generate realistic data based on industry
        const getIndustryData = (industry: string) => {
          switch (industry) {
            case 'Accounting':
              return {
                email: 'info@bealandharlow.com',
                phone: '(416) 555-0156',
                website: 'https://bealandharlow.com',
                address: '789 Bay Street, Toronto, ON M5G 2N7',
                business_type: 'Partnership',
                province: 'Ontario',
                notes: 'Small business specializing in professional services',
                totalFiles: 32,
                totalTransactions: 2156,
                reconciledTransactions: 2089,
                totalAmount: 489750.00,
                bankName: 'RBC'
              };
            case 'Music Streaming':
              return {
                email: 'hello@sangeetic.com',
                phone: '(647) 555-0287',
                website: 'https://sangeetic.com',
                address: '123 Queen Street W, Toronto, ON M5H 2M9',
                business_type: 'Corporation',
                province: 'Ontario',
                notes: 'Innovative music streaming platform with Canadian focus',
                totalFiles: 18,
                totalTransactions: 892,
                reconciledTransactions: 856,
                totalAmount: 145690.50,
                bankName: 'TD'
              };
            case 'Real Estate':
              if (client.name === 'Aldenaire') {
                return {
                  email: 'contact@aldenaire.ca',
                  phone: '(604) 555-0934',
                  website: 'https://aldenaire.ca',
                  address: '456 Granville Street, Vancouver, BC V6C 1V5',
                  business_type: 'Corporation',
                  province: 'British Columbia',
                  notes: 'Boutique real estate agency serving Greater Vancouver',
                  totalFiles: 24,
                  totalTransactions: 1456,
                  reconciledTransactions: 1398,
                  totalAmount: 785600.75,
                  bankName: 'CIBC'
                };
              } else {
                return {
                  email: 'info@westportestates.com',
                  phone: '(604) 555-0512',
                  website: 'https://westportestates.com',
                  address: '789 West Hastings Street, Vancouver, BC V6C 1C6',
                  business_type: 'Corporation',
                  province: 'British Columbia',
                  notes: 'Luxury real estate specialists in California and BC',
                  totalFiles: 41,
                  totalTransactions: 2789,
                  reconciledTransactions: 2634,
                  totalAmount: 1850000.00,
                  bankName: 'BMO'
                };
              }
            case 'Automotive':
              return {
                email: 'service@sparxmotors.ca',
                phone: '(905) 555-0731',
                website: 'https://sparxmotors.ca',
                address: '321 Industrial Road, Mississauga, ON L5T 1X2',
                business_type: 'Corporation',
                province: 'Ontario',
                notes: 'Family-owned automotive service center since 1975',
                totalFiles: 36,
                totalTransactions: 3124,
                reconciledTransactions: 2987,
                totalAmount: 567890.25,
                bankName: 'Scotia'
              };
            case 'Barber Shop':
              return {
                email: 'fred@haircutsbyfred.ca',
                phone: '(416) 555-0298',
                website: 'https://haircutsbyfred.ca',
                address: '567 College Street, Toronto, ON M6G 1A8',
                business_type: 'Sole Proprietorship',
                province: 'Ontario',
                notes: 'Traditional barber shop with modern style',
                totalFiles: 12,
                totalTransactions: 1247,
                reconciledTransactions: 1189,
                totalAmount: 89450.00,
                bankName: 'National Bank'
              };
            case 'Technology':
              return {
                email: 'info@broslerconsulting.com',
                phone: '+1 (416) 555-0123',
                website: 'https://broslerconsulting.com',
                address: '123 Bay Street, Suite 1000',
                business_type: 'Corporation',
                province: 'Ontario',
                notes: 'High-value technology consulting client. Specializes in AI and machine learning solutions.',
                totalFiles: 47,
                totalTransactions: 11847,
                reconciledTransactions: 11336,
                totalAmount: 2470000,
                bankName: 'Royal Bank of Canada'
              };
            default:
              return {
                email: 'info@example.com',
                phone: '(416) 555-0000',
                website: 'https://broslerconsulting.com',
                address: '123 Main Street, Toronto, ON M5V 1A1',
                business_type: 'Corporation',
                province: 'Ontario',
                notes: 'General business client',
                totalFiles: 20,
                totalTransactions: 1500,
                reconciledTransactions: 1400,
                totalAmount: 350000.00,
                bankName: 'RBC'
              };
          }
        };

        const industryData = getIndustryData(client.industry);
        const baseDate = new Date('2023-06-01');
        const createdDate = new Date(baseDate.getTime() + (index * 30 * 24 * 60 * 60 * 1000));
        const lastActivity = new Date(createdDate.getTime() + (90 * 24 * 60 * 60 * 1000));

        return {
          id: `client-${index + 1}`,
          name: client.name,
          email: industryData.email,
          phone: industryData.phone,
          website: industryData.website,
          address: industryData.address,
          industry: client.industry,
          business_type: industryData.business_type,
          province: industryData.province,
          status: 'active' as const,
          notes: industryData.notes,
          created_at: createdDate.toISOString(),
          updated_at: lastActivity.toISOString(),
          profilePicture: client.logo,
          stats: {
            totalFiles: industryData.totalFiles,
            totalTransactions: industryData.totalTransactions,
            reconciledTransactions: industryData.reconciledTransactions,
            totalAmount: industryData.totalAmount,
            lastActivity: lastActivity.toISOString(),
            reconciliationRate: Math.round((industryData.reconciledTransactions / industryData.totalTransactions) * 100 * 10) / 10
          },
          accounts: [
            { 
              id: `acc-${index * 2 + 1}`, 
              name: 'Business Chequing', 
              type: 'asset', 
              bank_name: industryData.bankName, 
              is_active: true 
            },
            { 
              id: `acc-${index * 2 + 2}`, 
              name: 'Business Credit Card', 
              type: 'liability', 
              bank_name: industryData.bankName, 
              is_active: true 
            }
          ]
        };
      });

      // Simulate API delay
      setTimeout(() => {
        setClients(enrichedClients);
        setSystemStats(getSystemStats(enrichedClients));
        setRecentActivity(getRecentActivity(enrichedClients));
        setIsLoading(false);
      }, 500);
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard data');
      setIsLoading(false);
    }
  };

  const getSystemStats = (clientData: Client[] = clients) => {
    const totalClients = clientData.length;
    const totalFiles = clientData.reduce((sum, c) => sum + c.stats.totalFiles, 0);
    const totalTransactions = clientData.reduce((sum, c) => sum + c.stats.totalTransactions, 0);
    const totalSpend = clientData.reduce((sum, c) => sum + c.stats.totalAmount, 0);
    const totalIncome = clientData.reduce((sum, c) => sum + (c.stats.totalAmount > 0 ? c.stats.totalAmount : 0), 0);
    const totalReconciled = clientData.reduce((sum, c) => sum + c.stats.reconciledTransactions, 0);
    const reconciliationRate = totalTransactions > 0 ? (totalReconciled / totalTransactions) * 100 : 0;
    
    return {
      totalClients,
      totalFiles,
      totalTransactions,
      totalSpend,
      totalIncome,
      totalReconciled,
      reconciliationRate
    };
  };

  const getRecentActivity = (clientData: Client[] = clients) => {
    // SMB milestones - no firm-facing names
    const activities = [
      {
        id: 'act-1',
        type: 'ai_categorization',
        description: 'AI auto-categorized 156 transactions from Shopify',
        status: 'success',
        timestamp: '2024-03-15T09:15:00Z',
        icon: Sparkles
      },
      {
        id: 'act-2',
        type: 'report_generated',
        description: 'Profit & Loss report for January is ready to view',
        status: 'ready',
        timestamp: '2024-03-14T15:20:00Z',
        icon: FileCheck
      },
      {
        id: 'act-3',
        type: 'duplicate_detected',
        description: 'Detected a potential duplicate payment to Adobe Systems',
        status: 'warning',
        timestamp: '2024-03-12T13:20:00Z',
        icon: AlertTriangle
      }
    ];
    
    // Return activities sorted by timestamp (most recent first)
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const handleClientClick = (client: Client) => {
    router.push(`/clients/${client.id}`);
  };

  const handleUploadClick = (client: Client) => {
    router.push(`/pdf-upload?clientId=${client.id}`);
  };

  const handleSettingsClick = (client: Client) => {
    router.push(`/clients/${client.id}?tab=settings`);
  };

  const handleAnalyticsClick = (client: Client) => {
    router.push(`/clients/${client.id}?tab=analytics`);
  };

  const handleSwitchClient = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setSelectedClient(client);
    }
  };

  const handleViewFullLedger = () => {
    if (selectedClient) {
      router.push(`/clients/${selectedClient.id}?tab=ledger`);
    }
  };

  const handleJumpToReconciliation = () => {
    if (selectedClient) {
      router.push(`/clients/${selectedClient.id}?tab=reconciliation`);
    }
  };

  const handleJumpToFullPage = () => {
    if (selectedClient) {
      router.push(`/clients/${selectedClient.id}`);
    }
  };

  const handleCreateClient = async (clientData: any) => {
    try {
      console.log('🔍 Dashboard: handleCreateClient called');
      console.log('🔍 Dashboard: Client data:', clientData);
      
      const token = session?.access_token;
      console.log('🔍 Dashboard: Session available:', !!session);
      console.log('🔍 Dashboard: Token available:', !!token);
      console.log('🔍 Dashboard: Token length:', token?.length || 0);
      console.log('🔍 Dashboard: User email:', user?.email);
      
      if (!token) {
        console.error('❌ Dashboard: No access token');
        throw new Error('Authentication required');
      }

      console.log('✅ Dashboard: Access token available');
      console.log('🔍 Dashboard: Making API request to /api/clients/create');

      const response = await fetch('/api/clients/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      console.log('🔍 Dashboard: API response status:', response.status);
      console.log('🔍 Dashboard: API response headers:', Object.fromEntries(response.headers.entries()));

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Dashboard: Client created successfully:', data.client);
        await loadDashboardData(); // Reload the dashboard data
      } else {
        let errorData;
        let errorText;
        
        try {
          errorText = await response.text();
          console.log('🔍 Dashboard: Raw error response text:', errorText);
          
          if (errorText && errorText.trim()) {
            try {
              errorData = JSON.parse(errorText);
              console.log('🔍 Dashboard: Parsed error data:', errorData);
            } catch (jsonParseError) {
              console.log('🔍 Dashboard: Failed to parse as JSON, treating as text');
              errorData = { error: 'API Error', details: errorText };
            }
          } else {
            console.log('🔍 Dashboard: Empty response body');
            errorData = { error: 'Empty response from server' };
          }
        } catch (textParseError) {
          console.error('❌ Dashboard: Failed to read response text:', textParseError);
          errorData = { error: 'Failed to read response' };
        }
        
        console.error('❌ Dashboard: API error response:', errorData);
        throw new Error(errorData.error || errorData.details || `HTTP ${response.status}: Failed to create client`);
      }
    } catch (error) {
      console.error('❌ Dashboard: handleCreateClient failed:', error);
      throw error;
    }
  };

  const getUserName = () => {
    // Generic name for B2C demo
    return 'Luke';
  };

  if (isLoading) {
    return (
      <>
        <NavigationBar activeSection="dashboard" />
        <div 
          className="min-h-screen flex items-center justify-center"
          style={{ backgroundColor: 'var(--theme-bg-primary)' }}
        >
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <NavigationBar activeSection="dashboard" />
        <div 
          className="min-h-screen flex items-center justify-center"
          style={{ backgroundColor: 'var(--theme-bg-primary)' }}
        >
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Error</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
            <button
              onClick={loadDashboardData}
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
      <main 
        className="min-h-screen"
        style={{ backgroundColor: 'var(--theme-bg-primary)' }}
      >
        
        {/* TOP SECTION - Welcome & Search */}
        <div className="pt-24 pb-12 px-6">
          <div className="max-w-5xl mx-auto">
            {/* Dynamic Welcome Header */}
            <DashboardHeader 
              userName={getUserName()}
              unreviewedCount={systemStats.totalTransactions ? 
                systemStats.totalTransactions - systemStats.totalReconciled : 0
              }
              className="mb-8"
            />

            {/* Agentic Search Bar - Below subtitle */}
            <div className="flex justify-center w-full mb-8">
              <SmartSearchBar 
                placeholder="Ask me anything about your finances... ⌘K"
                onSearch={(query) => setSearchQuery(query)}
                className="w-full max-w-4xl"
                onShowShopifyModal={() => setShowShopifyModal(true)}
              />
            </div>
          </div>
        </div>

        {/* MINI NAVIGATION BAR */}
        <div className="flex justify-center mb-8">
          <div 
            className="flex gap-1 backdrop-blur-xl rounded-2xl p-1.5 shadow-lg border"
            style={{ 
              backgroundColor: 'var(--theme-bg-primary)',
              borderColor: 'var(--theme-border)'
            }}
          >
            {[
              { id: 'Dashboard', icon: Home, label: 'Dashboard' },
              { id: 'Accounts', icon: FolderOpen, label: 'Accounts' },
              { id: 'Transactions', icon: ClipboardList, label: 'Transactions' },
              { id: 'Tasks', icon: CheckSquare, label: 'Tasks' },
              { id: 'Uploads', icon: Upload, label: 'Uploads' }
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as TabType)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl font-light text-sm transition-all duration-200 ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-teal-400 via-teal-500 to-teal-600 text-green-800 shadow-lg scale-105 shadow-teal-500/30'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
                style={activeTab !== id ? {
                  background: 'linear-gradient(45deg, rgba(20, 184, 166, 0.1), rgba(45, 212, 191, 0.1), rgba(94, 234, 212, 0.1))',
                  color: 'var(--theme-text-primary)',
                  transition: 'all 0.2s ease'
                } : {}}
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

        {/* SECTION CONTENT */}
        <div className="max-w-7xl mx-auto px-6 pb-12">
          {activeTab === 'Dashboard' && (
            <div className="space-y-8 animate-fade-in">
              {/* Dashboard Stats Cards */}
              <DashboardStats className="mb-8" />

              {/* Recent Activity */}
              <div 
            className="backdrop-blur-xl rounded-2xl p-6 border shadow-lg"
            style={{ 
              backgroundColor: 'var(--theme-bg-primary)',
              borderColor: 'var(--theme-border)'
            }}
          >
                <div className="flex items-center justify-between mb-6">
                  <h3 
                    className="text-xl font-light text-gray-900 dark:text-white"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    Recent Activity
                  </h3>
                  <button 
                    className="text-sm text-blue-500 hover:text-blue-600 transition-colors font-light"
                    style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => {
                    const getStatusColor = (status: string) => {
                      switch (status) {
                        case 'success':
                          return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
                        case 'ready':
                          return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
                        case 'warning':
                          return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
                        default:
                          return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
                      }
                    };

                    const getStatusLabel = (status: string) => {
                      switch (status) {
                        case 'success':
                          return 'Success';
                        case 'ready':
                          return 'Ready';
                        case 'warning':
                          return 'Warning';
                        default:
                          return 'Info';
                      }
                    };

                    const getIconColor = (status: string) => {
                      switch (status) {
                        case 'success':
                          return 'text-emerald-500';
                        case 'ready':
                          return 'text-blue-500';
                        case 'warning':
                          return 'text-amber-500';
                        default:
                          return 'text-gray-500';
                      }
                    };

                    return (
                      <div
                        key={activity.id}
                        className="flex items-center gap-4 p-4 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <div className={`w-10 h-10 ${getStatusColor(activity.status)} rounded-lg flex items-center justify-center`}>
                          <activity.icon className={`w-5 h-5 ${getIconColor(activity.status)}`} />
                        </div>
                        <div className="flex-1">
                          <div 
                            className="font-light text-gray-900 dark:text-white"
                            style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                          >
                            {activity.description}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span 
                              className={`text-xs px-2 py-0.5 rounded-full font-light ${getStatusColor(activity.status)}`}
                              style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                            >
                              {getStatusLabel(activity.status)}
                            </span>
                            <span 
                              className="text-xs text-gray-500 dark:text-gray-400 font-light"
                              style={{ fontFamily: '-apple-system, "SF Pro Display", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                            >
                              {new Date(activity.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Accounts' && (
            <div className="animate-fade-in">
              <AccountsOverview
                accounts={[
                  {
                    id: 'acc-rbc-001',
                    name: 'Business Chequing',
                    type: 'bank',
                    bank_name: 'RBC',
                    account_number: '1234',
                    is_active: true,
                    balance: 12450.00
                  },
                  {
                    id: 'acc-td-001',
                    name: 'Business Savings',
                    type: 'savings',
                    bank_name: 'TD Canada Trust',
                    account_number: '5678',
                    is_active: true,
                    balance: 35000.00
                  },
                  {
                    id: 'acc-cc-001',
                    name: 'Business Credit Card',
                    type: 'credit_card',
                    bank_name: 'RBC',
                    account_number: '9012',
                    is_active: true,
                    balance: -2340.50
                  },
                  {
                    id: 'acc-cc-002',
                    name: 'Business Credit Card',
                    type: 'credit_card',
                    bank_name: 'TD Canada Trust',
                    account_number: '3456',
                    is_active: true,
                    balance: -1890.25
                  }
                ]}
                onAddAccount={() => {
                  console.log('🔍 Dashboard: Add Account button clicked');
                  setShowClientModal(true);
                }}
              />
            </div>
          )}

          {activeTab === 'Transactions' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Transaction Overview
                </h2>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                    <Filter className="w-5 h-5" />
                  </button>
                  <button className="px-4 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors">
                    Export
                      </button>
                    </div>
                  </div>

                              <div 
                  className="backdrop-blur-xl rounded-2xl border shadow-lg overflow-hidden"
                  style={{ 
                    backgroundColor: 'var(--theme-bg-primary)',
                    borderColor: 'var(--theme-border)'
                  }}
                >
                <div className="p-6">
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Activity className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No transactions yet
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                      Upload files to see transactions here
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Tasks' && (
            <div className="animate-fade-in">
              <TasksAndActions />
            </div>
          )}

          {activeTab === 'Uploads' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Reconcile & Upload
                </h2>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Drag, drop, and watch the magic happen
                </div>
              </div>

              <AnimatedFileUploader
                onFileUpload={(files) => {
                  console.log('Files uploaded:', files);
                  // Here you would typically process the files
                  // For now, just log them
                }}
                onComplete={() => {
                  console.log('Upload sequence complete');
                  // Optionally redirect to transactions or show success message
                }}
                acceptedFileTypes={['.csv', '.pdf', '.xlsx', '.xls']}
                maxFileSize={25}
                className="max-w-4xl mx-auto"
              />
            </div>
          )}
          </div>

        {/* Client Creation Modal */}
        <ClientCreationModal
                isOpen={showClientModal}
          onClose={() => {
            console.log('🔍 Dashboard: Modal closing');
                  setShowClientModal(false);
                }}
          onCreateClient={handleCreateClient}
              />

        {/* Shopify Payout Modal */}
        <ShopifyPayoutModal
          isOpen={showShopifyModal}
          onClose={() => setShowShopifyModal(false)}
        />
        
        {/* Debug info */}
        {showClientModal && (
          <div className="fixed top-4 right-4 bg-red-500 text-white p-2 rounded z-50">
            Modal is open!
          </div>
            )}
      </main>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
      `}</style>
    </>
  );
} 