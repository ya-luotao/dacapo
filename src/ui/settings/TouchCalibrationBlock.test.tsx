// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import { createInputHub } from '../../input/hub.ts';
import type { InputEvent, InputSystem, MidiStatus } from '../../input/index.ts';
import { InputContext } from '../input/context.ts';
import { forgetTouchStore, readTouchStore } from '../touchCalibration.ts';
import { TouchCalibrationBlock } from './TouchCalibrationBlock.tsx';

function createMockInput(deviceName: string) {
  const hub = createInputHub();
  const midiStatus: MidiStatus = { state: 'connected', names: [deviceName] };
  const midiListeners = new Set<(event: InputEvent) => void>();
  let lastSustain: number | null = null;
  const system = {
    hub,
    midi: {
      id: 'webmidi',
      start: () => () => undefined,
      getStatus: () => midiStatus,
      subscribeStatus: () => () => undefined,
      retry: () => undefined,
      refreshSustain: () => undefined,
    },
    onMidiEvent(listener: (event: InputEvent) => void) {
      midiListeners.add(listener);
      return () => void midiListeners.delete(listener);
    },
    lastMidiSustain: () => lastSustain,
  } as unknown as InputSystem;

  return {
    system,
    emitMidi(event: InputEvent) {
      if (event.type === 'pedal' && event.controller === 64) lastSustain = event.value;
      for (const listener of [...midiListeners]) listener(event);
    },
  };
}

describe('TouchCalibrationBlock', () => {
  let enLocale: LoadedLocale;
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeAll(async () => {
    enLocale = await loadLocale('en');
  });

  beforeEach(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    forgetTouchStore();
  });

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    root = null;
    host?.remove();
    host = null;
    forgetTouchStore();
  });

  function mount(system: InputSystem) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root!.render(
        <I18nProvider initial={enLocale} chosen="en">
          <InputContext value={system}>
            <TouchCalibrationBlock />
          </InputContext>
        </I18nProvider>,
      );
    });
    return host;
  }

  it('guides 5 p, 5 mf, 5 f strokes and detects an inverted-polarity sustain pedal', async () => {
    const mock = createMockInput('Kawai MP11SE');
    const el = mount(mock.system);

    const startBtn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Calibrate touch & pedal'),
    )!;
    act(() => startBtn.click());
    expect(el.textContent).toContain('Step 1 of 4');

    act(() => {
      for (const v of [28, 30, 32, 31, 29])
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 10 });
    });
    expect(el.textContent).toContain('Step 2 of 4');

    act(() => {
      for (const v of [60, 62, 64, 63, 65])
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 20 });
    });
    expect(el.textContent).toContain('Step 3 of 4');

    act(() => {
      for (const v of [95, 98, 100, 97, 99])
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 30 });
    });
    expect(el.textContent).toContain('Step 4 of 4');

    // Inverted sustain pedal: presses to 0, releases to 127.
    act(() => {
      mock.emitMidi({ type: 'pedal', controller: 64, value: 0, time: 40 });
    });
    expect(el.textContent).toContain('release it completely');

    act(() => {
      mock.emitMidi({ type: 'pedal', controller: 64, value: 127, time: 50 });
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 260));
    });

    expect(el.textContent).toContain('inverted-polarity pedal');
    const saved = readTouchStore().devices['Kawai MP11SE'];
    expect(saved?.velocity).toEqual({ p: 30, mf: 63, f: 98 });
    expect(saved?.pedal).toEqual({ rest: 127, pressed: 0, inverted: true, threshold: 63 });

    // Forget clears the stored calibration for this device.
    const forgetBtn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Forget'),
    )!;
    act(() => forgetBtn.click());
    expect(readTouchStore().devices['Kawai MP11SE']).toBeUndefined();
  });

  it('allows skipping the sustain pedal step and still saves calibrated velocity anchors', () => {
    const mock = createMockInput('Mini 49');
    const el = mount(mock.system);

    const startBtn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Calibrate touch & pedal'),
    )!;
    act(() => startBtn.click());

    act(() => {
      for (const v of [25, 28, 30, 27, 29])
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 10 });
      for (const v of [58, 60, 62, 61, 59])
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 20 });
      for (const v of [94, 96, 98, 95, 97])
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 30 });
    });

    const skipBtn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Skip pedal'),
    )!;
    act(() => skipBtn.click());

    expect(el.textContent).toContain('pedal skipped');
    const saved = readTouchStore().devices['Mini 49'];
    expect(saved?.velocity).toEqual({ p: 28, mf: 60, f: 96 });
    expect(saved?.pedal).toBeNull();
  });
});
