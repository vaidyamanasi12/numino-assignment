/* -----------------------------------------------------------------------
 * Application-level error boundary.
 *
 * Wraps the entire app so that an unhandled render error in any child
 * component is caught here, logged to the console, and replaced with a
 * friendly fallback UI instead of a blank screen.
 *
 * Usage (in main.tsx):
 *   <ErrorBoundary>
 *     <App />
 *   </ErrorBoundary>
 * ----------------------------------------------------------------------- */

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Optional custom fallback UI.  If omitted the built-in fallback is used. */
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  /** Called during rendering when a descendant throws. */
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  /** Called after the error is caught — good place to log to an error service. */
  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[ErrorBoundary] Uncaught render error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    // Use the caller-supplied fallback when provided
    if (this.props.fallback) {
      return this.props.fallback;
    }

    // Built-in fallback UI
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 max-w-sm">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-xl font-semibold text-gray-800 mb-2">
            Something went wrong
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            {this.state.error?.message ?? "An unexpected error occurred."}
          </p>
          {/* Resetting state allows React to attempt rendering children again */}
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
}
