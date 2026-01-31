'use client';

import { useState } from 'react';
import CountUp from 'react-countup';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

interface CategoryItem {
  name: string;
  amount: number;
  accountCode: string;
  percentage?: number;
}

interface PnlSummaryCardProps {
  title: string;
  icon: React.ReactNode;
  total: number;
  categories: CategoryItem[];
  color: 'green' | 'red' | 'purple' | 'blue';
  isLoading?: boolean;
}

const colorClasses = {
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-green-800 dark:text-green-200',
    border: 'border-green-200 dark:border-green-700',
    icon: 'text-green-600 dark:text-green-400',
    light: 'text-green-600 dark:text-green-400',
    iconBg: 'bg-green-100 dark:bg-green-800',
    progress: 'bg-green-400'
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    text: 'text-red-800 dark:text-red-200',
    border: 'border-red-200 dark:border-red-700',
    icon: 'text-red-600 dark:text-red-400',
    light: 'text-red-600 dark:text-red-400',
    iconBg: 'bg-red-100 dark:bg-red-800',
    progress: 'bg-red-400'
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    text: 'text-purple-800 dark:text-purple-200',
    border: 'border-purple-200 dark:border-purple-700',
    icon: 'text-purple-600 dark:text-purple-400',
    light: 'text-purple-600 dark:text-purple-400',
    iconBg: 'bg-purple-100 dark:bg-purple-800',
    progress: 'bg-purple-400'
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-800 dark:text-blue-200',
    border: 'border-blue-200 dark:border-blue-700',
    icon: 'text-blue-600 dark:text-blue-400',
    light: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-100 dark:bg-blue-800',
    progress: 'bg-blue-400'
  }
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2
  }).format(Math.abs(amount));
};

const LoadingSkeleton = ({ color }: { color: string }) => (
  <div className={`${colorClasses[color as keyof typeof colorClasses].bg} rounded-3xl p-6 animate-pulse border ${colorClasses[color as keyof typeof colorClasses].border} transition-all duration-200 backdrop-blur-md shadow-lg`}>
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between items-center">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex justify-between items-center">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
        </div>
      </div>
    </div>
  </div>
);

export default function PnlSummaryCard({ 
  title, 
  icon, 
  total, 
  categories, 
  color,
  isLoading = false 
}: PnlSummaryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  
  const classes = colorClasses[color];
  const displayCategories = showAll ? categories : categories.slice(0, 3);
  const hasMoreCategories = categories.length > 3;

  if (isLoading) {
    return <LoadingSkeleton color={color} />;
  }

  return (
    <div className={`${classes.bg} rounded-3xl p-6 border ${classes.border}/30 transition-all duration-300 shadow-lg backdrop-blur-md hover:shadow-xl hover:scale-[1.01]`}>
      {/* Header - Apple Style */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 ${classes.iconBg} rounded-xl flex items-center justify-center ${classes.icon} shadow-lg`}>
            {icon}
          </div>
          <div>
            <h3 className={`text-xl font-bold tracking-tight ${classes.text}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
              {title}
            </h3>
            <p className={`text-sm ${classes.light} mt-1`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
              {categories.length} {categories.length === 1 ? 'category' : 'categories'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-2 rounded-xl hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300 hover:scale-110 ${classes.text}`}
        >
          {isExpanded ? (
            <ChevronUpIcon className="h-5 w-5" />
          ) : (
            <ChevronDownIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Category List */}
      <div className="space-y-3 mb-6">
        {displayCategories.map((category, index) => {
          const percentage = total > 0 ? (category.amount / total) * 100 : 0;
          return (
            <div key={index} className="flex justify-between items-center group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${classes.light}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                    {category.name}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full bg-white/60 dark:bg-gray-700/60 ${classes.light}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                    {category.accountCode}
                  </span>
                </div>
                {isExpanded && (
                  <div className="mt-2">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-white/30 dark:bg-gray-700/30 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${classes.progress} transition-all duration-500`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                      <span className={`text-xs ${classes.light}`}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <div className="text-right">
                <span className={`font-semibold ${classes.text}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  {formatCurrency(category.amount)}
                </span>
              </div>
            </div>
          );
        })}
        
        {hasMoreCategories && !showAll && (
          <button
            onClick={() => setShowAll(true)}
            className={`text-sm ${classes.light} hover:underline transition-colors`}
          >
            +{categories.length - 3} more categories
          </button>
        )}
        
        {showAll && hasMoreCategories && (
          <button
            onClick={() => setShowAll(false)}
            className={`text-sm ${classes.light} hover:underline transition-colors`}
          >
            Show less
          </button>
        )}
      </div>

      {/* Total - Apple Style */}
      <div className={`border-t ${classes.border}/30 pt-4`}>
        <div className="flex justify-between items-center">
          <span className={`font-bold text-lg ${classes.text}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
            Total {title}
          </span>
          <div className="text-right">
            <span className={`font-bold text-2xl ${classes.text}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
              <CountUp
                start={0}
                end={total}
                duration={1.5}
                separator=","
                prefix="$"
                decimals={2}
                decimal="."
              />
            </span>
          </div>
        </div>
      </div>

      {/* Additional Metrics (if expanded) - Apple Style */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-white/20 dark:border-gray-700/20">
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center p-3 rounded-2xl bg-white/40 dark:bg-gray-800/40">
              <p className={`text-sm ${classes.light}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Avg per Category</p>
              <p className={`font-bold ${classes.text} mt-1`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                {formatCurrency(categories.length > 0 ? total / categories.length : 0)}
              </p>
            </div>
            <div className="text-center p-3 rounded-2xl bg-white/40 dark:bg-gray-800/40">
              <p className={`text-sm ${classes.light}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Largest Category</p>
              <p className={`font-bold ${classes.text} mt-1`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                {categories.length > 0 ? formatCurrency(Math.max(...categories.map(c => c.amount))) : '$0.00'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 