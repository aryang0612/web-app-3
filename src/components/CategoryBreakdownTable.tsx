'use client';

import { useState, useMemo } from 'react';
import { ChevronUpIcon, ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface CategoryData {
  name: string;
  amount: number;
  accountCode: string;
  type: 'revenue' | 'expense';
  percentage: number;
  transactions?: number;
}

interface CategoryBreakdownTableProps {
  categories: CategoryData[];
  title: string;
  isLoading?: boolean;
}

type SortField = 'name' | 'amount' | 'accountCode' | 'percentage';
type SortDirection = 'asc' | 'desc';

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2
  }).format(Math.abs(amount));
};

const LoadingSkeleton = () => (
  <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-6 animate-pulse">
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48"></div>
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
            </div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function CategoryBreakdownTable({ 
  categories, 
  title, 
  isLoading = false 
}: CategoryBreakdownTableProps) {
  const [sortField, setSortField] = useState<SortField>('amount');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredAndSortedCategories = useMemo(() => {
    let filtered = categories.filter(category =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.accountCode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = (bValue as string).toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [categories, searchTerm, sortField, sortDirection]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? 
      <ChevronUpIcon className="h-4 w-4" /> : 
      <ChevronDownIcon className="h-4 w-4" />;
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold tracking-tight text-slate-800 dark:text-white">
          {title}
        </h3>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-slate-400 dark:text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 transition-all duration-200"
            />
          </div>
          <div className="text-sm text-slate-500 dark:text-gray-400">
            {filteredAndSortedCategories.length} of {categories.length} categories
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 dark:border-gray-700">
              <th 
                className="text-left py-3 px-4 text-slate-600 dark:text-gray-400 text-sm font-medium cursor-pointer hover:text-slate-800 dark:hover:text-gray-200 transition-colors"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center space-x-2">
                  <span>Category</span>
                  <SortIcon field="name" />
                </div>
              </th>
              <th 
                className="text-left py-3 px-4 text-slate-600 dark:text-gray-400 text-sm font-medium cursor-pointer hover:text-slate-800 dark:hover:text-gray-200 transition-colors"
                onClick={() => handleSort('accountCode')}
              >
                <div className="flex items-center space-x-2">
                  <span>Account Code</span>
                  <SortIcon field="accountCode" />
                </div>
              </th>
              <th 
                className="text-right py-3 px-4 text-slate-600 dark:text-gray-400 text-sm font-medium cursor-pointer hover:text-slate-800 dark:hover:text-gray-200 transition-colors"
                onClick={() => handleSort('amount')}
              >
                <div className="flex items-center justify-end space-x-2">
                  <span>Amount</span>
                  <SortIcon field="amount" />
                </div>
              </th>
              <th 
                className="text-right py-3 px-4 text-slate-600 dark:text-gray-400 text-sm font-medium cursor-pointer hover:text-slate-800 dark:hover:text-gray-200 transition-colors"
                onClick={() => handleSort('percentage')}
              >
                <div className="flex items-center justify-end space-x-2">
                  <span>% of Total</span>
                  <SortIcon field="percentage" />
                </div>
              </th>
              <th className="text-right py-3 px-4 text-slate-600 dark:text-gray-400 text-sm font-medium">
                Visual
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedCategories.map((category, index) => (
              <tr 
                key={index} 
                className="border-b border-slate-100 dark:border-gray-700 hover:bg-slate-50/50 dark:hover:bg-gray-700/50 transition-colors group"
              >
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      category.type === 'revenue' ? 'bg-green-400' : 'bg-red-400'
                    }`}></div>
                    <div>
                      <div className="font-medium text-slate-800 dark:text-white group-hover:text-slate-900 dark:group-hover:text-gray-100 transition-colors">
                        {category.name}
                      </div>
                      {category.transactions && (
                        <div className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                          {category.transactions} transactions
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-gray-700 text-slate-800 dark:text-gray-200">
                    {category.accountCode}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={`font-semibold ${
                    category.type === 'revenue' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {formatCurrency(category.amount)}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="font-medium text-slate-700 dark:text-gray-300">
                    {category.percentage.toFixed(1)}%
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <div className="w-24 bg-slate-200 dark:bg-gray-600 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          category.type === 'revenue' ? 'bg-green-400' : 'bg-red-400'
                        }`}
                        style={{ width: `${Math.min(category.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredAndSortedCategories.length === 0 && (
        <div className="text-center py-12">
          <div className="text-slate-400 dark:text-gray-500 mb-4">
            <MagnifyingGlassIcon className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-gray-300 mb-2">No categories found</h3>
          <p className="text-slate-500 dark:text-gray-400">
            {searchTerm ? 'Try adjusting your search terms.' : 'No categories available to display.'}
          </p>
        </div>
      )}

      {/* Summary Footer */}
      {filteredAndSortedCategories.length > 0 && (
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-gray-700 bg-slate-50/50 dark:bg-gray-700/50 rounded-xl p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-sm text-slate-600 dark:text-gray-400">Total Categories</p>
              <p className="font-semibold text-slate-800 dark:text-white">{filteredAndSortedCategories.length}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-gray-400">Total Amount</p>
              <p className="font-semibold text-slate-800 dark:text-white">
                {formatCurrency(filteredAndSortedCategories.reduce((sum, cat) => sum + cat.amount, 0))}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-gray-400">Average</p>
              <p className="font-semibold text-slate-800 dark:text-white">
                {formatCurrency(filteredAndSortedCategories.reduce((sum, cat) => sum + cat.amount, 0) / filteredAndSortedCategories.length)}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-gray-400">Largest Category</p>
              <p className="font-semibold text-slate-800 dark:text-white">
                {filteredAndSortedCategories.length > 0 ? formatCurrency(Math.max(...filteredAndSortedCategories.map(c => c.amount))) : '$0.00'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 