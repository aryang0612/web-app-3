'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Send, X } from 'lucide-react';

export interface BannerNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info';
  timestamp: number;
}

interface MacOSBannerNotificationProps {
  notification: BannerNotification;
  onDismiss: (id: string) => void;
}

/**
 * MacOS-style banner notification component that matches Apple's native system banner design.
 * 
 * Features:
 * - Semi-transparent blurred background with depth
 * - Horizontal layout with icon, content, and dismiss button
 * - Smooth slide-down animations
 * - Auto-dismiss after 5 seconds (handled by parent)
 * - Native SF Pro font styling
 */
export default function MacOSBannerNotification({ 
  notification, 
  onDismiss 
}: MacOSBannerNotificationProps) {
  const getIcon = () => {
    if (notification.type === 'success') {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    } else {
      return <Send className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -30 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        transition: {
          duration: 0.3,
          ease: "easeOut" as const
        }
      }}
      exit={{ 
        opacity: 0, 
        y: -30,
        transition: { 
          duration: 0.25,
          ease: "easeIn" as const
        }
      }}
      className="fixed top-20 right-6 z-50 max-w-md w-full flex items-center justify-between gap-4 px-4 py-3 rounded-xl shadow-xl bg-white/80 backdrop-blur-md border border-white/30"
      style={{
        fontFamily: '-apple-system, "SF Pro", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      {/* Left Side - Icon Badge */}
      <div className="flex items-center justify-center w-8 h-8 bg-white rounded-md shadow-sm">
        {getIcon()}
      </div>
      
      {/* Middle Section - Text Content */}
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
        <p className="text-xs text-gray-600">{notification.message}</p>
      </div>
      
      {/* Right Side - Dismiss Button */}
      <button 
        onClick={() => onDismiss(notification.id)}
        className="flex items-center justify-center w-6 h-6 hover:bg-gray-100 rounded-md transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4 text-gray-500 hover:text-gray-700" />
      </button>
    </motion.div>
  );
}

/**
 * Hook for managing banner notifications
 * 
 * Usage:
 * ```tsx
 * const { notifications, showBanner, dismissNotification } = useBannerNotifications();
 * 
 * // Show a banner
 * showBanner('Export Complete', 'Exported to: TurboTax', 'success');
 * 
 * // Render banners
 * <AnimatePresence>
 *   {notifications.map((notification) => (
 *     <MacOSBannerNotification 
 *       key={notification.id} 
 *       notification={notification}
 *       onDismiss={dismissNotification}
 *     />
 *   ))}
 * </AnimatePresence>
 * ```
 */
export function useBannerNotifications() {
  const [notifications, setNotifications] = React.useState<BannerNotification[]>([]);

  const showBanner = React.useCallback((
    title: string, 
    message: string, 
    type: 'success' | 'info' = 'success'
  ) => {
    const notification: BannerNotification = {
      id: Date.now().toString(),
      title,
      message,
      type,
      timestamp: Date.now()
    };
    
    // Only show one banner at a time
    setNotifications([notification]);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  }, []);

  const dismissNotification = React.useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return {
    notifications,
    showBanner,
    dismissNotification
  };
}