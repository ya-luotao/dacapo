// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import { en } from '../../i18n/en.ts';
import { I18nProvider } from '../../i18n/index.ts';
import { createInputHub } from '../../input/hub.ts';
import type { InputSystem } from '../../input/index.ts';
import { createPointerInput } from '../../input/pointer.ts';
import { createMidiOutput } from '../../output/output.ts';
import { FakePort } from '../../output/testing.ts';
import { InputContext } from '../input/context.ts';
import { PracticeContext } from '../practice/context.ts';
import type { PracticeData, PracticeStore, StorageStatus } from '../practice/store.ts';
import { HomeKeys } from './HomeKeys.tsx';
import { PianoCat } from './PianoCat.tsx';
import * as purr from './purr.ts';
import { Ruby } from './Ruby.tsx';
import { Specimen } from './Specimen.tsx';

let root: Root | null = null;
let host: HTMLElement;
let stopOutput: () => void;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  if (!('scrollTo' in Element.prototype)) {
    Object.defineProperty(Element.prototype, 'scrollTo', {
      value: () => undefined,
      configurable: true,
    });
  }
  host = document.createElement('div');
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  stopOutput();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function mount() {
  vi.useFakeTimers();
  const hub = createInputHub();
  const pointer = createPointerInput();
  hub.add(pointer);
  const port = new FakePort();
  const output = createMidiOutput({
    requestAccess: null,
    builtin: { port },
    page: null,
    prefs: { read: () => null, write: vi.fn() },
  });
  stopOutput = output.start();
  const system = { hub, pointer, output } as InputSystem;
  const press = vi.spyOn(pointer, 'press');
  const release = vi.spyOn(pointer, 'release');
  root = createRoot(host);
  act(() =>
    root!.render(
      createElement(I18nProvider, {
        initial: { locale: 'en', dictionary: en },
        children: createElement(InputContext, {
          value: system,
          children: [
            createElement(Specimen, { key: 'keys' }),
            createElement(PianoCat, { key: 'ruby' }),
          ],
        }),
      }),
    ),
  );

  const play = (midi: number) =>
    act(() => {
      press(1, midi, 0);
      release(1, 100);
    });
  return { press, release, play, port, output };
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('Home Specimen keyboard interaction', () => {
  it('lets Ruby play and nap only while the keyboard is quiet, without sounding any notes', () => {
    const { press, release, play, port } = mount();
    const ruby = host.querySelector<HTMLButtonElement>('.piano-cat')!;
    act(() => {
      press(1, 64, 0);
    });
    advance(1000);
    advance(20_000);
    expect(ruby.dataset.face).toBe('idle');
    act(() => {
      release(1, 21_000);
    });
    advance(6100);
    expect(ruby.dataset.face).toBe('chase');
    advance(3300);
    advance(5600);
    expect(ruby.dataset.face).toBe('yawn');
    advance(2500);
    expect(ruby.dataset.face).toBe('sleep');
    expect(port.sent).toEqual([]);
    play(67);
    expect(ruby.dataset.face).toBe('wink');
    expect(host.querySelector('.specimen-name')?.textContent).toBe('G4');
  });

  it('recognizes a visit and a pet, without greeting again on a quick tab switch', () => {
    mount();
    const ruby = host.querySelector<HTMLButtonElement>('.piano-cat')!;
    const hidden = vi.spyOn(document, 'hidden', 'get');
    function visible(show: boolean) {
      hidden.mockReturnValue(!show);
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
    }
    expect(ruby.textContent).toBe(en['home.pet']);
    visible(false);
    advance(300_000);
    visible(true);
    expect(ruby.textContent).toBe(en['home.welcome']);
    act(() => ruby.click());
    expect(ruby.textContent).toBe(en['home.purr']);
    advance(2200);
    visible(false);
    advance(4000);
    visible(true);
    expect(ruby.textContent).toBe(en['home.pet']);
    visible(false);
    advance(300_000);
    visible(true);
    expect(ruby.textContent).toBe(en['home.friend']);
    advance(3500);
    expect(ruby.textContent).toBe(en['home.pet']);
  });

  it('sustains a single purr across pets without playing notes or advancing the quiz', () => {
    const { play, output, port } = mount();
    const stop = vi.fn();
    const start = vi.spyOn(purr, 'startPurr').mockReturnValue(stop);
    const ruby = host.querySelector<HTMLButtonElement>('button[aria-label="Pet Ruby"]')!;
    act(() => host.querySelector<HTMLButtonElement>('.specimen button')!.click());
    act(() => ruby.click());
    advance(1500);
    act(() => ruby.click());
    advance(700);
    expect(start).toHaveBeenCalledTimes(1);
    expect(stop).not.toHaveBeenCalled();
    expect(ruby.textContent).toContain(en['home.purr']);
    expect(host.querySelector('strong')?.textContent).toBe('0 / 3');
    expect(port.sent).toEqual([]);
    play(64);
    expect(stop).toHaveBeenCalledTimes(1);
    expect(host.querySelector('strong')?.textContent).toBe('1 / 3');
    act(() => ruby.click());
    act(() => output.choose({ kind: 'none' }));
    expect(stop).toHaveBeenCalledTimes(2);
    act(() => ruby.click());
    expect(start).toHaveBeenCalledTimes(2);
    expect(ruby.textContent).toContain(en['home.purr']);
    advance(2500);
    expect(ruby.textContent).toContain(en['home.pet']);
  });

  it('gives directions on a miss, counts only matches and returns to free exploration', () => {
    const { play, port } = mount();
    const status = () => host.querySelector('[role="status"]')?.textContent;
    act(() => host.querySelector('button')!.click());
    expect(host.querySelector('.is-lit')).toBeNull();
    play(52);
    expect(status()).toContain('higher');
    play(65);
    expect(status()).toContain('lower');
    play(64);
    play(67);
    expect(host.querySelector('strong')?.textContent).toBe('2 / 3');
    play(60);
    expect(status()).toBe(en['home.quiz.done']);
    expect(host.querySelectorAll('.engraved-note')).toHaveLength(3);
    expect(
      Array.from(host.querySelectorAll('rect.is-lit'), (key) => key.getAttribute('data-midi')),
    ).toEqual(['60', '64', '67']);
    play(62);
    expect(host.querySelectorAll('.engraved-note')).toHaveLength(1);
    expect(host.querySelectorAll('rect.is-lit')).toHaveLength(1);
    expect(host.querySelector('.specimen-name')?.textContent).toBe('D4');
    expect(status()).toBe(en['home.specimen.caption']);
    advance(2000);
    expect(port.sent).toEqual([]);
  });

  it('answers the final note with one C major chord, then releases all three keys', () => {
    const { play, port } = mount();
    act(() => host.querySelector('button')!.click());
    play(64);
    play(67);
    advance(1500);
    play(60);
    expect(port.sent).toEqual([]);
    advance(2000);
    expect(port.sent.map(({ data }) => data.slice(0, 2))).toEqual([
      [0x90, 60],
      [0x90, 64],
      [0x90, 67],
      [0x80, 60],
      [0x80, 64],
      [0x80, 67],
    ]);
    expect(new Set(port.sent.slice(0, 3).map(({ time }) => time)).size).toBe(1);
  });

  it('plays and highlights a clicked key on the specimen keyboard', () => {
    const { press, release } = mount();
    const key = host.querySelector('.specimen-keys rect[data-midi="67"]')!;
    expect(key).not.toBeNull();

    act(() => {
      key.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    });

    expect(press).toHaveBeenCalledTimes(1);
    expect(press.mock.calls[0]![1]).toBe(67);
    expect(host.querySelector('.specimen')?.getAttribute('data-played')).toBe('true');
    expect(host.querySelector('.specimen-name')?.textContent).toBe('G4');
    expect(key.classList.contains('is-lit')).toBe(true);

    act(() => {
      key.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    });
    expect(release).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.specimen')?.getAttribute('data-played')).toBeNull();
  });

  it('ignores notes while either a native <dialog open> or a [role="dialog"] is open', () => {
    const { play } = mount();
    expect(host.querySelector('.specimen-name')?.textContent).toBe('E4');

    const ariaDialog = document.createElement('div');
    ariaDialog.setAttribute('role', 'dialog');
    document.body.append(ariaDialog);
    play(67);
    expect(host.querySelector('.specimen-name')?.textContent).toBe('E4');
    ariaDialog.remove();

    const nativeDialog = document.createElement('dialog');
    nativeDialog.setAttribute('open', '');
    document.body.append(nativeDialog);
    play(67);
    expect(host.querySelector('.specimen-name')?.textContent).toBe('E4');
    nativeDialog.remove();

    play(67);
    expect(host.querySelector('.specimen-name')?.textContent).toBe('G4');
  });
});

describe('HomeKeys dialog guard', () => {
  it('ignores MIDI keys while a native <dialog open> or [role="dialog"] is open', () => {
    const midiListeners = new Set<(midi: number) => void>();
    const hub = createInputHub();
    const pointer = createPointerInput();
    const port = new FakePort();
    const output = createMidiOutput({
      requestAccess: null,
      builtin: { port },
      page: null,
      prefs: { read: () => null, write: vi.fn() },
    });
    stopOutput = output.start();
    const system = {
      hub,
      pointer,
      output,
      onMidiKey(listener: (midi: number) => void) {
        midiListeners.add(listener);
        return () => void midiListeners.delete(listener);
      },
    } as unknown as InputSystem;
    const loc = memoryLocation({ path: '/', record: true });

    root = createRoot(host);
    act(() =>
      root!.render(
        createElement(I18nProvider, {
          initial: { locale: 'en', dictionary: en },
          children: createElement(InputContext, {
            value: system,
            children: createElement(Router, {
              hook: loc.hook,
              children: createElement(HomeKeys, { next: { href: '/read', name: 'Read' } }),
            }),
          }),
        }),
      ),
    );

    const strikeMidi = (midi: number) =>
      act(() => {
        for (const listener of midiListeners) listener(midi);
      });

    const ariaDialog = document.createElement('div');
    ariaDialog.setAttribute('role', 'dialog');
    document.body.append(ariaDialog);
    strikeMidi(60);
    expect(loc.history).toEqual(['/']);
    ariaDialog.remove();

    const nativeDialog = document.createElement('dialog');
    nativeDialog.setAttribute('open', '');
    document.body.append(nativeDialog);
    strikeMidi(60);
    expect(loc.history).toEqual(['/']);
    nativeDialog.remove();

    strikeMidi(60);
    expect(loc.history).toEqual(['/', '/read']);
  });
});

describe('Ruby wardrobe modal guard', () => {
  it('guards showModal() with !dialog.open so re-renders never throw InvalidStateError', () => {
    const hub = createInputHub();
    const pointer = createPointerInput();
    const port = new FakePort();
    const output = createMidiOutput({
      requestAccess: null,
      builtin: { port },
      page: null,
      prefs: { read: () => null, write: vi.fn() },
    });
    stopOutput = output.start();
    const system = { hub, pointer, output } as InputSystem;

    const snapshot: PracticeData = {
      attempts: [],
      stats: {},
      sessions: [],
      pieces: [],
      answers: [],
      reviewOff: [],
      assignments: [],
      lessons: [],
    };
    const status: StorageStatus = { state: 'saved', loaded: true, read: true, persisted: null };
    const store = {
      subscribe: () => () => undefined,
      getSnapshot: () => snapshot,
      subscribeStatus: () => () => undefined,
      getStatus: () => status,
    } as unknown as PracticeStore;

    const origShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
    const origClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
    const showModalSpy = vi.fn(function (this: HTMLDialogElement) {
      if (this.open) {
        throw new DOMException(
          "Failed to execute 'showModal' on 'HTMLDialogElement': The element already has an 'open' attribute.",
          'InvalidStateError',
        );
      }
      this.setAttribute('open', '');
    });
    const closeSpy = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    });
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      value: showModalSpy,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
      value: closeSpy,
      configurable: true,
      writable: true,
    });

    try {
      const loc = memoryLocation({ path: '/' });
      document.body.append(host);
      root = createRoot(host);
      const renderTree = () =>
        createElement(I18nProvider, {
          initial: { locale: 'en', dictionary: en },
          children: createElement(InputContext, {
            value: system,
            children: createElement(PracticeContext, {
              value: store,
              children: createElement(Router, {
                hook: loc.hook,
                children: createElement(Ruby),
              }),
            }),
          }),
        });

      act(() => root!.render(renderTree()));
      const tag = host.querySelector<HTMLButtonElement>('.ruby-tag')!;
      act(() => tag.click());

      const dialog = document.body.querySelector<HTMLDialogElement>('dialog.ruby-room')!;
      expect(dialog).not.toBeNull();
      expect(dialog.open).toBe(true);
      expect(showModalSpy).toHaveBeenCalledTimes(1);

      // Interacting with outfit buttons re-renders Wardrobe while open; showModal must not re-fire.
      const outfits = Array.from(dialog.querySelectorAll<HTMLButtonElement>('.ruby-shelf button'));
      act(() => outfits[1]!.click());
      act(() => root!.render(renderTree()));
      expect(showModalSpy).toHaveBeenCalledTimes(1);
      expect(dialog.open).toBe(true);

      // Closing tears down the modal cleanly.
      const closeBtn = dialog.querySelector<HTMLButtonElement>('.drawer-close')!;
      act(() => closeBtn.click());
      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(document.body.querySelector('dialog.ruby-room')).toBeNull();
    } finally {
      host.remove();
      if (origShowModal) {
        Object.defineProperty(HTMLDialogElement.prototype, 'showModal', origShowModal);
      } else {
        delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal;
      }
      if (origClose) {
        Object.defineProperty(HTMLDialogElement.prototype, 'close', origClose);
      } else {
        delete (HTMLDialogElement.prototype as { close?: unknown }).close;
      }
    }
  });
});
