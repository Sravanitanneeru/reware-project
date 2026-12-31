import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured cleanly by UI fallback
  }

  handleRecover = () => {
    try {
      window.localStorage.removeItem('rewear_display_prefs');
      window.localStorage.removeItem('rewear_sidebar_collapsed');
    } catch {
      // Ignore storage access restrictions
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F6EF] text-[#252A26] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DCE4DC] rounded-2xl p-8 text-center shadow-sm">
            <AlertCircle className="w-10 h-10 text-[#991B1B] mx-auto mb-3" aria-hidden="true" />
            <h1 className="font-display text-2xl font-medium text-[#174D35]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#525D55] mt-2 leading-relaxed">
              The dashboard encountered an unexpected error and prevented a crash. Your sample filing data is safe.
            </p>
            <p className="font-mono text-xs text-[#647067] bg-[#F8F6EF] rounded-lg p-2.5 mt-3 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#174D35] text-[#FFFFFF] rounded-xl hover:bg-[#103827] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
