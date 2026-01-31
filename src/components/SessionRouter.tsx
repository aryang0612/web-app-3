'use client';

import React from 'react';

interface SessionRouterProps {
  children: React.ReactNode;
}

export default function SessionRouter({ children }: SessionRouterProps) {
  // Authentication is disabled - always render children directly
  return <>{children}</>;

  // No need to create a separate Supabase client - using session from AuthContext

  // Debug logging for state changes
  useEffect(() => {
    console.log('🔍 SessionRouter: State change', {
      routeState,
      authLoading,
      hasUser: !!user,
      userEmail: user?.email,
      hasFinancialData: !!financialData,
      hasCheckedSession,
      sessionLoading,
      isFileProcessing,
      isDataFullyLoaded,
      hasSavedSession,
      userApprovalStatus,
      financialDataKeys: financialData ? Object.keys(financialData) : [],
      dashboardTransactionsCount: financialData?.dashboard?.transactions?.length || 0
    });
  }, [routeState, authLoading, user, financialData, hasCheckedSession, sessionLoading, isFileProcessing, isDataFullyLoaded, hasSavedSession, userApprovalStatus]);

  // Reset session check when user changes
  useEffect(() => {
    if (user) {
      console.log('🔄 SessionRouter: User changed, resetting session check', { 
        userEmail: user.email, 
        userId: user.id 
      });
      setHasCheckedSession(false);
      setIsDataFullyLoaded(false);
      setHasSavedSession(undefined);
      setUserApprovalStatus('unknown');
      setRouteState('loading'); // Reset route state to force approval check
    } else {
      // When user signs out, reset approval status
      console.log('🔄 SessionRouter: User signed out, resetting approval status');
      setUserApprovalStatus('unknown');
      setRouteState('loading');
    }
  }, [user?.id]);

  // Check user approval status
  useEffect(() => {
    if (user && !authLoading && userApprovalStatus === 'unknown') {
      // Only check approval status if we haven't checked yet
      console.log('🔍 SessionRouter: User available, checking approval status for:', user.email);
      // Add a small delay to ensure auth is fully loaded
      const timer = setTimeout(() => {
        checkUserApprovalStatus();
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, userApprovalStatus]);

  // Handle approval status changes
  useEffect(() => {
    if (userApprovalStatus === 'pending') {
      console.log('⏳ SessionRouter: Setting route state to pending-approval');
      setRouteState('pending-approval');
    } else if (userApprovalStatus === 'active') {
      console.log('✅ SessionRouter: User approved, proceeding with normal flow');
      // Don't change route state here, let the normal session check continue
    }
  }, [userApprovalStatus]);

  const checkUserApprovalStatus = async () => {
    console.log('🔍 SessionRouter: Starting approval status check for user:', user?.email);
    
    // Admin bypass: aryan@ledgrly.ai is always considered approved
    if (user?.email === 'aryan@ledgrly.ai') {
      console.log('👑 SessionRouter: Admin user detected, bypassing approval check');
      setUserApprovalStatus('active');
      return;
    }

    try {
      // Use the session from AuthContext instead of creating a new client
      const token = session?.access_token;
      
      console.log('🔍 SessionRouter: Session token available:', !!token);
      
      if (!token) {
        console.log('❌ SessionRouter: No session token available');
        setUserApprovalStatus('pending');
        return;
      }

      console.log('🔍 SessionRouter: Calling profile API...');
      const response = await fetch('/api/settings/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('🔍 SessionRouter: Profile API response status:', response.status);
      
      if (response.ok) {
        const profile = await response.json();
        const status = profile.status || 'pending';
        console.log('🔍 SessionRouter: Profile status:', status);
        setUserApprovalStatus(status);
        
        if (status === 'active') {
          console.log('✅ SessionRouter: User is approved, proceeding to dashboard');
          // Don't redirect here, let the normal flow continue
          return;
        } else if (status === 'pending') {
          console.log('⏳ SessionRouter: User not approved, will redirect to pending page');
          // Don't redirect here, let the useEffect handle it
          return;
        }
      } else {
        console.error('❌ SessionRouter: Profile API returned error:', response.status);
        setUserApprovalStatus('pending');
      }
    } catch (error) {
      console.error('Failed to check user approval status:', error);
      // Default to pending if we can't check
      setUserApprovalStatus('pending');
      // Don't redirect here, let the useEffect handle it
      return;
    }
  };

  // Detect file processing state
  useEffect(() => {
    // Check if we're in the middle of file processing
    const hasTransactions = financialData?.dashboard?.transactions && financialData.dashboard.transactions.length > 0;
    const isInReviewStep = financialData?.dashboard?.currentStep === 'review';
    const isInExportStep = financialData?.dashboard?.currentStep === 'export';
    const isInUploadStep = financialData?.dashboard?.currentStep === 'upload';
    const isProcessing = financialData?.dashboard?.isProcessing || false;
    
    console.log('🔍 SessionRouter: Processing state check', {
      hasTransactions,
      isInReviewStep,
      isInExportStep,
      isInUploadStep,
      isProcessing,
      currentStep: financialData?.dashboard?.currentStep
    });
    
    // If we have transactions but we're not in a stable state, we're likely processing
    if (hasTransactions && !isInReviewStep && !isInExportStep) {
      console.log('🔄 SessionRouter: Detected file processing in progress');
      setIsFileProcessing(true);
    } else if (hasTransactions && (isInReviewStep || isInExportStep) && !isProcessing) {
      console.log('✅ SessionRouter: File processing completed');
      setIsFileProcessing(false);
    } else if (!hasTransactions && isInUploadStep) {
      console.log('📤 SessionRouter: In upload step, no processing happening');
      setIsFileProcessing(false);
    } else if (isProcessing) {
      console.log('🔄 SessionRouter: Dashboard indicates processing is active');
      setIsFileProcessing(true);
    }
  }, [financialData]);

  // Check if data is fully loaded and ready
  useEffect(() => {
    if (financialData && financialData.dashboard) {
      const hasTransactions = financialData.dashboard.transactions && financialData.dashboard.transactions.length > 0;
      const hasProcessingResults = !!financialData.dashboard.processingResults;
      const isInStableState = financialData.dashboard.currentStep === 'review' || financialData.dashboard.currentStep === 'export';
      const notProcessing = !financialData.dashboard.isProcessing;
      
      console.log('🔍 SessionRouter: Data readiness check', {
        hasTransactions,
        hasProcessingResults,
        isInStableState,
        notProcessing,
        currentStep: financialData.dashboard.currentStep
      });
      
      // Data is fully loaded if we have transactions, processing results, and we're in a stable state
      if (hasTransactions && hasProcessingResults && isInStableState && notProcessing) {
        console.log('✅ SessionRouter: Data is fully loaded and ready');
        setIsDataFullyLoaded(true);
      } else {
        console.log('⏳ SessionRouter: Data not yet fully loaded');
        setIsDataFullyLoaded(false);
      }
    } else {
      setIsDataFullyLoaded(false);
    }
  }, [financialData]);

  // Handle authentication state changes
  useEffect(() => {
    if (authLoading) {
      console.log('⏳ SessionRouter: Auth loading, showing loading screen');
      setRouteState('loading');
      return;
    }

    if (!user) {
      console.log('🔒 SessionRouter: User not authenticated, showing login');
      setRouteState('unauthenticated');
      setHasCheckedSession(false); // Reset when user logs out
      setIsDataFullyLoaded(false);
      setHasSavedSession(undefined);
      setUserApprovalStatus('unknown'); // Reset approval status
      return;
    }

    // Only check approval status if we haven't checked yet
    if (userApprovalStatus === 'unknown') {
      console.log('⏳ SessionRouter: Waiting for approval status check...');
      setRouteState('loading');
      return;
    }
    


    // Check if user is approved before proceeding
    if (userApprovalStatus === 'pending') {
      console.log('⏳ SessionRouter: User not approved, redirecting to pending page');
      setRouteState('pending-approval');
      router.push('/pending');
      return;
    } else if (userApprovalStatus === 'active') {
      console.log('✅ SessionRouter: User is approved, proceeding with normal flow');
      // Continue with normal session check
    } else if (userApprovalStatus === 'unknown') {
      console.log('⏳ SessionRouter: User approval status unknown, waiting for check');
      setRouteState('loading');
      return;
    }
    


    // User is authenticated and approved, check for saved session
    if (!hasCheckedSession && !sessionLoading) {
      console.log('🔍 SessionRouter: User authenticated and approved, checking for saved session', {
        userId: user?.id,
        userEmail: user?.email,
        hasCheckedSession,
        sessionLoading
      });
      setSessionLoading(true);
      setHasCheckedSession(true);

      const checkSession = async () => {
        try {
          // First, check the database for saved session state
          console.log('📥 SessionRouter: Checking database for saved session state...');
          const dbHasSavedSession = await savedSessionService.hasSavedSession();
          
          console.log('📋 SessionRouter: Database saved session state:', {
            dbHasSavedSession
          });
          
          if (dbHasSavedSession) {
            // User has a saved session according to database, check if data exists
            console.log('📥 SessionRouter: Database indicates saved session, checking for actual data...');
            const savedData = await sessionDataService.loadSessionData('accrued_financial_data');
            
            console.log('📋 SessionRouter: Session data check result', {
              hasSavedData: !!savedData,
              savedTransactionsCount: savedData?.dashboard?.transactions?.length || 0,
              hasDashboardData: !!savedData?.dashboard,
              savedDataKeys: savedData ? Object.keys(savedData) : [],
              currentStep: savedData?.dashboard?.currentStep,
              hasProcessingResults: !!savedData?.dashboard?.processingResults
            });
            
            if (savedData && savedData.dashboard?.transactions && savedData.dashboard.transactions.length > 0) {
              console.log('📋 SessionRouter: Found saved session with transactions, proceeding to main app');
              setRouteState('authenticated');
              setHasSavedSession(true);
            } else {
              // Database says we have a saved session but no data exists, clear the database state
              console.log('⚠️ SessionRouter: Database indicates saved session but no data found, clearing database state');
              await savedSessionService.clearSavedSession();
              console.log('📋 SessionRouter: No saved session data found, proceeding to upload screen');
              setRouteState('no-session');
              setHasSavedSession(false);
            }
          } else {
            // No saved session according to database
            console.log('📋 SessionRouter: No saved session according to database, proceeding to upload screen');
            setRouteState('no-session');
            setHasSavedSession(false);
          }
        } catch (error) {
          console.error('❌ SessionRouter: Error checking session:', error);
          
          // Enhanced error handling with more specific checks
          if (error instanceof Error) {
            if (error.message.includes('Auth session missing')) {
              console.log('🔒 SessionRouter: Auth session missing, redirecting to login');
              setRouteState('unauthenticated');
            } else if (error.message.includes('Failed to fetch')) {
              console.log('🌐 SessionRouter: Network error, proceeding without saved session');
              setRouteState('no-session');
              setHasSavedSession(false);
            } else if (error.message.includes('500')) {
              console.log('⚠️ SessionRouter: Server error, proceeding without saved session');
              setRouteState('no-session');
              setHasSavedSession(false);
            } else {
              console.log('❓ SessionRouter: Unknown error, proceeding without saved session');
              setRouteState('no-session');
              setHasSavedSession(false);
            }
          } else {
            console.log('❓ SessionRouter: Non-Error exception, proceeding without saved session');
            setRouteState('no-session');
            setHasSavedSession(false);
          }
        } finally {
          setSessionLoading(false);
        }
      };

      checkSession();
    }
  }, [user, authLoading, userApprovalStatus, hasCheckedSession]);

  // Handle route state changes
  useEffect(() => {
    if (routeState === 'pending-approval') {
      // If user is pending, let the pending page render
      if (userApprovalStatus === 'pending') {
        console.log('⏳ SessionRouter: User is pending, allowing pending page to render');
        // Don't redirect, just let the pending page render
      } else {
        console.log('✅ SessionRouter: User is approved, not redirecting to pending');
        // Reset route state to allow normal flow
        setRouteState('loading');
      }
    } else if (routeState === 'loading-session') {
      // If we're loading session and user is approved, transition to main app
      if (user && userApprovalStatus === 'active') {
        console.log('✅ SessionRouter: Transitioning from loading-session to main app');
        setRouteState('authenticated');
      }
      
      // Add a timeout to automatically transition after 3 seconds
      const timeout = setTimeout(() => {
        if (routeState === 'loading-session' && user && userApprovalStatus === 'active') {
          console.log('⏰ SessionRouter: Auto-transitioning from loading-session to main app after timeout');
          setRouteState('authenticated');
        }
      }, 3000);
      
      return () => clearTimeout(timeout);
    }
  }, [routeState, userApprovalStatus, user]);



  // Show appropriate content based on route state
  if (routeState === 'loading') {
    return <Preloader />;
  }
  
  // If route state is pending-approval, allow the pending page to render
  if (routeState === 'pending-approval') {
    console.log('⏳ SessionRouter: Route state is pending-approval, allowing pending page to render');
    return <>{children}</>;
  }

  if (routeState === 'unauthenticated') {
    // Allow authentication pages to render normally
    if (pathname === '/signup' || pathname === '/login' || pathname === '/auth/callback') {
      return <>{children}</>;
    }
    return <Preloader showLoginOverlay={true} />;
  }

  if (routeState === 'loading-session') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading your session...</p>
        </div>
      </div>
    );
  }

  if (routeState === 'processing-file') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Processing your file...</p>
        </div>
      </div>
    );
  }

  // User is authenticated and approved, show the main app
  // But first, double-check that user is actually approved
  if (user && userApprovalStatus === 'unknown') {
    console.log('⚠️ SessionRouter: User approval status unknown, showing loading');
    return <Preloader />;
  }
  
  // Only show main app if user is authenticated and approved
  if (user && userApprovalStatus === 'active') {
    console.log('✅ SessionRouter: User is approved, showing main app');
    return <>{children}</>;
  }
  
  // Show main app if route state is authenticated
  if (routeState === 'authenticated') {
    console.log('✅ SessionRouter: Route state is authenticated, showing main app');
    return <>{children}</>;
  }
  
  // If user is pending, let the useEffect handle the redirect
  if (user && userApprovalStatus === 'pending') {
    console.log('⏳ SessionRouter: User is pending, showing loading while useEffect redirects');
    return <Preloader />;
  }
  
  // If user is authenticated but approval status is unknown, show loading
  if (user && userApprovalStatus === 'unknown') {
    console.log('⏳ SessionRouter: User approval status unknown, showing loading');
    return <Preloader />;
  }
  
  // Fallback - show loading
  console.log('⚠️ SessionRouter: Fallback loading state');
  return <Preloader />;
} 