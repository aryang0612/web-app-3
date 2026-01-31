'use client';

import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Mail, 
  CheckCircle, 
  AlertCircle,
  Shield,
  Users,
  ArrowRight
} from 'lucide-react';

export default function PendingApprovalPage() {
  console.log('🔍 Pending Page: Component rendered');
  const { user, loading, session, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    console.log('🔍 Pending Page: useEffect triggered', { user: !!user, loading, userEmail: user?.email });
    
    if (!loading) {
      if (!user) {
        console.log('🔍 Pending Page: No user, redirecting to login');
        router.push('/login');
        return;
      }

      console.log('🔍 Pending Page: User found, checking status');
      // Check if user is already approved
      checkUserStatus();
    }
  }, [user, loading, router]);

  const checkUserStatus = async () => {
    try {
      const token = session?.access_token;
      
      console.log('🔍 Pending Page: Checking user status', { hasToken: !!token, userEmail: user?.email });
      
      if (!token) {
        console.error('No session token available');
        return;
      }

      const response = await fetch('/api/settings/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('🔍 Pending Page: Profile API response', { status: response.status, ok: response.ok });
      
      if (response.ok) {
        const profile = await response.json();
        console.log('🔍 Pending Page: Profile data', { status: profile.status, email: profile.email });
        
        if (profile.status === 'active') {
          console.log('🔍 Pending Page: User is active, redirecting to dashboard');
          router.push('/dashboard');
        } else {
          console.log('🔍 Pending Page: User is pending, staying on pending page');
        }
      } else {
        console.error('Failed to check user status:', response.status);
      }
    } catch (error) {
      console.error('Failed to check user status:', error);
    }
  };

  if (loading) {
    console.log('🔍 Pending Page: Loading state');
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('🔍 Pending Page: No user, returning null');
    return null; // Will redirect to login
  }

  console.log('🔍 Pending Page: Rendering main content', { userEmail: user?.email });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      {/* Debug fallback */}
      <div className="fixed top-4 left-4 bg-red-500 text-white p-2 rounded z-50">
        Pending Page Loaded - tina@rpfaccounting.com
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full"
      >
        {/* Welcome Animation */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="text-center mb-8"
        >
          <div className="relative inline-block">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute inset-0 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full opacity-20"
            />
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Clock className="w-6 h-6 text-amber-500" />
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Welcome to Accrued!
              </h1>
            </div>
            
            <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              We're excited to have you on board! Your account is currently being reviewed by our admin team. 
              You'll receive an email notification once your account is approved.
            </p>

            {/* Status Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-amber-800 dark:text-amber-200">
                    Account Status: Pending Approval
                  </h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Your account will be activated within 24 hours
                  </p>
                </div>
              </div>
            </motion.div>

            {/* What Happens Next */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="space-y-4 mb-6"
            >
              <h3 className="font-semibold text-slate-900 dark:text-white text-left">
                What happens next?
              </h3>
              
              <div className="space-y-3 text-left">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">1</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Admin Review
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Our team will review your account details
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">2</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Organization Assignment
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      You'll be assigned to an organization
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">3</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Account Activation
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      You'll receive an email with access details
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* User Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 mb-6"
            >
              <div className="flex items-center gap-3 mb-3">
                <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <h4 className="font-medium text-slate-900 dark:text-white text-sm">
                  Your Account Details
                </h4>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Email:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Status:</span>
                  <span className="text-amber-600 dark:text-amber-400 font-medium">Pending</span>
                </div>
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="space-y-3"
            >
              <button
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                <CheckCircle className="w-4 h-4" />
                Check Approval Status
              </button>
              
              <button
                onClick={async () => {
                  console.log('🔍 Pending Page: Sign out clicked');
                  try {
                    await signOut();
                    console.log('🔍 Pending Page: Sign out successful');
                    // The signOut function will redirect to /, which will show the login interface
                  } catch (error) {
                    console.error('🔍 Pending Page: Sign out failed:', error);
                    // Fallback to manual redirect
                    router.push('/');
                  }
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                Sign Out
              </button>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Mail className="w-3 h-3" />
                <span>Need help? Contact support@ledgrly.ai</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
} 