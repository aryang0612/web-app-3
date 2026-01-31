'use client';

import { useState, useEffect } from 'react';
import { CreditCard, ExternalLink, Loader2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { SettingsAPI, BillingInfo } from '../../lib/api/settings';

export default function BillingCard() {
  const [billing, setBilling] = useState<BillingInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);

  useEffect(() => {
    loadBillingInfo();
  }, []);

  const loadBillingInfo = async () => {
    try {
      setIsLoading(true);
      const billingData = await SettingsAPI.getBillingInfo();
      setBilling(billingData);
    } catch (error) {
      toast.error('Failed to load billing information');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      setIsOpeningPortal(true);
      const portalUrl = await SettingsAPI.createBillingPortalSession();
      window.open(portalUrl, '_blank');
    } catch (error) {
      toast.error('Failed to open billing portal');
    } finally {
      setIsOpeningPortal(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'past_due':
        return 'bg-red-100 text-red-700';
      case 'cancelled':
        return 'bg-slate-100 text-slate-700';
      default:
        return 'bg-amber-100 text-amber-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />;
      case 'past_due':
        return <AlertCircle className="h-4 w-4" />;
      case 'cancelled':
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getPlanName = (plan: string) => {
    switch (plan) {
      case 'free':
        return 'Free Plan';
      case 'pro':
        return 'Professional Plan';
      case 'enterprise':
        return 'Enterprise Plan';
      default:
        return 'Unknown Plan';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: currency,
    }).format(amount);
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

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center shadow-sm">
          <CreditCard className="h-5 w-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-gray-100">Billing</h2>
          <p className="text-sm text-slate-600 dark:text-gray-400">Manage your subscription and billing</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Current Plan */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-100 dark:border-purple-700/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-gray-100">
                {billing ? getPlanName(billing.plan) : 'Loading...'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-gray-400">
                {billing ? `${formatCurrency(billing.amount, billing.currency)}/month` : 'Loading...'}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {billing && getStatusIcon(billing.status)}
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                billing ? getStatusColor(billing.status) : 'bg-slate-100 text-slate-600'
              }`}>
                {billing ? billing.status.replace('_', ' ').toUpperCase() : 'Loading...'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-xs text-slate-600 dark:text-gray-400 mb-1">Current Period Ends</p>
              <p className="text-sm font-medium text-slate-900 dark:text-gray-100">
                {billing ? new Date(billing.currentPeriodEnd).toLocaleDateString() : 'Loading...'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600 dark:text-gray-400 mb-1">Payment Method</p>
              <p className="text-sm font-medium text-slate-900 dark:text-gray-100">
                {billing?.paymentMethod ? (
                  <>
                    {billing.paymentMethod.brand} •••• {billing.paymentMethod.last4}
                  </>
                ) : (
                  'No payment method'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={handleManageSubscription}
            disabled={isOpeningPortal}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isOpeningPortal ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ExternalLink className="h-4 w-4" />
            )}
            <span>{isOpeningPortal ? 'Opening...' : 'Manage Subscription'}</span>
          </button>
        </div>

        {/* Plan Features */}
        <div className="border-t border-slate-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-4">Plan Features</h3>
          
          <div className="space-y-3">
            {billing?.plan === 'free' && (
              <>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Up to 100 transactions per month</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Basic AI categorization</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">CSV export</span>
                </div>
              </>
            )}
            
            {billing?.plan === 'pro' && (
              <>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Unlimited transactions</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Advanced AI categorization</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Multiple export formats</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Priority support</span>
                </div>
              </>
            )}
            
            {billing?.plan === 'enterprise' && (
              <>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Everything in Pro</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">API access</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Custom integrations</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-slate-700 dark:text-gray-300">Dedicated account manager</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 