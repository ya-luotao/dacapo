// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Router } from 'wouter';
import type { Dictionary, MessageKey } from '../../i18n/en.ts';
import { I18nContext, type I18nContextValue, type Translate } from '../../i18n/context.ts';
import { formatMessage, loadLocale } from '../../i18n/locale.ts';
import { createMemoryRepository } from '../../storage/repository.ts';
import type { SyncClient, SyncStatus } from '../../sync/client.ts';
import { useHashRoute } from '../hashRoute.ts';
import { ProgressPage } from '../pages/ProgressPage.tsx';
import { PracticeProvider } from '../practice/PracticeProvider.tsx';
import { createPracticeStore } from '../practice/store.ts';
import { SyncContext } from '../sync/context.ts';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function createI18n(dictionary: Dictionary): I18nContextValue {
  const translate: Translate = (key: MessageKey, vars?: Record<string, string | number>) =>
    formatMessage(dictionary[key], vars);
  return {
    locale: 'en',
    override: null,
    setOverride: () => undefined,
    noteNaming: 'letters',
    setNoteNaming: () => undefined,
    t: translate,
    translate: () => translate,
  };
}

function fakeSyncClient(status: SyncStatus): SyncClient {
  return {
    subscribe: () => () => undefined,
    getStatus: () => status,
  } as unknown as SyncClient;
}

async function waitFor(predicate: () => boolean, limitMs = 2000): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > limitMs) throw new Error('Timed out waiting for condition');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  }
}

describe('ProgressPage public profile hint and local share card', () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) cleanups.pop()!();
    localStorage.clear();
    window.location.hash = '';
  });

  async function mountProgress(syncClient: SyncClient | null = null, withSession = true) {
    // jsdom does not implement HTMLDialogElement.showModal natively.
    if (!HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function showModal() {
        this.setAttribute('open', '');
      };
    }
    if (!HTMLDialogElement.prototype.close) {
      HTMLDialogElement.prototype.close = function close() {
        this.removeAttribute('open');
        this.dispatchEvent(new Event('close'));
      };
    }

    window.location.hash = '#/progress';
    const { dictionary } = await loadLocale('en');
    const repository = createMemoryRepository();
    if (withSession) {
      await repository.putSession({
        id: 'sess-1',
        kind: 'read',
        level: 'L1',
        length: 20,
        startedAt: Date.now() - 120_000,
        endedAt: Date.now(),
        activeMs: 120_000,
        cards: 20,
        correct: 19,
        accuracy: 0.95,
        medianMs: 950,
        slowest: [],
        missed: [],
      });
    }
    const store = createPracticeStore({
      open: () => Promise.resolve({ repository, failure: null }),
      legacyLessons: () => [],
    });
    const stopStore = store.start();
    await waitFor(() => store.getStatus().loaded);

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root: Root = createRoot(host);
    cleanups.push(() => {
      act(() => root.unmount());
      stopStore();
      host.remove();
    });

    const wrap = (node: ReactNode) => (
      <I18nContext.Provider value={createI18n(dictionary)}>
        <SyncContext.Provider value={syncClient}>
          <PracticeProvider store={store}>
            <Router hook={useHashRoute}>{node}</Router>
          </PracticeProvider>
        </SyncContext.Provider>
      </I18nContext.Provider>
    );

    act(() => {
      root.render(wrap(<ProgressPage />));
    });
    await waitFor(() => host.querySelector('.progress-links') !== null);
    return { host };
  }

  it('omits public profile hint without a sync service and shows settings link when sync is available', async () => {
    const noSync = await mountProgress(null);
    expect(noSync.host.querySelector('.progress-profile-link')).toBeNull();
    expect(noSync.host.querySelector('.progress-share-button')).not.toBeNull();

    const syncOff = fakeSyncClient({
      available: true,
      phase: 'signedOut',
      account: null,
      lastSyncAt: null,
      error: null,
      profile: null,
      profileError: null,
    });
    const withSync = await mountProgress(syncOff);
    const link = withSync.host.querySelector<HTMLAnchorElement>('.progress-profile-link');
    expect(link).not.toBeNull();
    expect(link?.getAttribute('href')).toBe('#/settings');
    expect(link?.textContent).toBe('Public profile');
  });

  it('opens the local share card dialog, switches modes/themes and never includes account or sync identifiers', async () => {
    const syncSignedIn = fakeSyncClient({
      available: true,
      phase: 'idle',
      account: { id: 'acc-secret-id', email: 'private-pianist@example.com' },
      lastSyncAt: Date.now(),
      error: null,
      profile: {
        username: 'secret-handle-42',
        settings: { visibility: 'public', titles: true },
      },
      profileError: null,
    });
    const { host } = await mountProgress(syncSignedIn);
    const openBtn = host.querySelector<HTMLButtonElement>('.progress-share-button')!;
    act(() => {
      openBtn.click();
    });

    await waitFor(() => document.querySelector('.progress-share-dialog img') !== null);
    const dialog = document.querySelector<HTMLDialogElement>('.progress-share-dialog')!;
    const readSvg = () => {
      const src = dialog.querySelector<HTMLImageElement>('.share-card-preview img')!.src;
      expect(src.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
      return decodeURIComponent(src.slice('data:image/svg+xml;charset=utf-8,'.length));
    };

    // Weekly recap default card
    const weekSvg = readSvg();
    expect(weekSvg).toContain('dacapo');
    expect(weekSvg).toContain('playdacapo.com');
    expect(weekSvg).not.toContain('private-pianist@example.com');
    expect(weekSvg).not.toContain('secret-handle-42');
    expect(weekSvg).not.toContain('acc-secret-id');

    // Switch to Year grid and Ruby milestone, and dark theme
    const radios = Array.from(dialog.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    const pick = (val: string) => {
      const input = radios.find((r) => r.value === val)!;
      act(() => {
        input.click();
      });
    };

    pick('year');
    const yearSvg = readSvg();
    expect(yearSvg).toContain('Year of practice');
    expect(yearSvg).not.toContain('secret-handle-42');

    pick('ruby');
    const rubySvg = readSvg();
    expect(rubySvg).toContain('Ruby');
    expect(rubySvg).not.toContain('private-pianist@example.com');

    pick('dark');
    expect(readSvg()).toContain('#131110');

    // Save SVG triggers download cleanly without canvas
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const saveSvgBtn = Array.from(dialog.querySelectorAll('button')).find(
      (b) => b.textContent === 'Save SVG',
    )!;
    act(() => {
      saveSvgBtn.click();
    });
    expect(createUrl).toHaveBeenCalledTimes(1);
    createUrl.mockRestore();
    revokeUrl.mockRestore();
  });
});
