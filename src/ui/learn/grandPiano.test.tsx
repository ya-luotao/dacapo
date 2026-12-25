// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import type { InputSystem } from '../../input/index.ts';
import { InputContext } from '../input/context.ts';
import { GrandPiano, type GrandPianoCopy } from './GrandPiano.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const COPY: GrandPianoCopy = {
  label: 'Grand piano action',
  speeds: { real: 'Real time', slow4: '4x slower', slow10: '10x slower' },
  pedals: { soft: 'Soft', sostenuto: 'Sostenuto', sustain: 'Sustain' },
  phases: {
    rest: 'at rest',
    down: 'key going down',
    free: 'hammer flying free',
    strike: 'hammer strikes the strings',
    checked: 'backcheck holds the hammer',
    repeat: 'ready to repeat',
    release: 'key rising',
    ringing: 'strings ringing',
    damped: 'damper stops the strings',
  },
  touring: 'Demo',
};

let locale: LoadedLocale;
let host: HTMLDivElement;
let root: Root;

beforeAll(async () => {
  if (!('scrollTo' in Element.prototype)) {
    Object.defineProperty(Element.prototype, 'scrollTo', {
      value: () => undefined,
      configurable: true,
    });
  }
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
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mountGrandPiano() {
  const hubState = {
    held: new Map<number, number>(),
    sustained: new Set<number>(),
    sustain: false,
  };
  const input = {
    hub: {
      subscribe: () => () => undefined,
      getState: () => hubState,
      onEvent: () => () => undefined,
    },
    pointer: {
      press: () => undefined,
      release: () => undefined,
      isDown: () => false,
    },
    keyboard: {
      subscribeOctave: () => () => undefined,
      getOctave: () => 4,
    },
  } as unknown as InputSystem;

  act(() => {
    root.render(
      <I18nProvider initial={locale} chosen="en">
        <InputContext value={input}>
          <GrandPiano copy={COPY} />
        </InputContext>
      </I18nProvider>,
    );
  });
}

describe('GrandPiano fetch resilience', () => {
  it('does not inject non-OK responses into the figure container', async () => {
    const textSpy = vi.fn(() => Promise.resolve('<html>502 Bad Gateway</html>'));
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: false, text: textSpy })),
    );

    mountGrandPiano();
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(textSpy).not.toHaveBeenCalled();
    expect(host.querySelector('.grand-piano-figure')?.innerHTML).toBe('');
  });

  it('swallows network errors without throwing unhandled rejections', async () => {
    const unhandled = vi.fn();
    window.addEventListener('unhandledrejection', unhandled);
    try {
      vi.stubGlobal(
        'fetch',
        vi.fn(() => Promise.reject(new TypeError('network down'))),
      );

      mountGrandPiano();
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });

      expect(unhandled).not.toHaveBeenCalled();
      expect(host.querySelector('.grand-piano-figure')?.innerHTML).toBe('');
    } finally {
      window.removeEventListener('unhandledrejection', unhandled);
    }
  });
});
