// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { en } from '../../i18n/en.ts';
import { I18nProvider } from '../../i18n/index.ts';
import type { InputSystem, MidiStatus, PointerInput } from '../../input/index.ts';
import { InputContext } from '../input/context.ts';
import { Piano } from './Piano.tsx';

let root: Root | null = null;
let host: HTMLElement;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.append(host);
  Element.prototype.scrollTo = () => undefined;
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  host.remove();
  localStorage.clear();
});

const POINTER: PointerInput = {
  press: () => undefined,
  release: () => undefined,
  isDown: () => false,
} as unknown as PointerInput;

function makeInput(state: MidiStatus['state'], octave = 4): InputSystem {
  const status = { state } as MidiStatus;
  return {
    midi: {
      subscribeStatus: () => () => undefined,
      getStatus: () => status,
    },
    keyboard: {
      subscribeOctave: () => () => undefined,
      getOctave: () => octave,
    },
  } as unknown as InputSystem;
}

function renderPiano(
  props: Partial<Parameters<typeof Piano>[0]> = {},
  input: InputSystem | null = null,
) {
  if (root) act(() => root!.unmount());
  root = createRoot(host);
  const el = createElement(Piano, {
    held: new Map<number, number>(),
    sustained: new Set<number>(),
    pointer: POINTER,
    range: [48, 72] as const,
    ...props,
  });
  act(() =>
    root!.render(
      createElement(I18nProvider, {
        initial: { locale: 'en', dictionary: en },
        children: input ? createElement(InputContext, { value: input, children: el }) : el,
      }),
    ),
  );
}

describe('Piano keyboard keycaps', () => {
  it('shows A–K keycaps for the active computer-keyboard octave when no MIDI device is connected', () => {
    renderPiano({}, makeInput('no-device', 4));
    expect(host.querySelector('[data-midi="60"] .key-shortcut')?.textContent).toBe('A');
    expect(host.querySelector('[data-midi="61"] .key-shortcut')?.textContent).toBe('W');
    expect(host.querySelector('[data-midi="72"] .key-shortcut')?.textContent).toBe('K');
    expect(host.querySelector('[data-midi="59"] .key-shortcut')).toBeNull();
    expect(
      host.querySelector('[data-midi="60"] .key-shortcut')?.classList.contains('is-raised'),
    ).toBe(true);
  });

  it('hides keycaps when a MIDI keyboard is connected, in still mode, or when keyNames are given', () => {
    renderPiano({}, makeInput('connected', 4));
    expect(host.querySelector('.key-shortcut')).toBeNull();

    renderPiano({ still: true }, makeInput('no-device', 4));
    expect(host.querySelector('.key-shortcut')).toBeNull();

    renderPiano({ keyNames: new Map([[60, 'C']]) }, makeInput('no-device', 4));
    expect(host.querySelector('.key-shortcut')).toBeNull();
  });

  it('renders cleanly without InputContext', () => {
    renderPiano({}, null);
    expect(host.querySelector('.key-shortcut')).toBeNull();
    expect(host.querySelector('[data-midi="60"]')).not.toBeNull();
  });
});

describe('Piano keyboard focus and roving tabindex', () => {
  it('exposes a single tab stop at middle C (or range centre) and moves focus with arrow/octave/home/end keys', () => {
    renderPiano({ range: [48, 72] as const }, null);
    const tabbable = () =>
      Array.from(host.querySelectorAll<HTMLButtonElement>('button[tabindex="0"]'));
    expect(tabbable().map((b) => b.dataset.midi)).toEqual(['60']);

    const c4 = host.querySelector<HTMLButtonElement>('button[data-midi="60"]')!;
    act(() => c4.focus());
    expect(document.activeElement).toBe(c4);

    // ArrowRight -> C#4 (61)
    act(() => {
      c4.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
      );
    });
    const cs4 = host.querySelector<HTMLButtonElement>('button[data-midi="61"]')!;
    expect(document.activeElement).toBe(cs4);
    expect(tabbable().map((b) => b.dataset.midi)).toEqual(['61']);

    // PageUp -> C#5 clamped to high (72)
    act(() => {
      cs4.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true, cancelable: true }),
      );
    });
    const c5 = host.querySelector<HTMLButtonElement>('button[data-midi="72"]')!;
    expect(document.activeElement).toBe(c5);
    expect(tabbable().map((b) => b.dataset.midi)).toEqual(['72']);

    // PageDown -> C4 (60)
    act(() => {
      c5.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }),
      );
    });
    expect(document.activeElement).toBe(c4);

    // Home -> low (48), ArrowLeft clamps at low
    act(() => {
      c4.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }),
      );
    });
    const c3 = host.querySelector<HTMLButtonElement>('button[data-midi="48"]')!;
    expect(document.activeElement).toBe(c3);
    act(() => {
      c3.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
      );
    });
    expect(document.activeElement).toBe(c3);

    // End -> high (72)
    act(() => {
      c3.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }),
      );
    });
    expect(document.activeElement).toBe(c5);
  });

  it('activates the focused key on keyboard click (detail === 0) without breaking pointer press', () => {
    const press = vi.fn();
    const release = vi.fn();
    const pointer = { press, release, isDown: () => false } as unknown as PointerInput;
    renderPiano({ range: [48, 72] as const, pointer }, null);

    const c4 = host.querySelector<HTMLButtonElement>('button[data-midi="60"]')!;
    act(() => {
      c4.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
    });
    expect(press).toHaveBeenCalledTimes(1);
    expect(press.mock.calls[0]![0]).toBe(-1);
    expect(press.mock.calls[0]![1]).toBe(60);
    expect(release).toHaveBeenCalledTimes(1);

    // Mouse clicks (detail >= 1) do not double-trigger via onKeyActivate.
    act(() => {
      c4.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    });
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('picks a centre tab stop when middle C is outside range and omits tabindex in still mode', () => {
    renderPiano({ range: [72, 84] as const }, null);
    const tabbable = Array.from(host.querySelectorAll<HTMLButtonElement>('button[tabindex="0"]'));
    expect(tabbable).toHaveLength(1);
    expect(Number(tabbable[0]!.dataset.midi)).toBeGreaterThanOrEqual(72);
    expect(Number(tabbable[0]!.dataset.midi)).toBeLessThanOrEqual(84);

    renderPiano({ range: [48, 72] as const, still: true }, null);
    expect(host.querySelectorAll('[tabindex]')).toHaveLength(0);
  });
});
