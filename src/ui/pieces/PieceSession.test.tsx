// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Router } from 'wouter';

vi.mock('../notation/verovio.ts', () => ({
  prefetchVerovio: () => undefined,
}));

vi.mock('../notation/ScoreView.tsx', () => ({
  ScoreView: () => null,
}));

import { DEFAULT_SETTINGS } from '../../core/metronomeSettings.ts';
import { pieceFacts } from '../../core/pieceRecords.ts';
import { I18nContext, type I18nContextValue, type Translate } from '../../i18n/context.ts';
import type { Dictionary, MessageKey } from '../../i18n/en.ts';
import { formatMessage, loadLocale } from '../../i18n/locale.ts';
import { createInputSystem } from '../../input/index.ts';
import type { InputEvent, NoteInput } from '../../input/types.ts';
import { createMetronome } from '../../output/metronome.ts';
import { builtInPiece, loadBuiltIn } from '../../pieces/library/index.ts';
import { readScore } from '../../pieces/load.ts';
import { createMemoryRepository } from '../../storage/repository.ts';
import { useHashRoute } from '../hashRoute.ts';
import { InputContext } from '../input/context.ts';
import { createOfferStore, MetronomeContext } from '../metronome/context.ts';
import { PracticeProvider } from '../practice/PracticeProvider.tsx';
import { createPracticeStore } from '../practice/store.ts';
import { PieceSession } from './PieceSession.tsx';
import { readPiecePrefs } from './prefs.ts';
import { SHOW_KEYS_PREF } from './sessionScore.ts';
import type { OpenPiece } from './usePiece.ts';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
if (typeof Element !== 'undefined' && !Element.prototype.scrollTo) {
  Element.prototype.scrollTo = () => undefined;
}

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

async function waitFor(predicate: () => boolean, limitMs = 2000): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > limitMs) throw new Error('Timed out waiting for condition');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  }
}

async function loadOpenPiece(id: 'beethoven-ode-to-joy'): Promise<OpenPiece> {
  const xml = await loadBuiltIn(id);
  const score = readScore(xml, null);
  return {
    id,
    title: 'Ode to Joy',
    composer: 'Beethoven',
    xml,
    score,
    facts: pieceFacts(score),
    builtIn: builtInPiece(id)!,
    stored: null,
  };
}

describe('PieceSession', () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) cleanups.pop()!();
    localStorage.clear();
    window.location.hash = '';
  });

  async function mountSession(
    piece: OpenPiece,
    start?: Parameters<typeof PieceSession>[0]['start'],
  ) {
    window.location.hash = `#/pieces/${piece.id}`;
    const { dictionary } = await loadLocale('en');
    const i18nValue = createI18n(dictionary);
    const repository = createMemoryRepository();
    const store = createPracticeStore({
      open: () => Promise.resolve({ repository, failure: null }),
      legacyLessons: () => [],
    });
    const stopStore = store.start();
    await waitFor(() => store.getStatus().loaded);
    const input = createInputSystem();
    let emitInput: ((event: InputEvent) => void) | null = null;
    const fakeSource: NoteInput = {
      id: 'test-midi',
      start(onEvent) {
        emitInput = onEvent;
        return () => {
          emitInput = null;
        };
      },
    };
    const detachSource = input.hub.add(fakeSource);
    const metronome = createMetronome({
      clock: { now: () => performance.now(), every: () => () => undefined },
      context: () => null,
      settings: DEFAULT_SETTINGS,
      page: null,
    });
    const offers = createOfferStore();

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root: Root = createRoot(host);

    cleanups.push(() => {
      detachSource();
      metronome.dispose();
      act(() => root.unmount());
      stopStore();
      host.remove();
    });

    await act(async () => {
      root.render(
        <I18nContext.Provider value={i18nValue}>
          <InputContext.Provider value={input}>
            <MetronomeContext.Provider value={{ metronome, offers }}>
              <PracticeProvider store={store}>
                <Router hook={useHashRoute}>
                  <PieceSession piece={piece} start={start} />
                </Router>
              </PracticeProvider>
            </MetronomeContext.Provider>
          </InputContext.Provider>
        </I18nContext.Provider>,
      );
      await Promise.resolve();
    });

    const pressMidi = (midi: number, time = performance.now()) => {
      act(() => {
        emitInput?.({ type: 'on', midi, velocity: 80, time });
        emitInput?.({ type: 'off', midi, velocity: 0, time: time + 50 });
      });
    };

    return { host, pressMidi };
  }

  it('switches modes, persists preferences, and updates memory/rhythm controls', async () => {
    const piece = await loadOpenPiece('beethoven-ode-to-joy');
    const { host } = await mountSession(piece);

    const radio = (value: string) =>
      host.querySelector<HTMLInputElement>(`.piece-mode input[value="${value}"]`)!;

    expect(radio('wait').checked).toBe(true);
    expect(host.querySelector('.memory-peek')).toBeNull();

    act(() => {
      radio('memory').click();
    });
    expect(radio('memory').checked).toBe(true);
    expect(readPiecePrefs(piece.id).mode).toBe('memory');
    expect(host.querySelector('.memory-peek')).not.toBeNull();

    act(() => {
      radio('rhythm').click();
    });
    expect(radio('rhythm').checked).toBe(true);
    expect(readPiecePrefs(piece.id).mode).toBe('rhythm');
    expect(host.querySelector('.piece-go')?.textContent).toBe('Start');
  });

  it('advances wait steps on MIDI input, counts wrong keys, and restarts with R', async () => {
    const piece = await loadOpenPiece('beethoven-ode-to-joy');
    const { host, pressMidi } = await mountSession(piece, {
      mode: 'wait',
      hands: 'right',
      bars: { from: 1, to: 4 },
      tempo: null,
    });

    const status = () => host.querySelector('.piece-status-main')?.textContent ?? '';
    expect(status()).toContain('Bar 1 · beat 1 · step 1 of 15');

    // Wrong note (C4 = 60 instead of E4 = 64) keeps step at 1 and increments wrong count.
    pressMidi(60, 100);
    expect(status()).toContain('Bar 1 · beat 1 · step 1 of 15 · 1 wrong');

    // Correct opening notes E4, E4 advance steps.
    pressMidi(64, 200);
    expect(status()).toContain('Bar 1 · beat 2 · step 2 of 15');
    pressMidi(64, 300);
    expect(status()).toContain('Bar 1 · beat 3 · step 3 of 15');

    // Pressing R restarts the run cleanly.
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR', bubbles: true }));
    });
    expect(status()).toContain('Bar 1 · beat 1 · step 1 of 15');
    expect(status()).not.toContain('wrong');
  });

  it('manages the Options popover (Escape and outside click), quick toggles, and L loop shortcut', async () => {
    const piece = await loadOpenPiece('beethoven-ode-to-joy');
    const { host } = await mountSession(piece, {
      mode: 'wait',
      hands: 'right',
      bars: null,
      tempo: null,
    });

    const details = host.querySelector<HTMLDetailsElement>('.piece-options')!;
    const summary = details.querySelector<HTMLElement>('summary')!;
    expect(details.open).toBe(false);

    // Open and close on Escape restores focus to summary.
    act(() => {
      details.open = true;
      details.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);

    // Open and close on outside pointerdown.
    act(() => {
      details.open = true;
      document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    });
    expect(details.open).toBe(false);

    // Quick toggle for Keys updates localStorage and aria-pressed.
    const keysButton = [...host.querySelectorAll<HTMLButtonElement>('.piece-quick-toggle')].find(
      (btn) => btn.textContent?.trim() === 'Keys',
    )!;
    expect(keysButton.getAttribute('aria-pressed')).toBe('false');
    act(() => {
      keysButton.click();
    });
    expect(keysButton.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem(SHOW_KEYS_PREF)).toBe('1');

    // L shortcut loops current bar, then clears the loop when pressed again.
    const loopFrom = host.querySelector<HTMLSelectElement>('select[aria-label="Loop from bar"]')!;
    expect(loopFrom.value).toBe('');
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL', bubbles: true }));
    });
    expect(loopFrom.value).toBe('0');
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL', bubbles: true }));
    });
    expect(loopFrom.value).toBe('');
  });

  it('counts memory-mode peeks when holding KeyP in a hidden bar', async () => {
    const piece = await loadOpenPiece('beethoven-ode-to-joy');
    const { host, pressMidi } = await mountSession(piece, {
      mode: 'memory',
      hands: 'right',
      bars: { from: 1, to: 4 },
      tempo: null,
    });

    // Play bar 1 (E4, E4, F4, G4) to reach bar 2, which is hidden in the default 'alternate' stage.
    for (const [index, midi] of [64, 64, 65, 67].entries()) {
      pressMidi(midi, 100 + index * 100);
    }
    expect(host.querySelector('.piece-status-main')?.textContent).toContain('Bar 2');

    const peekBtn = host.querySelector<HTMLButtonElement>('.memory-peek')!;
    expect(peekBtn.getAttribute('aria-pressed')).toBe('false');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', bubbles: true }));
    });
    expect(peekBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('.piece-status-main')?.textContent).toContain('prompts: 1');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyP', bubbles: true }));
    });
    expect(peekBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('toggles the Plan drawer and shows RunSummary when finishing a looped wait run', async () => {
    const piece = await loadOpenPiece('beethoven-ode-to-joy');
    const { host, pressMidi } = await mountSession(piece, {
      mode: 'wait',
      hands: 'right',
      bars: { from: 1, to: 4 },
      tempo: null,
    });

    const planBtn = [...host.querySelectorAll<HTMLButtonElement>('.piece-quick-toggle')].find(
      (btn) => btn.textContent?.trim() === 'Plan',
    )!;
    expect(host.querySelector('.piece-plan')).toBeNull();
    act(() => {
      planBtn.click();
    });
    expect(host.querySelector('.piece-plan')).not.toBeNull();

    // Play the first note so the loop run starts and the Finish button appears.
    pressMidi(64, 100);
    const finishBtn = [...host.querySelectorAll<HTMLButtonElement>('.piece-actions button')].find(
      (btn) => btn.textContent?.trim() === 'Finish',
    )!;
    expect(finishBtn).toBeDefined();
    act(() => {
      finishBtn.click();
    });
    expect(host.querySelector('.piece-summary')).not.toBeNull();
  });
});
