'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

// Custom brand icons as SVG components
const SpotifyIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.84-.179-.84-.66 0-.36.24-.66.54-.78 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.66.242 1.021zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.297.42-1.02.599-1.559.3z"/>
  </svg>
);

const GmailIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"/>
  </svg>
);

const SlackIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.521-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.523 2.521h-2.521V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.521A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.523v-2.521h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"/>
  </svg>
);

const GoogleCalendarIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
  </svg>
);

const DropboxIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 2L0 6l6 4 6-4-6-4zM18 2l-6 4 6 4 6-4-6-4zM0 14l6-4 6 4-6 4-6-4zM18 10l6 4-6 4-6-4 6-4zM6 20l6-4 6 4-6 4-6-4z"/>
  </svg>
);

const StripeIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z"/>
  </svg>
);

const ShopifyIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M15.337 2.262c-.67-.02-1.21.05-1.67.2-.06-.18-.14-.42-.24-.68-.31-.79-.77-1.26-1.34-1.36-.58-.1-1.29.06-1.97.47-.03.02-.06.04-.09.06C9.73.74 9.32.58 8.89.58c-.53 0-1.05.22-1.48.63-.74.72-1.26 1.93-1.26 3.18 0 .45.07.86.19 1.23-.44.26-.81.6-1.08 1.02-.47.73-.6 1.62-.35 2.44.19.62.55 1.16 1.01 1.54.19.16.4.29.63.39.05.74.28 1.43.68 1.99.58.82 1.42 1.27 2.31 1.27.39 0 .77-.08 1.13-.24.36.16.74.24 1.13.24.89 0 1.73-.45 2.31-1.27.4-.56.63-1.25.68-1.99.23-.1.44-.23.63-.39.46-.38.82-.92 1.01-1.54.25-.82.12-1.71-.35-2.44-.27-.42-.64-.76-1.08-1.02.12-.37.19-.78.19-1.23 0-1.25-.52-2.46-1.26-3.18-.43-.41-.95-.63-1.48-.63-.43 0-.84.16-1.17.45zm-.24 2.66c.11.35.16.72.16 1.1 0 .38-.05.75-.16 1.1-.1.31-.25.6-.44.86-.09.12-.19.23-.3.33-.09-.04-.18-.07-.28-.09-.09-.02-.18-.03-.28-.03-.1 0-.19.01-.28.03-.1.02-.19.05-.28.09-.11-.1-.21-.21-.3-.33-.19-.26-.34-.55-.44-.86-.11-.35-.16-.72-.16-1.1 0-.38.05-.75.16-1.1.1-.31.25-.6.44-.86.09-.12.19-.23.3-.33.09.04.18.07.28.09.09.02.18.03.28.03.1 0 .19-.01.28-.03.1-.02.19-.05.28-.09.11.1.21.21.3.33.19.26.34.55.44.86z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

interface Integration {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  isConnected: boolean;
  isWorking?: boolean;
  description: string;
  status?: string;
  lastSync?: string;
  dataCount?: string;
}

const integrations: Integration[] = [
  {
    id: 'spotify',
    name: 'Spotify',
    icon: <SpotifyIcon />,
    color: 'bg-white',
    isConnected: true,
    isWorking: true,
    description: 'Music streaming integration',
    status: 'Premium Account',
    lastSync: '2 mins ago',
    dataCount: 'Now playing'
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    icon: <GoogleCalendarIcon />,
    color: 'bg-white',
    isConnected: true,
    description: 'Calendar and scheduling',
    status: 'Active',
    lastSync: '5 mins ago',
    dataCount: '3 meetings today'
  },
  {
    id: 'gmail',
    name: 'Gmail',
    icon: <GmailIcon />,
    color: 'bg-white',
    isConnected: false,
    description: 'Email integration',
    status: 'Available',
    dataCount: 'Connect account'
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: <SlackIcon />,
    color: 'bg-white',
    isConnected: true,
    description: 'Team communication',
    status: 'Connected',
    lastSync: '3 mins ago',
    dataCount: '4 unread messages'
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    icon: <DropboxIcon />,
    color: 'bg-white',
    isConnected: false,
    description: 'File storage and sharing',
    status: 'Available',
    dataCount: 'Connect account'
  },
  {
    id: 'stripe',
    name: 'Stripe',
    icon: <StripeIcon />,
    color: 'bg-white',
    isConnected: false,
    description: 'Payment processing',
    status: 'Available',
    dataCount: 'Connect account'
  },
  {
    id: 'shopify',
    name: 'Shopify',
    icon: <ShopifyIcon />,
    color: 'bg-white',
    isConnected: false,
    description: 'E-commerce platform',
    status: 'Available',
    dataCount: 'Connect account'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <InstagramIcon />,
    color: 'bg-white',
    isConnected: false,
    description: 'Social media integration',
    status: 'Available',
    dataCount: 'Connect account'
  }
];

export default function IntegrationsCard() {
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
      {/* Services List */}
      <motion.div variants={itemVariants}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Services</h3>
        
        {/* Connected Services */}
        <div className="bg-white/10 dark:bg-gray-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/20 dark:border-gray-700/50 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <h4 className="font-medium text-gray-900 dark:text-white">Connected ({integrations.filter(i => i.isConnected).length})</h4>
          </div>
          
          <div className="space-y-3">
            {integrations.filter(integration => integration.isConnected).map((integration, index) => (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm border border-gray-200 dark:border-gray-700">
                    {integration.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white text-sm">
                      {integration.name}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {integration.lastSync && `Last sync: ${integration.lastSync}`}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs font-medium text-green-600 dark:text-green-400">
                      {integration.status}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {integration.dataCount}
                    </div>
                  </div>
                  {integration.isWorking && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Available Services */}
        <div className="bg-white/5 dark:bg-gray-900/30 backdrop-blur-lg rounded-2xl p-6 border border-gray-300/20 dark:border-gray-700/30">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <h4 className="font-medium text-gray-900 dark:text-white">Available ({integrations.filter(i => !i.isConnected).length})</h4>
          </div>
          
          <div className="space-y-3">
            {integrations.filter(integration => !integration.isConnected).map((integration, index) => (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (integrations.filter(i => i.isConnected).length + index) * 0.1 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-100/30 dark:hover:bg-gray-800/30 transition-all duration-200 group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/80 rounded-lg flex items-center justify-center shadow-sm border border-gray-200 dark:border-gray-700 opacity-70 group-hover:opacity-100 transition-opacity">
                    {integration.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-700 dark:text-gray-300 text-sm">
                      {integration.name}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {integration.description}
                    </div>
                  </div>
                </div>
                
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-105">
                  <Plus className="w-3 h-3" />
                  Connect
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>


    </motion.div>
  );
}