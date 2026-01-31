'use client';

import React from 'react';
import { AppIcons, IconSizes } from '../lib/iconSystem';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackComponent?: React.ComponentType<ErrorBoundaryState>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  errorId: string;
}

interface ActionButton {
  label: string;
  action: () => void;
  primary: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: Date.now().toString()
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { 
      hasError: true, 
      error,
      errorId: Date.now().toString()
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleRefresh = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallbackComponent) {
        const FallbackComponent = this.props.fallbackComponent;
        return <FallbackComponent {...this.state} />;
      }

      // Determine error type and message
      const error = this.state.error;
      let errorType = 'Application Error';
      let errorMessage = 'Something went wrong. Please try again.';
      let canRetry = true;
      let showSignIn = false;
      let actionButtons: ActionButton[] = [];

      if (error) {
        // Handle specific error types
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorType = 'Authentication Error';
          errorMessage = 'You need to sign in to access this feature.';
          canRetry = false;
          showSignIn = true;
          actionButtons = [
            { label: 'Sign In', action: this.handleGoHome, primary: true },
            { label: 'Go Home', action: this.handleGoHome, primary: false }
          ];
        } else if (error.message.includes('400') || error.message.includes('Bad Request')) {
          errorType = 'Request Error';
          errorMessage = 'There was a problem with your request. This usually happens when data is missing or invalid.';
          actionButtons = [
            { label: 'Try Again', action: this.handleRetry, primary: true },
            { label: 'Refresh Page', action: this.handleRefresh, primary: false }
          ];
        } else if (error.message.includes('500') || error.message.includes('Internal Server Error')) {
          errorType = 'Server Error';
          errorMessage = 'Our servers are having trouble. Please try again in a few minutes.';
          actionButtons = [
            { label: 'Try Again', action: this.handleRetry, primary: true },
            { label: 'Go Home', action: this.handleGoHome, primary: false }
          ];
        } else if (error.message.includes('Network') || error.message.includes('fetch')) {
          errorType = 'Network Error';
          errorMessage = 'Please check your internet connection and try again.';
          actionButtons = [
            { label: 'Try Again', action: this.handleRetry, primary: true },
            { label: 'Refresh Page', action: this.handleRefresh, primary: false }
          ];
        } else if (error.message.includes('Database') || error.message.includes('user_categorization_rules')) {
          errorType = 'Database Error';
          errorMessage = 'There was a problem connecting to our database. Your data is safe, but some features may be limited.';
          actionButtons = [
            { label: 'Continue Anyway', action: this.handleRetry, primary: true },
            { label: 'Go Home', action: this.handleGoHome, primary: false }
          ];
        } else {
          // Default actions for unknown errors
          actionButtons = [
            { label: 'Try Again', action: this.handleRetry, primary: true },
            { label: 'Go Home', action: this.handleGoHome, primary: false }
          ];
        }
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4 text-white">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <AppIcons.status.error className={`${IconSizes.sm} text-white`} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{errorType}</h2>
                  <p className="text-red-100 text-sm">Error ID: {this.state.errorId}</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <p className="text-slate-700 mb-6 leading-relaxed">
                {errorMessage}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-3">
                {actionButtons.map((button, index) => (
                  <button
                    key={index}
                    onClick={button.action}
                    className={`w-full px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                      button.primary
                        ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {button.label}
                  </button>
                ))}
              </div>

              {/* Technical Details (Development Only) */}
              {process.env.NODE_ENV === 'development' && error && (
                <details className="mt-6 p-4 bg-slate-50 rounded-lg border">
                  <summary className="text-sm font-medium text-slate-600 cursor-pointer hover:text-slate-800">
                    Technical Details
                  </summary>
                  <div className="mt-3 text-xs text-slate-500 space-y-2">
                    <div>
                      <strong>Error:</strong> {error.message}
                    </div>
                    <div>
                      <strong>Stack:</strong>
                      <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-x-auto">
                        {error.stack}
                      </pre>
                    </div>
                    {this.state.errorInfo && (
                      <div>
                        <strong>Component Stack:</strong>
                        <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-x-auto">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component for easier usage
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  return function WithErrorBoundaryComponent(props: P) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

// Hook for programmatic error handling
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const handleError = React.useCallback((error: Error) => {
    console.error('Error handled programmatically:', error);
    setError(error);
  }, []);

  const clearError = React.useCallback(() => {
    setError(null);
  }, []);

  // Throw error to trigger error boundary
  React.useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);

  return { handleError, clearError };
}

export default ErrorBoundary; 