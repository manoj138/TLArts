import { Component } from 'react';

/**
 * Top-level React error boundary to prevent uncaught UI errors from rendering a blank screen.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Portfolio render error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#09090d] text-slate-200 flex flex-col items-center justify-center px-6 text-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#c5a059]/15 border border-[#c5a059]/40 flex items-center justify-center text-[#e8c985] font-bold text-lg">
            TA
          </div>
          <h1 className="font-['Bebas_Neue',sans-serif] text-3xl sm:text-4xl tracking-wider text-white m-0">
            Something Went Wrong
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
            A display error occurred while loading the studio portfolio. Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="bg-gradient-to-r from-[#e8c985] to-[#c5a059] hover:from-[#f5dca2] hover:to-[#e8c985] text-black font-semibold text-xs px-5 py-2.5 rounded-full cursor-pointer transition-all shadow-lg shadow-[#c5a059]/20"
          >
            Reload Portfolio
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
