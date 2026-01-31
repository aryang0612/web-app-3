'use client';

import React from 'react';
import { AppIcons, IconSizes } from '../lib/iconSystem';

interface NetworkErrorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
  error?: string;
}

export const NetworkErrorDialog: React.FC<NetworkErrorDialogProps> = ({
  isOpen,
  onClose,
  onRetry,
  error
}) => {
  if (!isOpen) return null;

  const getErrorMessage = () => {
    if (error?.includes('Network connectivity issue')) {
      return 'Please check your internet connection and try again.';
    }
    if (error?.includes('Request timeout')) {
      return 'The request took too long to complete. Please try again.';
    }
    if (error?.includes('Failed to fetch')) {
      return 'Unable to connect to the server. Please check your internet connection.';
    }
    return 'A network error occurred. Please try again.';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AppIcons.status.error className={`${IconSizes.md} text-red-600`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Network Error</h3>
            <p className="text-sm text-gray-500">Connection issue detected</p>
          </div>
        </div>

        {/* Content */}
        <div className="mb-6">
          <p className="text-gray-700 mb-4">
            {getErrorMessage()}
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <AppIcons.status.info className={`${IconSizes.sm} text-blue-600 mt-0.5`} />
              <div className="text-sm text-blue-800">
                <p className="font-medium">Troubleshooting tips:</p>
                <ul className="mt-1 space-y-1">
                  <li>• Check your internet connection</li>
                  <li>• Try refreshing the page</li>
                  <li>• Disable VPN if you're using one</li>
                  <li>• Check if the service is available</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <button
            onClick={onRetry}
            className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-2 rounded-lg font-medium hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-lg shadow-purple-500/25"
          >
            Try Again
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200 border border-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default NetworkErrorDialog; 