import React from 'react';
import { AlertTriangle, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * ErrorBoundary Component
 * Captures JavaScript rendering errors anywhere in the child component tree,
 * logs the errors, and displays a graceful fallback UI instead of crashing the app.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[YourTicket ErrorBoundary] Error capturat:', error, errorInfo);
    this.setState({ errorInfo });
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback({
          error: this.state.error,
          resetError: this.handleReset,
        });
      }

      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6 my-10 max-w-2xl mx-auto">
          <div className="w-full rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-amber-500/25 p-7 sm:p-9 shadow-editorial dark:shadow-glass-dark text-center space-y-6 relative overflow-hidden transition-all duration-300">
            {/* Background ambient glow */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-sm">
              <AlertTriangle className="w-8 h-8 stroke-[1.75]" />
            </div>

            {/* Title & Message */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/20 inline-block">
                Capa de Protecció d'Errors
              </span>
              <h2 className="font-display text-2xl font-black text-paper-text dark:text-white">
                Hem trobat un problema inesperat
              </h2>
              <p className="text-xs sm:text-sm text-paper-muted dark:text-slate-400 font-mono leading-relaxed max-w-lg mx-auto">
                La plataforma ha protegit la teva sessió per evitar que l'aplicació es tanqui. Pots reintentar l'acció o tornar a la cartellera principal.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reintentar</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-paper-text dark:text-white text-xs font-semibold transition-all border border-black/5 dark:border-white/5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Anar a l'Inici</span>
              </button>

              <button
                type="button"
                onClick={this.handleReload}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white text-xs font-mono transition-colors cursor-pointer"
              >
                <span>Recarregar pàgina</span>
              </button>
            </div>

            {/* Collapsible Error Debug Details */}
            {this.state.error && (
              <div className="pt-4 border-t border-black/5 dark:border-white/5 text-left">
                <button
                  type="button"
                  onClick={this.toggleDetails}
                  className="flex items-center justify-between w-full text-[11px] font-mono text-paper-muted dark:text-slate-400 hover:text-amber-500 transition-colors cursor-pointer py-1"
                >
                  <span>Detalls tècnics de l'error</span>
                  {this.state.showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {this.state.showDetails && (
                  <div className="mt-2 p-3 rounded-2xl bg-black/5 dark:bg-black/40 border border-black/10 dark:border-white/10 text-[11px] font-mono text-rose-600 dark:text-rose-400 overflow-x-auto max-h-40">
                    <p className="font-bold">{this.state.error?.toString()}</p>
                    {this.state.errorInfo?.componentStack && (
                      <pre className="text-[10px] text-paper-muted dark:text-slate-400 mt-2 whitespace-pre-wrap">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
