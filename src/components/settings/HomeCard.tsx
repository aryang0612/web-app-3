'use client';

import React from 'react';
import { motion } from 'framer-motion';

import { 
  Music, 
  Calendar, 
  Mail, 
  MessageSquare, 
  Clock,
  Users,
  TrendingUp,
  Activity,
  Heart,
  Star
} from 'lucide-react';
import '../../styles/apple-sliders.css';





export default function HomeCard() {

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 24
      }
    }
  };

  return (
    <motion.div 
      className="space-y-8 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Status Bar */}
      <motion.div 
        variants={itemVariants}
        className="flex items-center justify-center p-4 bg-white/10 dark:bg-gray-900/50 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/50"
      >
        <div className="flex items-center gap-4">
          <div className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            8:21 AM
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Wednesday, Jan 15, 2026
          </div>
        </div>
      </motion.div>







      {/* Calendar and Messages Section */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Full Calendar */}
        <div className="bg-white/10 dark:bg-gray-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/20 dark:border-gray-700/50">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Calendar
          </h3>
          
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900 dark:text-white">January 2026</h4>
            <div className="flex gap-1">
              <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded">
                <svg className="w-4 h-4 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded">
                <svg className="w-4 h-4 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }, (_, i) => {
              // January 2026 starts on Wednesday (index 3)
              const dayNumber = i - 2; // Adjust for January 1st starting on Wednesday
              const isCurrentMonth = dayNumber > 0 && dayNumber <= 31;
              const isToday = dayNumber === 15; // Jan 15th (current day)
              const hasEvent = [9, 15, 22, 28].includes(dayNumber);
              
              return (
                <div
                  key={i}
                  className={`
                    h-8 w-8 flex items-center justify-center text-xs rounded cursor-pointer relative
                    ${!isCurrentMonth 
                      ? 'text-gray-400 dark:text-gray-600' 
                      : isToday 
                        ? 'bg-blue-500 text-white font-semibold' 
                        : hasEvent
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 font-medium'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }
                  `}
                >
                  {isCurrentMonth ? dayNumber : ''}
                  {hasEvent && isCurrentMonth && !isToday && (
                    <div className="absolute w-1 h-1 bg-green-500 rounded-full mt-4"></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Upcoming Events */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Upcoming</h5>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">WaterWorks board meeting - Jan 16, 9:00 AM</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">Q1 budget review - Jan 22, 2:00 PM</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-600 dark:text-gray-400">Equipment maintenance - Jan 28</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slack Messages */}
        <div className="bg-white/10 dark:bg-gray-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/20 dark:border-gray-700/50">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Messages
          </h3>

          {/* Message Threads */}
          <div className="space-y-4">
            {/* General Accounting Channel */}
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white text-sm font-medium">
                💼
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">#accounting</span>
                  <span className="text-xs text-gray-500">2m ago</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  Sarah: Q3 financial statements are ready for review...
                </p>
              </div>
              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                3
              </div>
            </div>

            {/* Accounts Payable */}
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white text-sm font-medium">
                📄
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">#ap-payables</span>
                  <span className="text-xs text-gray-500">15m ago</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  Mike: 47 invoices pending approval - deadline Friday
                </p>
              </div>
            </div>

            {/* CFO Direct Message */}
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
              <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                CF
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">Caroline Foster (CFO)</span>
                  <span className="text-xs text-gray-500">1h ago</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  Need the cash flow report updated before board meeting
                </p>
              </div>
              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                1
              </div>
            </div>

            {/* Tax Planning Channel */}
            <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white text-sm font-medium">
                📊
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">#tax-planning</span>
                  <span className="text-xs text-gray-500">3h ago</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  Alex: Year-end tax optimization strategies ready for review 📈
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-2">
              <button className="flex-1 bg-blue-500 text-white text-sm py-2 px-3 rounded-lg hover:bg-blue-600 transition-colors">
                New Message
              </button>
              <button className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm py-2 px-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                View All
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Spotify Integration */}
      <motion.div variants={itemVariants}>
        <iframe 
          data-testid="embed-iframe" 
          style={{borderRadius: '12px'}} 
          src="https://open.spotify.com/embed/album/4yP0hdKOZPNshxUOjY0cZj?utm_source=generator" 
          width="100%" 
          height="352" 
          frameBorder="0" 
          allowFullScreen 
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
          loading="lazy"
        />
      </motion.div>
    </motion.div>
  );
} 