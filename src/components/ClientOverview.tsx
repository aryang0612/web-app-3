'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  MoreHorizontal,
  Eye,
  FileText,
  Receipt,
  Building2,
  Mail,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  Phone,
  Globe,
  MapPin,
  Briefcase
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

interface ClientOverviewProps {
  clients: Client[];
  onClientClick: (client: Client) => void;
  onAddClient: () => void;
  className?: string;
}

const ClientOverview: React.FC<ClientOverviewProps> = ({ 
  clients, 
  onClientClick, 
  onAddClient,
  className = "" 
}) => {
  const getClientStatus = (client: Client) => {
    if (client.status === 'archived') return { status: 'archived', label: 'Archived', color: 'gray' };
    if (client.status === 'inactive') return { status: 'inactive', label: 'Inactive', color: 'gray' };
    
    const totalTransactions = client.stats.totalTransactions;
    const reconciledTransactions = client.stats.reconciledTransactions;
    
    if (totalTransactions === 0) return { status: 'no-activity', label: 'No Activity', color: 'gray' };
    if (reconciledTransactions === totalTransactions) return { status: 'complete', label: 'Complete', color: 'green' };
    if (reconciledTransactions > 0) return { status: 'in-progress', label: 'In Progress', color: 'yellow' };
    return { status: 'pending', label: 'Pending', color: 'red' };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'archived':
        return <Building2 className="w-4 h-4 text-gray-400" />;
      default:
        return <Building2 className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'pending':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'archived':
      case 'inactive':
      case 'no-activity':
        return 'bg-gray-100 text-gray-800 dark:bg-black/30 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-black/30 dark:text-gray-400';
    }
  };

  const getClientAvatar = (client: Client) => {
    const initials = client.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    if (client.profilePicture) {
      return (
        <motion.div 
          className="relative w-12 h-12 rounded-xl overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-300"
          whileHover={{
            scale: 1.1,
            rotate: [0, 2, -2, 0],
            transition: { duration: 0.3 }
          }}
        >
          <img
            src={client.profilePicture}
            alt={`${client.name} logo`}
            className="w-full h-full object-cover"
          />
          
          {/* Hover overlay */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            initial={false}
          />
          
          {/* Glow effect on hover */}
          <motion.div
            className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0, 0.3, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </motion.div>
      );
    }

    return (
      <motion.div 
        className="relative w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg group-hover:shadow-xl transition-all duration-300"
        whileHover={{
          scale: 1.1,
          rotate: [0, 5, -5, 0],
          transition: { duration: 0.3 }
        }}
      >
        {/* Animated gradient border */}
        <motion.div
          className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          animate={{
            background: [
              "linear-gradient(45deg, #3b82f6, #8b5cf6, #ec4899)",
              "linear-gradient(45deg, #ec4899, #3b82f6, #8b5cf6)",
              "linear-gradient(45deg, #8b5cf6, #ec4899, #3b82f6)"
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Inner content */}
        <div className="relative z-10">
          {initials}
        </div>
        
        {/* Glow effect on hover */}
        <motion.div
          className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0, 0.5, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </motion.div>
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 20, 
      scale: 0.95 
    },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Client Overview
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your clients and their financial data
          </p>
        </div>
        <motion.button
          whileHover={{ 
            scale: 1.05,
            y: -2,
            transition: { 
              type: "spring", 
              stiffness: 400, 
              damping: 10 
            }
          }}
          whileTap={{ 
            scale: 0.95,
            y: 0,
            transition: { 
              type: "spring", 
              stiffness: 400, 
              damping: 10 
            }
          }}
          onClick={onAddClient}
          className="relative group px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 hover:from-blue-600 hover:via-purple-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 flex items-center gap-3 shadow-xl hover:shadow-2xl border border-blue-400/20 hover:border-blue-300/30 overflow-hidden"
        >
          {/* Animated background gradient */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-blue-400/20"
            animate={{
              x: ["0%", "100%"],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          {/* Icon with pulse animation */}
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Plus className="w-5 h-5" />
          </motion.div>
          
          <span className="relative z-10">Add New Client</span>
        </motion.button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          variants={cardVariants}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Clients</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{clients.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Clients</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {clients.filter(c => c.status === 'active').length}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Files</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {clients.reduce((sum, c) => sum + c.stats.totalFiles, 0)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Receipt className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {clients.reduce((sum, c) => sum + c.stats.totalTransactions, 0)}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Client Cards */}
      {clients.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-12 text-center border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
        >
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No clients yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Create your first client to get started with financial management
          </p>
          <button
            onClick={onAddClient}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 text-white rounded-xl font-medium hover:from-blue-600 hover:via-purple-600 hover:to-blue-700 transition-all duration-300"
          >
            Add Your First Client
          </button>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {clients.map((client) => {
            const status = getClientStatus(client);
            return (
              <motion.div
                key={client.id}
                variants={cardVariants}
                whileHover={{ 
                  y: -4,
                  scale: 1.02,
                  transition: { 
                    type: "spring", 
                    stiffness: 400, 
                    damping: 10 
                  }
                }}
                className="group bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden relative"
                onClick={() => onClientClick(client)}
              >
                {/* Gradient overlay on hover */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={false}
                />

                {/* Header */}
                <div className="flex items-start justify-between mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    {getClientAvatar(client)}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {client.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusIcon(status.status)}
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-md ${getStatusColor(status.status)}`}>
                          {status.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Client Info */}
                <div className="space-y-3 mb-4 relative z-10">
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="w-4 h-4" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.website && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Globe className="w-4 h-4" />
                      <span className="truncate">{client.website}</span>
                    </div>
                  )}
                  {client.industry && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Briefcase className="w-4 h-4" />
                      <span>{client.industry}</span>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4 relative z-10">
                  <div className="text-center p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Files</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {client.stats.totalFiles}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Transactions</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {client.stats.totalTransactions}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 relative z-10">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Created {formatDate(client.created_at)}</span>
                  </div>
                  {client.stats.lastActivity && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Active {formatDate(client.stats.lastActivity)}</span>
                    </div>
                  )}
                </div>

                {/* Hover effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={false}
                />
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};

export default ClientOverview; 