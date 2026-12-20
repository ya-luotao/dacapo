// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import { createInputSystem, type InputSystem } from '../../input/index.ts';
import { MONITOR_KEYS_PREF, MONITOR_MIDI_PREF } from '../../output/monitor.ts';
import { OUTPUT_PREF } from '../../output/output.ts';
import { FakePort } from '../../output/testing.ts';
import { InputContext } from '../input/context.ts';
import { PracticeContext } from '../practice/context.ts';
import { createPracticeStore } from '../practice/store.ts';
import { LessonProvider } from './kit.tsx';
import Landmarks from './lessons/landmarks.en.tsx';

let locale: LoadedLocale;
let host: HTMLDivElement;
let root: Root;
let input: InputSystem;
let stop: () => void;
let port: FakePort;

beforeAll(async () => {
  locale = await loadLocale('en');
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.setItem(OUTPUT_PREF, 'builtin');
  localStorage.setItem(MONITOR_KEYS_PREF, 'off');
  localStorage.setItem(MONITOR_MIDI_PREF, 'on');
  input = createInputSystem();
  port = new FakePort();
  vi.spyOn(input.piano.port, 'send').mockImplementation(port.send.bind(port));
  vi.spyOn(input.piano.keys, 'noteOn');
  stop = input.start();
  Element.prototype.scrollTo = () => undefined;
  host = document.createElement('div');
  root = createRoot(host);
  act(() => {
    root.render(
      <I18nProvider initial={locale} chosen="en">
        <InputContext value={input}>
          <PracticeContext value={createPracticeStore()}>
            <LessonProvider slug="landmarks" language="en">
              <Landmarks />
            </LessonProvider>
          </PracticeContext>
        </InputContext>
      </I18nProvider>,
    );
  });
});

afterEach(() => {
  act(() => root.unmount());
  stop();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function click(section: string, label: string) {
  const button = [
    ...host.querySelectorAll<HTMLButtonElement>(`section:has(#${section}) button:not([data-midi])`),
  ].find((el) => el.textContent === label);
  expect(button, label).toBeDefined();
  act(() => button!.click());
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('landmark lesson playback', () => {
  it.each([
    ['intervals', 600],
    ['try-it', 480],
  ] as const)('plays both Listen notes in %s with manual keys muted', (section, gap) => {
    const start = performance.now();
    click(section, 'Listen');
    advance(2 * gap);
    expect(port.log()).toEqual([
      `on 64 v96@${start}`,
      `off 64@${start + gap - 60}`,
      `on 65 v96@${start + gap}`,
      `off 65@${start + 2 * gap - 60}`,
    ]);
    expect(input.piano.keys.noteOn).not.toHaveBeenCalled();
  });

  it('plays and lights a landmark without answering an active exercise', () => {
    click('try-it', 'Start');
    const start = performance.now();
    click('landmarks', 'G4');
    expect(host.querySelector('[data-midi="67"].is-held')).not.toBeNull();
    expect(host.querySelector('.exercise.is-active .exercise-progress')?.textContent).toBe(
      '1 of 8',
    );
    // The player can answer on the same key while the preview sounds.
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyG' }));
    });
    expect(host.querySelector('.exercise.is-active .exercise-progress')?.textContent).toBe(
      '2 of 8',
    );
    advance(700);
    expect(host.querySelector('[data-midi="67"].is-held')).not.toBeNull();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyG' }));
    });
    expect(host.querySelector('[data-midi="67"].is-held')).toBeNull();
    expect(port.log()).toEqual([`on 67 v96@${start}`, `off 67@${start + 700}`]);
    expect(input.piano.keys.noteOn).not.toHaveBeenCalled();
    expect(input.monitor.getSettings()).toEqual({ keys: false, midi: true });
  });

  it('keeps previews silent on None and still monitors manual on-screen keys', () => {
    input.monitor.set({ keys: true, midi: false });
    input.output.choose({ kind: 'none' });
    click('landmarks', 'C4');
    advance(700);
    expect(port.log()).toEqual([]);
    expect(input.piano.keys.noteOn).not.toHaveBeenCalled();
    act(() => host.querySelector<HTMLButtonElement>('[data-midi="60"]')!.click());
    expect(input.piano.keys.noteOn).toHaveBeenCalledExactlyOnceWith(60, 96);
  });

  it('releases the previous interval before playing another with key monitoring on', () => {
    input.monitor.set({ keys: true, midi: true });
    click('intervals', 'Listen');
    advance(100);
    click('intervals', 'Another');
    click('intervals', 'Listen');
    advance(1200);
    expect(port.log()).toEqual([
      'on 64 v96@0',
      'off 64@100',
      'on 65 v96@100',
      'off 65@640',
      'on 67 v96@700',
      'off 67@1240',
    ]);
    expect(input.piano.keys.noteOn).not.toHaveBeenCalled();
  });

  it('releases the current Listen note and cancels the next one on leaving', () => {
    const start = performance.now();
    click('intervals', 'Listen');
    advance(100);
    act(() => root.render(null));
    advance(1200);
    expect(port.log()).toEqual([`on 64 v96@${start}`, `off 64@${start + 100}`]);
    expect(input.hub.getState().held.size).toBe(0);
  });

  it('stops a Listen run when the output changes', () => {
    click('intervals', 'Listen');
    advance(100);
    act(() => {
      input.output.choose({ kind: 'none' });
      input.output.choose({ kind: 'builtin' });
    });
    expect(host.querySelector('.key.is-held')).toBeNull();
    advance(1200);
    expect(port.log().filter((message) => message.startsWith('on'))).toHaveLength(1);
  });
});
