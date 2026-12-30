// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { ChordSymbol } from '../../core/chordSymbols.ts';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import { SymbolText } from './SymbolText.tsx';

describe('SymbolText', () => {
  let loaded: Record<'en' | 'de', LoadedLocale>;
  let host: HTMLDivElement;
  let root: Root;

  beforeAll(async () => {
    const [en, de] = await Promise.all([loadLocale('en'), loadLocale('de')]);
    loaded = { en, de };
  });

  beforeEach(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function renderSymbol(symbol: ChordSymbol, locale: 'en' | 'de'): string {
    act(() =>
      root.render(
        <I18nProvider key={locale} initial={loaded[locale]} chosen={locale}>
          <SymbolText symbol={symbol} />
        </I18nProvider>,
      ),
    );
    return host.textContent ?? '';
  }

  it('prints B natural and B sharp as H and H♯ in German, keeping B♭ on root and bass', () => {
    const cases: readonly [ChordSymbol, string, string][] = [
      [{ root: { step: 'B', alter: 0 }, quality: 'min7', bass: null }, 'Hm7', 'Bm7'],
      [{ root: { step: 'B', alter: -1 }, quality: 'dom7', bass: null }, 'B♭7', 'B♭7'],
      [{ root: { step: 'B', alter: 1 }, quality: 'maj', bass: null }, 'H♯', 'B♯'],
      [
        { root: { step: 'G', alter: 0 }, quality: 'maj', bass: { step: 'B', alter: 0 } },
        'G/H',
        'G/B',
      ],
      [
        { root: { step: 'G', alter: 0 }, quality: 'maj', bass: { step: 'B', alter: -1 } },
        'G/B♭',
        'G/B♭',
      ],
      [
        { root: { step: 'G', alter: 0 }, quality: 'maj', bass: { step: 'B', alter: 1 } },
        'G/H♯',
        'G/B♯',
      ],
      [{ root: { step: 'F', alter: 1 }, quality: 'min7', bass: null }, 'F♯m7', 'F♯m7'],
    ];

    for (const [symbol, deText, enText] of cases) {
      expect(renderSymbol(symbol, 'de')).toBe(deText);
      expect(renderSymbol(symbol, 'en')).toBe(enText);
    }
  });
});
