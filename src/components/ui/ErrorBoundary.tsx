import React from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering failure occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[NEXUS ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[320px] flex flex-col items-center justify-center p-6 bg-nexus-card border border-nexus-critical/40 rounded-lg text-center">
          <AlertOctagon className="w-10 h-10 text-nexus-critical mb-3" />
          <h2 className="text-base font-semibold text-nexus-text">
            Module Render Interrupted
          </h2>
          <p className="text-xs text-nexus-muted mt-1 max-w-md font-mono">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded bg-nexus-green text-black hover:brightness-110 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Recover View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
