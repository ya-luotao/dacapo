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

function createMockInput(devices: string | readonly string[]) {
  const names = typeof devices === 'string' ? [devices] : [...devices];
  const hub = createInputHub();
  let midiStatus: MidiStatus =
    names.length > 0 ? { state: 'connected', names } : { state: 'no-device' };
  const statusListeners = new Set<() => void>();
  const midiListeners = new Set<(event: InputEvent, device: string) => void>();
  const lastSustain = new Map<string, number>();
  const system = {
    hub,
    midi: {
      id: 'webmidi',
      start: () => () => undefined,
      getStatus: () => midiStatus,
      subscribeStatus(onChange: () => void) {
        statusListeners.add(onChange);
        return () => void statusListeners.delete(onChange);
      },
      retry: () => undefined,
      refreshSustain: () => undefined,
      deviceName: () => names[0] ?? null,
      lastSustainFor: (name: string) => lastSustain.get(name) ?? null,
    },
    onMidiEvent(listener: (event: InputEvent, device: string) => void) {
      midiListeners.add(listener);
      return () => void midiListeners.delete(listener);
    },
    lastMidiSustain: (device?: string) =>
      device !== undefined ? (lastSustain.get(device) ?? null) : null,
  } as unknown as InputSystem;

  return {
    system,
    emitMidi(event: InputEvent, device = names[0] ?? '') {
      if (event.type === 'pedal' && event.controller === 64) lastSustain.set(device, event.value);
      for (const listener of [...midiListeners]) listener(event, device);
    },
    setDevices(next: readonly string[]) {
      midiStatus =
        next.length > 0 ? { state: 'connected', names: [...next] } : { state: 'no-device' };
      for (const listener of [...statusListeners]) listener();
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

  it('binds calibration to the originating MIDI device and ignores other connected ports', async () => {
    const mock = createMockInput(['Primary Board', 'Secondary Board']);
    const el = mount(mock.system);

    const startBtn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Calibrate touch & pedal'),
    )!;
    act(() => startBtn.click());

    // Play on the second keyboard while stray notes arrive from the primary keyboard.
    act(() => {
      for (const v of [22, 24, 26, 25, 23]) {
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 10 }, 'Secondary Board');
        mock.emitMidi({ type: 'on', midi: 62, velocity: 120, time: 11 }, 'Primary Board');
      }
      for (const v of [58, 60, 62, 61, 59]) {
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 20 }, 'Secondary Board');
      }
      for (const v of [96, 98, 100, 97, 99]) {
        mock.emitMidi({ type: 'on', midi: 60, velocity: v, time: 30 }, 'Secondary Board');
      }
    });
    expect(el.textContent).toContain('Step 4 of 4');

    // Stray normal pedal on Primary Board is ignored; inverted pedal on Secondary Board is saved.
    act(() => {
      mock.emitMidi({ type: 'pedal', controller: 64, value: 127, time: 35 }, 'Primary Board');
      mock.emitMidi({ type: 'pedal', controller: 64, value: 0, time: 36 }, 'Primary Board');
      mock.emitMidi({ type: 'pedal', controller: 64, value: 0, time: 40 }, 'Secondary Board');
      mock.emitMidi({ type: 'pedal', controller: 64, value: 127, time: 50 }, 'Secondary Board');
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 260));
    });

    const store = readTouchStore();
    expect(store.devices['Primary Board']).toBeUndefined();
    expect(store.devices['Secondary Board']?.velocity).toEqual({ p: 24, mf: 60, f: 98 });
    expect(store.devices['Secondary Board']?.pedal?.inverted).toBe(true);
  });

  it('cancels calibration if the bound MIDI keyboard disconnects mid-flow', () => {
    const mock = createMockInput(['Primary Board', 'Secondary Board']);
    const el = mount(mock.system);

    const startBtn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Calibrate touch & pedal'),
    )!;
    act(() => startBtn.click());
    act(() => {
      mock.emitMidi({ type: 'on', midi: 60, velocity: 25, time: 10 }, 'Secondary Board');
    });
    expect(el.textContent).toContain('Step 1 of 4');

    act(() => {
      mock.setDevices(['Primary Board']);
    });
    expect(el.textContent).not.toContain('Step 1 of 4');
    expect(readTouchStore().devices['Secondary Board']).toBeUndefined();
  });
});
