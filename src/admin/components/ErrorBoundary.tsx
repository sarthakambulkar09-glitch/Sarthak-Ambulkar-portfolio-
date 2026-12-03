import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let display = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(display) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        display = `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'op'} on ${parsed.path})` : ''}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: display };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08090C] text-[#F5F7FA] grid place-items-center p-6">
          <div className="cms-card max-w-lg w-full p-6 border border-[#DC263B]/50 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-[#DC263B]/20 text-[#DC263B] grid place-items-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg uppercase">Workspace Error Intercepted</h2>
                <p className="text-xs text-[#9AA2AE]">Protected error boundary caught an unhandled runtime issue.</p>
              </div>
            </div>
            <p className="text-xs font-mono-code bg-black/40 border border-white/10 rounded p-3 text-[#FFB3BB] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="cms-btn cms-btn-primary"
            >
              <RotateCcw className="w-4 h-4" /> Reload Workspace View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
