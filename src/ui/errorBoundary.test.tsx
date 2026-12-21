// @vitest-environment jsdom
import { act, lazy, Suspense, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadLocale } from '../i18n/index.ts';
import type { LoadedLocale } from '../i18n/locale.ts';
import { ErrorBoundary, RouteErrorFallback } from './ErrorBoundary.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let locale: LoadedLocale;
let host: HTMLDivElement;
let root: Root;

beforeAll(async () => {
  locale = await loadLocale('en');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

function render(node: ReactNode) {
  act(() => {
    root.render(
      <I18nProvider initial={locale} chosen="en">
        {node}
      </I18nProvider>,
    );
  });
}

function Exploding({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('chunk failed');
  return <p data-testid="ok">Recovered</p>;
}

describe('ErrorBoundary and RouteErrorFallback', () => {
  it('renders the route fallback on error, triggers reload on click, and resets on location change', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onReload = vi.fn();

    render(
      <ErrorBoundary resetKey="/read" fallback={<RouteErrorFallback onReload={onReload} />}>
        <Exploding shouldThrow={true} />
      </ErrorBoundary>,
    );

    const alert = host.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert?.querySelector('h1')?.textContent).toBe('This page could not be loaded');
    expect(alert?.textContent).toContain('Check your connection');

    const reloadButton = alert?.querySelector<HTMLButtonElement>('button');
    expect(reloadButton?.textContent).toBe('Reload page');
    act(() => reloadButton!.click());
    expect(onReload).toHaveBeenCalledTimes(1);

    // Changing resetKey (navigating to another route) clears the failed state.
    render(
      <ErrorBoundary resetKey="/pieces" fallback={<RouteErrorFallback onReload={onReload} />}>
        <Exploding shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.querySelector('[data-testid="ok"]')?.textContent).toBe('Recovered');
  });

  it('isolates a failing lazy overlay (such as QuickJump) without crashing sibling content', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onError = vi.fn();
    const BrokenOverlay = lazy(() => Promise.reject(new Error('stale chunk')));

    await act(async () => {
      root.render(
        <I18nProvider initial={locale} chosen="en">
          <main data-testid="main-content">Still working</main>
          <ErrorBoundary resetKey="/" fallback={null} onError={onError}>
            <Suspense fallback={null}>
              <BrokenOverlay />
            </Suspense>
          </ErrorBoundary>
        </I18nProvider>,
      );
      await Promise.resolve();
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[data-testid="main-content"]')?.textContent).toBe('Still working');
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });
});
