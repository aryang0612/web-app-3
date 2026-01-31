'use client';

import { useState } from 'react';
import { EmailService, EmailGIFIRequest, EmailResponse } from '../lib/emailService';
import { CategoryData } from '../lib/mapToGIFI';

interface EmailGIFIDialogProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryData[];
  companyName?: string;
}

export default function EmailGIFIDialog({ 
  isOpen, 
  onClose, 
  categories, 
  companyName = 'Your Company' 
}: EmailGIFIDialogProps) {
  const [formData, setFormData] = useState({
    recipientEmail: '',
    recipientName: '',
    senderName: '',
    message: '',
    reportPeriod: new Date().getFullYear().toString(),
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EmailResponse | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.recipientEmail) {
      newErrors.recipientEmail = 'Recipient email is required';
    } else if (!EmailService.isValidEmail(formData.recipientEmail)) {
      newErrors.recipientEmail = 'Invalid email format';
    }
    
    if (!formData.senderName.trim()) {
      newErrors.senderName = 'Your name is required';
    }
    
    if (!formData.reportPeriod.trim()) {
      newErrors.reportPeriod = 'Report period is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setResult(null);
    
    try {
      const request: EmailGIFIRequest = {
        recipientEmail: formData.recipientEmail,
        recipientName: formData.recipientName || 'Valued Client',
        senderName: formData.senderName,
        companyName,
        message: formData.message || `Please find attached the GIFI tax report for ${companyName} for the period ${formData.reportPeriod}.`,
        categories,
        reportPeriod: formData.reportPeriod,
      };
      
      const response = await EmailService.sendGIFIReport(request);
      setResult(response);
      
      if (response.success) {
        // Reset form on success
        setTimeout(() => {
          onClose();
          setFormData({
            recipientEmail: '',
            recipientName: '',
            senderName: '',
            message: '',
            reportPeriod: new Date().getFullYear().toString(),
          });
          setResult(null);
        }, 3000);
      }
      
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send email',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center">
                📧 Email GIFI Report
              </h2>
              <p className="text-blue-100 mt-1">
                Send tax report to accountant or stakeholder
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {result ? (
            <div className={`p-4 rounded-lg mb-4 ${
              result.success 
                ? 'bg-green-50 border border-green-200 text-green-800' 
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <div className="flex items-center">
                <span className="text-xl mr-3">
                  {result.success ? '✅' : '❌'}
                </span>
                <div>
                  <p className="font-medium">{result.success ? 'Success!' : 'Error'}</p>
                  <p className="text-sm">{result.message}</p>
                  {result.messageId && (
                    <p className="text-xs mt-1 opacity-75">Message ID: {result.messageId}</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Report Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-2">📊 Report Summary</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Transactions:</span>
                    <span className="font-medium ml-2">{categories.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Company:</span>
                    <span className="font-medium ml-2">{companyName}</span>
                  </div>
                </div>
              </div>

              {/* Recipient Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  name="recipientEmail"
                  value={formData.recipientEmail}
                  onChange={handleInputChange}
                  placeholder="accountant@example.com"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.recipientEmail ? 'border-red-300' : 'border-gray-300'
                  }`}
                  disabled={isLoading}
                />
                {errors.recipientEmail && (
                  <p className="text-red-600 text-sm mt-1">{errors.recipientEmail}</p>
                )}
              </div>

              {/* Recipient Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleInputChange}
                  placeholder="John Smith (optional)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={isLoading}
                />
              </div>

              {/* Sender Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  name="senderName"
                  value={formData.senderName}
                  onChange={handleInputChange}
                  placeholder="Your full name"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.senderName ? 'border-red-300' : 'border-gray-300'
                  }`}
                  disabled={isLoading}
                />
                {errors.senderName && (
                  <p className="text-red-600 text-sm mt-1">{errors.senderName}</p>
                )}
              </div>

              {/* Report Period */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Report Period *
                </label>
                <input
                  type="text"
                  name="reportPeriod"
                  value={formData.reportPeriod}
                  onChange={handleInputChange}
                  placeholder="2024 or Q1 2024"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.reportPeriod ? 'border-red-300' : 'border-gray-300'
                  }`}
                  disabled={isLoading}
                />
                {errors.reportPeriod && (
                  <p className="text-red-600 text-sm mt-1">{errors.reportPeriod}</p>
                )}
              </div>

              {/* Custom Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Custom Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Optional personal message to include in the email..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  disabled={isLoading}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || categories.length === 0}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      📧 Send Report
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 