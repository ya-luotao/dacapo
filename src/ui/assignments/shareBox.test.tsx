// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Shared } from '../../core/assignmentShare.ts';
import type { Dictionary, MessageKey } from '../../i18n/en.ts';
import { I18nContext, type I18nContextValue, type Translate } from '../../i18n/context.ts';
import { formatMessage, loadLocale } from '../../i18n/locale.ts';
import { sampleAssignment } from '../../storage/fixtures.ts';
import { ShareBox } from './ShareBox.tsx';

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

const shared: Shared = { kind: 'assignment', assignment: sampleAssignment(1), pieces: [] };

describe('ShareBox', () => {
  const cleanups: Array<() => void> = [];
  const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');
  const originalCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare');

  afterEach(() => {
    while (cleanups.length > 0) cleanups.pop()!();
    if (originalShare) Object.defineProperty(navigator, 'share', originalShare);
    else delete (navigator as { share?: unknown }).share;
    if (originalCanShare) Object.defineProperty(navigator, 'canShare', originalCanShare);
    else delete (navigator as { canShare?: unknown }).canShare;
  });

  async function renderBox(node: ReactNode) {
    const { dictionary } = await loadLocale('en');
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root: Root = createRoot(host);
    cleanups.push(() => {
      act(() => root.unmount());
      host.remove();
    });
    act(() => {
      root.render(
        <I18nContext.Provider value={createI18n(dictionary)}>{node}</I18nContext.Provider>,
      );
    });
    return host;
  }

  it('renders an inline SVG QR code and omits native share when navigator.share is absent', async () => {
    delete (navigator as { share?: unknown }).share;
    const host = await renderBox(
      <ShareBox shared={shared} linkHelp="assignments.share.link.help" />,
    );
    const qr = host.querySelector('svg.qr-svg');
    expect(qr).not.toBeNull();
    expect(qr?.getAttribute('role')).toBe('img');
    expect(qr?.querySelector('path')?.getAttribute('d')).toBeTruthy();

    const buttons = Array.from(host.querySelectorAll('button')).map((b) => b.textContent);
    expect(buttons).toContain('Copy link');
    expect(buttons).toContain('Save QR (SVG)');
    expect(buttons).not.toContain('Share…');
  });

  it('offers native share when navigator.share is available and calls it with title and URL', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    Object.defineProperty(navigator, 'canShare', {
      value: (data?: ShareData) => Boolean(data?.url),
      configurable: true,
    });

    const host = await renderBox(
      <ShareBox shared={shared} linkHelp="assignments.share.link.help" />,
    );
    const shareBtn = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent === 'Share…',
    );
    expect(shareBtn).toBeDefined();

    await act(async () => {
      shareBtn!.click();
      await Promise.resolve();
    });
    expect(share).toHaveBeenCalledTimes(1);
    const call = share.mock.calls[0]?.[0] as ShareData | undefined;
    expect(call?.title).toBe(shared.assignment.title);
    expect(call?.url).toContain('#/assignments/open/');
  });

  it('hides link and QR code when fileOnly is set', async () => {
    const host = await renderBox(
      <ShareBox
        shared={shared}
        fileOnly="assignments.share.fileOnly"
        linkHelp="assignments.share.link.help"
      />,
    );
    expect(host.querySelector('svg.qr-svg')).toBeNull();
    expect(host.querySelector('input[readonly]')).toBeNull();
  });
});
