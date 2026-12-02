import { Component } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../../shared/ui/Primitives';

export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('VSCMS route failed:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <main data-testid="route-error" className="mx-auto min-h-dvh max-w-xl px-page-gutter py-16">
      <ErrorState title="This page couldn’t load" description="Reload the page, or return home to open a different workspace." onRetry={() => window.location.reload()} />
      <Link to="/" onClick={() => this.setState({ hasError: false })} className="mt-3 inline-flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-accent">Back to home</Link>
    </main>;
  }
}
