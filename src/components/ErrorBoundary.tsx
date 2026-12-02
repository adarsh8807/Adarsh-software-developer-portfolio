import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EAE9E3] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#EAE9E3] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[var(--border-hairline)] bg-[#F2F1EC] dark:bg-[#151518] p-8 space-y-4">
            <p className="font-mono-tech text-xs text-[#345CFF] dark:text-[#5778FF]">
              ADARSH.DEV · RECOVERY
            </p>
            <h1 className="font-display text-2xl font-bold">
              Something went wrong displaying this view.
            </h1>
            <p className="text-sm text-[#5C5C58] dark:text-[#9C9C95] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="bg-[#111111] dark:bg-[#EAE9E3] text-[#EAE9E3] dark:text-[#111111] px-5 py-2.5 text-xs font-semibold hover:bg-[#345CFF] dark:hover:bg-[#345CFF] dark:hover:text-white transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
