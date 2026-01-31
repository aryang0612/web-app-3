'use client';

import { useState } from 'react';
import { toast as sonnerToast } from 'sonner';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (
    type: 'success' | 'error' | 'info' | 'warning',
    title: string,
    message?: string,
    duration?: number
  ) => {
    const id = Date.now().toString();
    const toastMessage: ToastMessage = { id, type, title, message, duration };

    // Add to local state for tracking
    setToasts(prev => [...prev, toastMessage]);

    // Configure iOS-style appearance based on type
    const getToastStyle = (toastType: string) => {
      const baseStyle = {
        borderRadius: '16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        backdropFilter: 'blur(20px)',
        border: '1px solid',
        padding: '12px 16px'
      };

      switch (toastType) {
        case 'success':
          return {
            ...baseStyle,
            backgroundColor: '#F0FDF4',
            color: '#166534',
            borderColor: '#DCFCE7'
          };
        case 'error':
          return {
            ...baseStyle,
            backgroundColor: '#FEF2F2',
            color: '#DC2626',
            borderColor: '#FECACA'
          };
        case 'warning':
          return {
            ...baseStyle,
            backgroundColor: '#FFFBEB',
            color: '#D97706',
            borderColor: '#FED7AA'
          };
        case 'info':
        default:
          return {
            ...baseStyle,
            backgroundColor: '#F0F9FF',
            color: '#1E40AF',
            borderColor: '#DBEAFE'
          };
      }
    };

    // Show the toast using Sonner with iOS-style positioning
    sonnerToast[type](message ? `${title}: ${message}` : title, {
      duration: duration || (type === 'error' ? 5000 : 3000),
      style: getToastStyle(type),
      position: 'top-right'
    });

    // Auto-remove from local state
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration || (type === 'error' ? 5000 : 3000));

    return id;
  };

  const showSuccess = (title: string, message?: string, duration?: number) => 
    showToast('success', title, message, duration);

  const showError = (title: string, message?: string, duration?: number) => 
    showToast('error', title, message, duration);

  const showWarning = (title: string, message?: string, duration?: number) => 
    showToast('warning', title, message, duration);

  const showInfo = (title: string, message?: string, duration?: number) => 
    showToast('info', title, message, duration);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const clearAllToasts = () => {
    setToasts([]);
  };

  return {
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
    clearAllToasts
  };
};

// Utility function for quick success toasts matching your existing patterns
export const toast = {
  success: (title: string, options?: { duration?: number; message?: string }) => {
    const baseTitle = title.startsWith('✅') ? title : `✅ ${title}`;
    
    sonnerToast.success(options?.message ? `${baseTitle}: ${options.message}` : baseTitle, {
      duration: options?.duration || 3000,
      style: {
        backgroundColor: '#F0FDF4',
        color: '#166534',
        border: '1px solid #DCFCE7',
        borderRadius: '16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        backdropFilter: 'blur(20px)'
      },
      position: 'top-right'
    });
  },

  error: (title: string, options?: { duration?: number; message?: string }) => {
    const baseTitle = title.startsWith('❌') ? title : `❌ ${title}`;
    
    sonnerToast.error(options?.message ? `${baseTitle}: ${options.message}` : baseTitle, {
      duration: options?.duration || 5000,
      style: {
        backgroundColor: '#FEF2F2',
        color: '#DC2626',
        border: '1px solid #FECACA',
        borderRadius: '16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        backdropFilter: 'blur(20px)'
      },
      position: 'top-right'
    });
  }
};