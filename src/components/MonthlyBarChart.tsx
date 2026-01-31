'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { ChartBarIcon, TableCellsIcon } from '@heroicons/react/24/outline';

interface MonthlyData {
  month: string;
  revenue: number;
  expenses: number;
  netProfit: number;
}

interface MonthlyBarChartProps {
  data: MonthlyData[];
  isLoading?: boolean;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const generateSampleData = (): MonthlyData[] => [
  { month: 'Jan', revenue: 12000, expenses: 8000, netProfit: 4000 },
  { month: 'Feb', revenue: 15000, expenses: 9000, netProfit: 6000 },
  { month: 'Mar', revenue: 18000, expenses: 11000, netProfit: 7000 },
  { month: 'Apr', revenue: 14000, expenses: 10000, netProfit: 4000 },
  { month: 'May', revenue: 20000, expenses: 12000, netProfit: 8000 },
  { month: 'Jun', revenue: 22000, expenses: 13000, netProfit: 9000 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl p-5 shadow-2xl border border-white/30 dark:border-gray-700/30">
        <p className="font-bold text-slate-800 dark:text-white mb-3 text-center" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
          {label} 2024
        </p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between space-x-6">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-3 h-3 rounded-full shadow-lg"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-sm text-slate-600 dark:text-gray-400 capitalize" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                  {entry.dataKey}
                </span>
              </div>
              <span className="font-semibold text-slate-800 dark:text-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function MonthlyBarChart({ data, isLoading = false }: MonthlyBarChartProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  
  // Use provided data or fallback to sample data
  const chartData = data?.length > 0 ? data : generateSampleData();

  if (isLoading) {
    return (
      <div className="w-full h-80 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 dark:border-purple-400 mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-gray-400">Loading chart data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Chart/Table Toggle - Apple Style */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
          Monthly Performance
        </h3>
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl p-2 border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="flex space-x-1">
            <button
              onClick={() => setViewMode('chart')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                viewMode === 'chart'
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25 scale-105'
                  : 'text-slate-600 dark:text-gray-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-white/50 dark:hover:bg-gray-700/50'
              }`}
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}
            >
              <ChartBarIcon className="h-4 w-4" />
              <span>Chart</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                viewMode === 'table'
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25 scale-105'
                  : 'text-slate-600 dark:text-gray-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-white/50 dark:hover:bg-gray-700/50'
              }`}
              style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}
            >
              <TableCellsIcon className="h-4 w-4" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chart View - Apple Style */}
      {viewMode === 'chart' ? (
        <div className="h-80 p-4 bg-gradient-to-br from-white/50 to-gray-50/50 dark:from-gray-800/30 dark:to-black/30 rounded-2xl backdrop-blur-md">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              barCategoryGap="30%"
            >
              <CartesianGrid 
                strokeDasharray="2 2" 
                stroke="#e1e5e9" 
                className="dark:opacity-20"
                strokeWidth={1}
              />
              <XAxis 
                dataKey="month" 
                tick={{ 
                  fill: '#64748b', 
                  fontSize: 12,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif'
                }}
                axisLine={{ stroke: '#e1e5e9', strokeWidth: 1 }}
                tickLine={{ stroke: '#e1e5e9', strokeWidth: 1 }}
                className="dark:opacity-60"
              />
              <YAxis 
                tick={{ 
                  fill: '#64748b', 
                  fontSize: 11,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif'
                }}
                axisLine={{ stroke: '#e1e5e9', strokeWidth: 1 }}
                tickLine={{ stroke: '#e1e5e9', strokeWidth: 1 }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                className="dark:opacity-60"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '20px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif'
                }}
                iconType="circle"
              />
              <Bar 
                dataKey="revenue" 
                fill="url(#revenueGradient)"
                name="Revenue"
                radius={[6, 6, 0, 0]}
                strokeWidth={0}
              />
              <Bar 
                dataKey="expenses" 
                fill="url(#expensesGradient)"
                name="Expenses"
                radius={[6, 6, 0, 0]}
                strokeWidth={0}
              />
              <Bar 
                dataKey="netProfit" 
                fill="url(#profitGradient)"
                name="Net Profit"
                radius={[6, 6, 0, 0]}
                strokeWidth={0}
              />
              
              {/* Apple-style gradients */}
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.7}/>
                </linearGradient>
                <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f87171" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0.7}/>
                </linearGradient>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        /* Table View - Apple Style */
        <div className="overflow-hidden rounded-2xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-gray-700/50 bg-gradient-to-r from-slate-50/50 to-gray-100/50 dark:from-gray-800/50 dark:to-black/50">
                  <th className="text-left py-4 px-6 text-slate-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wide" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Month</th>
                  <th className="text-right py-4 px-6 text-slate-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wide" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Revenue</th>
                  <th className="text-right py-4 px-6 text-slate-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wide" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Expenses</th>
                  <th className="text-right py-4 px-6 text-slate-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wide" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Net Profit</th>
                  <th className="text-right py-4 px-6 text-slate-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wide" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>Margin</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((item, index) => {
                  const margin = item.revenue > 0 ? (item.netProfit / item.revenue) * 100 : 0;
                  return (
                    <tr key={index} className="border-b border-slate-100/50 dark:border-gray-700/50 hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 dark:hover:from-blue-900/10 dark:hover:to-indigo-900/10 transition-all duration-300">
                      <td className="py-4 px-6 text-slate-800 dark:text-white font-semibold" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        {item.month}
                      </td>
                      <td className="py-4 px-6 text-right text-emerald-600 dark:text-emerald-400 font-semibold" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        {formatCurrency(item.revenue)}
                      </td>
                      <td className="py-4 px-6 text-right text-rose-600 dark:text-rose-400 font-semibold" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        {formatCurrency(item.expenses)}
                      </td>
                      <td className={`py-4 px-6 text-right font-bold ${
                        item.netProfit >= 0 ? 'text-violet-600 dark:text-violet-400' : 'text-red-600 dark:text-red-400'
                      }`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        {item.netProfit >= 0 ? '+' : ''}{formatCurrency(item.netProfit)}
                      </td>
                      <td className={`py-4 px-6 text-right font-medium ${
                        margin >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        <div className="flex items-center justify-end space-x-2">
                          <span>{margin >= 0 ? '+' : ''}{margin.toFixed(1)}%</span>
                          <div className={`w-2 h-2 rounded-full ${
                            margin >= 20 ? 'bg-emerald-400' : margin >= 10 ? 'bg-yellow-400' : margin >= 0 ? 'bg-orange-400' : 'bg-red-400'
                          }`}></div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
} 