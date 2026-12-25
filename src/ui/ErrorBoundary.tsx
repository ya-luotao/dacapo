import { Component, type ReactNode } from 'react';
import { useT } from '../i18n/index.ts';
import { EmptyState } from './EmptyState.tsx';

export interface ErrorBoundaryProps {
  /** Resets a caught failure whenever this key changes (for example, the active route). */
  resetKey?: string | number;
  fallback: ReactNode;
  onError?: (error: unknown) => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  failed: boolean;
}

/** Catches render and lazy-chunk failures inside its subtree and resets when `resetKey` changes. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    this.props.onError?.(error);
  }

  override componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.failed && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function RouteErrorFallback({
  onReload = () => window.location.reload(),
}: {
  onReload?: () => void;
}) {
  const t = useT();
  return (
    <section className="page" role="alert">
      <h1>{t('routeError.title')}</h1>
      <EmptyState action={{ onClick: onReload, label: t('routeError.reload') }}>
        {t('routeError.body')}
      </EmptyState>
    </section>
  );
}
