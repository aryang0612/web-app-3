'use client';

import { useState, useEffect } from 'react';
import { Bell, Mail, Shield, Zap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { SettingsAPI, NotificationSettings } from '../../lib/api/settings';

interface NotificationToggleProps {
  label: string;
  description: string;
  icon: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function NotificationToggle({ 
  label, 
  description, 
  icon, 
  checked, 
  onChange, 
  disabled = false 
}: NotificationToggleProps) {
  return (
    <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-gray-600 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-slate-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
          {icon}
        </div>
        <div>
          <h4 className="text-sm font-medium text-slate-900 dark:text-gray-100">{label}</h4>
          <p className="text-xs text-slate-600 dark:text-gray-400">{description}</p>
        </div>
      </div>
      <div className="flex items-center">
        <button
          onClick={() => onChange(!checked)}
          disabled={disabled}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
            checked ? 'bg-purple-600' : 'bg-slate-200 dark:bg-gray-600'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

export default function NotificationsCard() {
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadNotificationSettings();
  }, []);

  const loadNotificationSettings = async () => {
    try {
      setIsLoading(true);
      const notificationData = await SettingsAPI.getNotificationSettings();
      setNotifications(notificationData);
    } catch (error) {
      toast.error('Failed to load notification settings');
    } finally {
      setIsLoading(false);
    }
  };

  const updateNotificationSetting = async (key: keyof NotificationSettings, value: boolean) => {
    if (!notifications) return;
    
    try {
      setIsUpdating(true);
      const updatedSettings = { ...notifications, [key]: value };
      await SettingsAPI.updateNotificationSettings(updatedSettings);
      setNotifications(updatedSettings);
      toast.success('Notification preferences updated');
    } catch (error) {
      toast.error('Failed to update notification preferences');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400 dark:text-gray-500" />
        </div>
      </div>
    );
  }

  if (!notifications) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8">
        <div className="text-center text-slate-500 dark:text-gray-400">
          <p>Failed to load notification settings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center shadow-sm">
          <Bell className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-gray-100">Notifications</h2>
          <p className="text-sm text-slate-600 dark:text-gray-400">Manage your notification preferences</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Email Notifications */}
        <div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-4">Email Notifications</h3>
          <div className="space-y-3">
            <NotificationToggle
              label="Transaction Sync Updates"
              description="Get notified when transactions are processed and categorized"
              icon={<Mail className="h-4 w-4 text-slate-600 dark:text-gray-400" />}
              checked={notifications.emailTransactionSync}
              onChange={(checked) => updateNotificationSetting('emailTransactionSync', checked)}
              disabled={isUpdating}
            />
            
            <NotificationToggle
              label="Monthly Financial Reports"
              description="Receive automated monthly summaries of your financial data"
              icon={<Mail className="h-4 w-4 text-slate-600 dark:text-gray-400" />}
              checked={notifications.monthlyReports}
              onChange={(checked) => updateNotificationSetting('monthlyReports', checked)}
              disabled={isUpdating}
            />
            
            <NotificationToggle
              label="AI Enhancement Updates"
              description="Get notified about new AI features and improvements"
              icon={<Zap className="h-4 w-4 text-slate-600 dark:text-gray-400" />}
              checked={notifications.aiUpdates}
              onChange={(checked) => updateNotificationSetting('aiUpdates', checked)}
              disabled={isUpdating}
            />
          </div>
        </div>

        {/* Security Notifications */}
        <div className="border-t border-slate-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-4">Security Notifications</h3>
          <div className="space-y-3">
            <NotificationToggle
              label="Login Alerts"
              description="Get notified when someone logs into your account"
              icon={<Shield className="h-4 w-4 text-slate-600 dark:text-gray-400" />}
              checked={notifications.securityAlerts}
              onChange={(checked) => updateNotificationSetting('securityAlerts', checked)}
              disabled={isUpdating}
            />
          </div>
        </div>

        {/* Notification Channels */}
        <div className="border-t border-slate-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-4">Notification Channels</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-slate-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-gray-100">Email</p>
                  <p className="text-xs text-slate-600 dark:text-gray-400">Receive notifications via email</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
                Active
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Bell className="h-5 w-5 text-slate-400 dark:text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-gray-100">Push Notifications</p>
                  <p className="text-xs text-slate-600 dark:text-gray-400">Browser and mobile push notifications</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-slate-100 dark:bg-gray-700 text-slate-600 dark:text-gray-400 text-xs font-medium rounded-full">
                Coming Soon
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Zap className="h-5 w-5 text-slate-400 dark:text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-gray-100">Slack Integration</p>
                  <p className="text-xs text-slate-600 dark:text-gray-400">Get notifications in your Slack workspace</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-slate-100 dark:bg-gray-700 text-slate-600 dark:text-gray-400 text-xs font-medium rounded-full">
                Coming Soon
              </span>
            </div>
          </div>
        </div>

        {/* Notification Schedule */}
        <div className="border-t border-slate-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-4">Notification Schedule</h3>
          <div className="bg-slate-50 dark:bg-gray-700/50 rounded-lg p-4">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-gray-400">Transaction Sync:</span>
                <span className="text-slate-900 dark:text-gray-100">Real-time</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-gray-400">Monthly Reports:</span>
                <span className="text-slate-900 dark:text-gray-100">1st of each month at 9:00 AM</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-gray-400">AI Updates:</span>
                <span className="text-slate-900 dark:text-gray-100">Weekly digest on Fridays</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-gray-400">Security Alerts:</span>
                <span className="text-slate-900 dark:text-gray-100">Immediate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Hours */}
        <div className="border-t border-slate-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-4">Quiet Hours</h3>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700/50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-gray-100">Enable Quiet Hours</p>
                <p className="text-xs text-slate-600 dark:text-gray-400">Pause non-urgent notifications during specified hours</p>
              </div>
              <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-200 dark:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800">
                <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-1" />
              </button>
            </div>
            <div className="text-xs text-slate-500 dark:text-gray-400">
              <p>🌙 Coming soon: Set custom quiet hours to reduce interruptions during your focused work time.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 