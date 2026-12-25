// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Dictionary, MessageKey } from '../i18n/en.ts';
import { I18nContext, type I18nContextValue, type Translate } from '../i18n/context.ts';
import { formatMessage, loadLocale } from '../i18n/locale.ts';
import { CopyPracticeLink } from './CopyPracticeLink.tsx';
import { earStart } from './ear/start.ts';
import { splitRoute } from './hashRoute.ts';
import { readPiecePrefs, withStart } from './pieces/prefs.ts';
import { readStart } from './read/start.ts';
import { startChoices } from './scales/prefs.ts';
import {
  levelStartPath,
  parseLevelStart,
  parsePieceStart,
  parseScaleStart,
  pieceStartPath,
  practiceShareUrl,
  scaleStartPath,
  startLoop,
} from './startParams.ts';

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

describe('CopyPracticeLink and practice deep-link round-trips', () => {
  const cleanups: Array<() => void> = [];
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

  afterEach(() => {
    while (cleanups.length > 0) cleanups.pop()!();
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
    else delete (navigator as { clipboard?: unknown }).clipboard;
  });

  async function render(node: ReactNode) {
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

  it('copies a startParams-compatible URL and shows feedback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const path = pieceStartPath('petzold-minuet-in-g', {
      bars: { from: 0, to: 7 },
      hands: 'left',
      mode: 'rhythm',
      tempo: 80,
    });
    const host = await render(<CopyPracticeLink path={path} />);
    const button = host.querySelector<HTMLButtonElement>('button.practice-copy-link')!;
    expect(button.textContent).toBe('Copy link to this practice');

    await act(async () => {
      button.click();
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedUrl = writeText.mock.calls[0]![0] as string;
    expect(copiedUrl).toBe(practiceShareUrl(path));
    expect(button.textContent).toBe('Link copied');

    // Opening the copied URL restores the exact piece settings.
    const hashRoute = copiedUrl.slice(copiedUrl.indexOf('#') + 1);
    const { path: routePath, search } = splitRoute(hashRoute);
    expect(routePath).toBe('/pieces/petzold-minuet-in-g');
    const parsed = parsePieceStart(search);
    expect(parsed).toEqual({
      bars: { from: 1, to: 8 },
      hands: 'left',
      mode: 'rhythm',
      tempo: 80,
    });
    expect(startLoop(parsed, 32)).toEqual({ from: 0, to: 7 });
    expect(withStart(readPiecePrefs('petzold-minuet-in-g'), parsed)).toMatchObject({
      hands: 'left',
      mode: 'rhythm',
      tempo: 80,
    });
  });

  it('round-trips copied links for Scales, Read, Ear and Harmony through their start parsers', () => {
    // Scales
    const scaleUrl = practiceShareUrl(
      scaleStartPath({ exercise: 'harmonicMinor:A:2:both', click: { bpm: 84, perBeat: 4 } }),
      'https://playdacapo.com/',
    );
    const scaleRoute = splitRoute(scaleUrl.slice(scaleUrl.indexOf('#') + 1));
    expect(scaleRoute.path).toBe('/scales');
    expect(startChoices(parseScaleStart(scaleRoute.search))).toEqual({
      exercise: { type: 'harmonicMinor', tonic: 'A', octaves: 2, hands: 'both' },
      click: { on: true, bpm: 84, perBeat: 4 },
    });

    // Read (notes, theory, rhythm, sight)
    for (const [family, level] of [
      ['notes', 'L4'],
      ['keySignature', 'KS3'],
      ['rhythm', 'R3'],
      ['sight', 'F2'],
    ] as const) {
      const url = practiceShareUrl(
        levelStartPath('read', { family, level }),
        'https://playdacapo.com/',
      );
      const route = splitRoute(url.slice(url.indexOf('#') + 1));
      expect(route.path).toBe('/read');
      expect(readStart(parseLevelStart(route.search))).not.toBeNull();
    }

    // Ear (interval, rhythmEar, tune)
    for (const [family, level] of [
      ['interval', 'I3'],
      ['rhythmEar', 'R2'],
      ['tune', 'trad-amazing-grace'],
    ] as const) {
      const url = practiceShareUrl(
        levelStartPath('ear', { family, level }),
        'https://playdacapo.com/',
      );
      const route = splitRoute(url.slice(url.indexOf('#') + 1));
      expect(route.path).toBe('/ear');
      expect(earStart(parseLevelStart(route.search))).not.toBeNull();
    }

    // Harmony (chordSymbol)
    const harmonyUrl = practiceShareUrl(
      levelStartPath('harmony', { family: 'chordSymbol', level: 'H4' }),
      'https://playdacapo.com/',
    );
    const harmonyRoute = splitRoute(harmonyUrl.slice(harmonyUrl.indexOf('#') + 1));
    expect(harmonyRoute.path).toBe('/harmony');
    expect(parseLevelStart(harmonyRoute.search)).toEqual({ family: 'chordSymbol', level: 'H4' });
  });
});
