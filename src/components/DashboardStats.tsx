'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp,
  FileText,
  CheckCircle,
  Clock,
  Users,
  Upload
} from 'lucide-react';

interface StatCard {
  id: string;
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down' | 'neutral';
}

interface DashboardStatsProps {
  className?: string;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ className = "" }) => {
  const stats: StatCard[] = [
    {
      id: 'transactions',
      title: 'Transactions',
      value: '11,664',
      icon: FileText,
      trend: 'up'
    },
    {
      id: 'complete',
      title: 'Complete',
      value: '95.6%',
      icon: CheckCircle,
      trend: 'up'
    },
    {
      id: 'unreviewed',
      title: 'Unreviewed',
      value: '511',
      icon: Clock,
      trend: 'down'
    },
    {
      id: 'clients',
      title: 'Active Clients',
      value: '6',
      icon: Users,
      trend: 'neutral'
    },
    {
      id: 'uploads',
      title: 'Recent Uploads',
      value: '163',
      icon: Upload,
      trend: 'up'
    }
  ];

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

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3 text-emerald-500" />;
      case 'down':
        return <TrendingUp className="w-3 h-3 text-red-500 rotate-180" />;
      default:
        return null;
    }
  };

  return (
    <motion.div 
      className={`w-full ${className}`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex flex-wrap gap-4 justify-center">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.id}
            variants={cardVariants}
            transition={{ 
              duration: 0.4, 
              ease: "easeOut",
              delay: index * 0.1 
            }}
            whileHover={{ 
              scale: 1.02,
              transition: { duration: 0.2, ease: "easeOut" }
            }}
            className={`
              relative w-52 h-32 rounded-xl p-4
              bg-white dark:bg-zinc-800
              shadow-md hover:shadow-lg
              border border-gray-200 dark:border-zinc-700
              hover:ring-1 hover:ring-purple-500/20
              transition-all duration-300 ease-out
              cursor-pointer group
              ${index === 0 ? 'bg-gradient-to-r from-purple-500/10 to-transparent' : ''}
              ${index === stats.length - 1 ? 'bg-gradient-to-l from-purple-500/10 to-transparent' : ''}
            `}
          >
            {/* Content */}
            <div className="h-full flex flex-col justify-between">
              {/* Icon and Trend */}
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-lg bg-gray-100 dark:bg-zinc-700/50">
                  <stat.icon className="w-5 h-5 text-gray-600 dark:text-zinc-300" />
                </div>
                {stat.trend && stat.trend !== 'neutral' && (
                  <div className="flex items-center gap-1">
                    {getTrendIcon(stat.trend)}
                  </div>
                )}
              </div>

              {/* Value and Title */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {stat.value}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-600 dark:text-zinc-400">
                  {stat.title}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default DashboardStats; 