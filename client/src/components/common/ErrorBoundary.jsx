import React from 'react';
import Disclaimer from './Disclaimer.jsx';

/**
 * React Error Boundary class to prevent full application crashes.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught render crash:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface-secondary dark:bg-surface-darkPrimary">
          <div className="max-w-md w-full bg-white dark:bg-surface-darkSecondary p-8 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary shadow-sm text-center">
            <h2 className="text-2xl font-bold text-primary-600 dark:text-primary-500">Something went wrong</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              An unexpected render error occurred in this view.
            </p>
            
            <Disclaimer />

            <div className="mt-6 flex flex-col gap-2">
              <a
                href="/"
                className="px-4 py-2.5 bg-primary-600 text-white rounded-xl font-bold text-sm hover:bg-primary-700 transition-all text-center"
              >
                Go to Dashboard
              </a>
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-4 py-2.5 bg-surface-tertiary dark:bg-surface-darkTertiary rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-opacity-80 transition-all"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
