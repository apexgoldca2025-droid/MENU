import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error de aplicación:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#090a0d] text-[#f5f7fa]">
          <div className="max-w-md w-full rounded-2xl border border-[#252a34] bg-[#14171d] p-6 text-center">
            <h1 className="font-display text-xl font-bold text-[#f4c43f]">
              Algo salió mal
            </h1>
            <p className="mt-2 text-sm text-[#9aa3b2]">
              No se pudo cargar el menú correctamente. Intenta recargar la página.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center min-h-[42px] px-5 rounded-xl bg-[#f4c43f] text-[#111215] text-sm font-bold"
            >
              Recargar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
