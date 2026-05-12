import { Component, ErrorInfo, ReactNode } from "react";
import {
  AlertCircle,
  RefreshCw,
  Home,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });
    // Optional: Log the error to an external logging service here
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
    window.location.href = "/";
  };

  private toggleDetails = () => {
    this.setState((prevState) => ({ showDetails: !prevState.showDetails }));
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans selection:bg-rose-500/10 selection:text-rose-500">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden transition-all duration-300">
            {/* Header / Accent Bar */}
            <div className="h-2 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500" />

            <div className="p-8 space-y-6">
              {/* Illustration Icon */}
              <div className="flex justify-center">
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100/50 animate-bounce-subtle">
                  <AlertCircle className="w-12 h-12 text-rose-500" />
                </div>
              </div>

              {/* Error Message Header */}
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Oops, Something Went Wrong!
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  An unexpected error occurred, and this page could not be
                  displayed correctly.
                </p>
              </div>

              {/* Actions Section */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  onClick={this.handleReset}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-all duration-200 active:scale-98"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reload Page
                </button>
                <button
                  onClick={this.handleGoHome}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl shadow-xs transition-all duration-200 active:scale-98"
                >
                  <Home className="w-4 h-4" />
                  Back to Home
                </button>
              </div>

              {/* Developer Debug Details Panel */}
              {this.state.error && (
                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={this.toggleDetails}
                    className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    <span>Debug Information (For Developers)</span>
                    {this.state.showDetails ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {this.state.showDetails && (
                    <div className="mt-3 text-left bg-slate-950 text-slate-300 rounded-xl p-4 text-xs font-mono overflow-auto max-h-48 shadow-inner border border-slate-800 leading-relaxed scrollbar-thin">
                      <p className="text-rose-400 font-bold mb-1">
                        {this.state.error.toString()}
                      </p>
                      {this.state.errorInfo?.componentStack && (
                        <pre className="whitespace-pre-wrap text-[10px] text-slate-400">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
