'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp,
  Wallet,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Receipt
} from 'lucide-react';

interface StatCard {
  id: string;
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down' | 'neutral';
  progress?: number;
  warning?: boolean;
}

interface DashboardStatsProps {
  className?: string;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ className = "" }) => {
  const stats: StatCard[] = [
    {
      id: 'cash',
      title: 'Cash on Hand',
      value: '$12,450',
      icon: Wallet,
      trend: 'neutral'
    },
    {
      id: 'tax-readiness',
      title: 'Tax-Ready',
      value: '95.6%',
      icon: ShieldCheck,
      trend: 'up',
      progress: 95.6
    },
    {
      id: 'action-items',
      title: 'Action Items',
      value: '12 Missing',
      icon: AlertCircle,
      trend: 'neutral',
      warning: true
    },
    {
      id: 'ai-insight',
      title: 'Top Expense',
      value: 'Amazon',
      icon: Sparkles,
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
              ${stat.warning 
                ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' 
                : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700'
              }
              shadow-md hover:shadow-lg
              border
              hover:ring-1 hover:ring-purple-500/20
              transition-all duration-300 ease-out
              cursor-pointer group
              flex flex-col
            `}
          >
            {/* Top Row: Icon and Indicators */}
            <div className="flex items-start justify-between mb-auto">
              <div className={`p-2 rounded-lg flex-shrink-0 ${
                stat.warning 
                  ? 'bg-amber-100 dark:bg-amber-900/40' 
                  : 'bg-gray-100 dark:bg-zinc-700/50'
              }`}>
                <stat.icon className={`w-5 h-5 ${
                  stat.warning 
                    ? 'text-amber-600 dark:text-amber-400' 
                    : 'text-gray-600 dark:text-zinc-300'
                }`} />
              </div>
              {stat.progress !== undefined && (
                <div className="relative w-8 h-8 flex-shrink-0">
                  <svg className="w-8 h-8 transform -rotate-90" viewBox="0 0 32 32">
                    <circle
                      cx="16"
                      cy="16"
                      r="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="text-gray-200 dark:text-zinc-700"
                    />
                    <circle
                      cx="16"
                      cy="16"
                      r="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeDasharray={`${(stat.progress / 100) * 87.96}, 87.96`}
                      className="text-emerald-500 dark:text-emerald-400"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}
              {stat.trend && stat.trend !== 'neutral' && !stat.progress && (
                <div className="flex items-center gap-1">
                  {getTrendIcon(stat.trend)}
                </div>
              )}
            </div>

            {/* Bottom Row: Value and Title */}
            <div className="mt-auto">
              <div className="mb-1">
                <span className={`text-xl font-semibold leading-tight ${
                  stat.warning 
                    ? 'text-amber-700 dark:text-amber-300' 
                    : 'text-gray-900 dark:text-white'
                }`}>
                  {stat.value}
                </span>
              </div>
              <p className={`text-sm font-medium leading-tight ${
                stat.warning 
                  ? 'text-amber-600 dark:text-amber-400' 
                  : 'text-gray-600 dark:text-zinc-400'
              }`}>
                {stat.title}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default DashboardStats; 