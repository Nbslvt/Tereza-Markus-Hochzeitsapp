import React from 'react';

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
    return {
      hasError: true,
      message: error.message || 'Ein unerwarteter Fehler ist aufgetreten.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-zinc-200 p-8 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3">
              Hinweis zur Anwendung
            </p>
            <h1 className="font-serif text-3xl text-zinc-900 mb-3">
              Ansicht konnte nicht geladen werden
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed mb-6">
              Beim Laden oder Speichern der Hochzeitsdaten ist ein Fehler aufgetreten. Bitte lade
              die Seite neu oder melde dich erneut an.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#244033] text-white text-sm font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap"
            >
              Seite neu laden
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
