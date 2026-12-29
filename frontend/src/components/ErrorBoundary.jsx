import { Component } from 'react';

// Catches a crash while drawing a page, so people see a message instead of a blank screen.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-[60dvh] place-items-center px-4 text-center">
        <div>
          <p className="font-display text-2xl font-semibold text-ink">Something went wrong</p>
          <p className="mt-2 text-muted">Reload the page to try again. Your saved trips are safe.</p>
          <div className="mt-6 flex justify-center gap-2">
            <button onClick={() => window.location.reload()} className="btn-primary">Reload</button>
            <a href="/dashboard" className="btn-ghost">Go to dashboard</a>
          </div>
        </div>
      </div>
    );
  }
}
