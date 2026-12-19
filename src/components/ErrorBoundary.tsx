import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * V8 Safety Net: Catches any unexpected render error and offers a clean
 * reload that preserves Thomas's `localStorage` career and trophy progress.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Road to Gold ErrorBoundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 text-center bg-[#051610] text-white">
          <div className="w-full max-w-sm rounded-3xl border border-amber-300/40 bg-[#0A241B]/95 p-6 shadow-2xl space-y-4">
            <div className="text-4xl">🏊‍♂️</div>
            <h1 className="text-xl font-black text-amber-300">
              Quick Pool Timeout
            </h1>
            <p className="text-xs text-white/80 leading-relaxed">
              Something hiccuped on screen—don&apos;t worry, your career save, Legacy Points, and trophies are safely stored on this device.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="touch-btn w-full min-h-[46px] py-3 rounded-2xl bg-[#D6E800] text-[#04381D] font-black text-sm uppercase tracking-wider cursor-pointer active:scale-[0.98]"
            >
              Reload Safe Save
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
