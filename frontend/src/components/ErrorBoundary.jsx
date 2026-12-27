import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMsg: error?.message || 'Ocurrió un error inesperado al renderizar.',
    };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary capturó un error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
          <div className="max-w-md w-full rounded-3xl bg-white border border-rose-200 shadow-sm p-6 text-center space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Ups, algo falló</h2>
            <p className="text-xs text-rose-600 font-mono break-words bg-rose-50 p-3 rounded-xl">
              {this.state.errorMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-2xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              Recargar LoomDeck
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}