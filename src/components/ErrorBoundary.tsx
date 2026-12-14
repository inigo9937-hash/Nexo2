import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F7F5] dark:bg-[#11161A] text-[#1D2422] dark:text-[#EEF2F0] flex items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-6 space-y-4 text-center">
            <h1 className="text-lg font-bold">Algo no salió como esperábamos</h1>
            <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] leading-relaxed">
              Tus ajustes guardados siguen en este dispositivo. Puedes recargar la aplicación para continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] rounded-xl bg-[#5C8D76] text-white text-sm font-semibold"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
