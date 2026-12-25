import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { TouchCalibration } from '../core/touchCalibration.ts';
import {
  markLatencyCalibrationOffered,
  shouldOfferLatencyCalibration,
  writeLatency,
} from './pieces/rhythmPrefs.ts';
import {
  activeTouchCalibration,
  fallbackTouchCalibration,
  forgetTouchStore,
  mergeRunSource,
  parseTouchStore,
  pedalCalibrationForDevice,
  readTouchStore,
  removeTouchCalibration,
  TOUCH_CALIBRATION_PREF,
  touchCalibrationForRun,
  writeTouchCalibration,
} from './touchCalibration.ts';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

const kawai: TouchCalibration = {
  velocity: { p: 32, mf: 64, f: 98 },
  pedal: { rest: 127, pressed: 0, inverted: true, threshold: 63 },
  device: 'Kawai MP11SE',
  at: 1000,
};

const roland: TouchCalibration = {
  velocity: { p: 25, mf: 58, f: 105 },
  pedal: null,
  device: 'Roland FP-30X',
  at: 2000,
};

describe('touchCalibration persistence', () => {
  const original = globalThis.localStorage;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: memoryStorage(),
      configurable: true,
    });
    forgetTouchStore();
  });

  afterEach(() => {
    forgetTouchStore();
    Object.defineProperty(globalThis, 'localStorage', { value: original, configurable: true });
  });

  it('persists per-device calibrations without touching unrelated preferences', () => {
    localStorage.setItem('dacapo.latency', '{"offset":12,"at":500}');
    writeTouchCalibration(kawai);
    writeTouchCalibration(roland);

    expect(localStorage.getItem('dacapo.latency')).toBe('{"offset":12,"at":500}');
    forgetTouchStore();
    const store = readTouchStore();
    expect(store.devices['Kawai MP11SE']).toEqual(kawai);
    expect(store.devices['Roland FP-30X']).toEqual(roland);
    expect(store.last).toBe('Roland FP-30X');
  });

  it('matches only calibrated connected devices and keeps uncalibrated devices quiet', () => {
    writeTouchCalibration(kawai);

    expect(activeTouchCalibration({ state: 'connected', names: ['Kawai MP11SE'] })).toEqual(kawai);
    // Different MIDI keyboard plugged in: uncalibrated!
    expect(activeTouchCalibration({ state: 'connected', names: ['Yamaha P-125'] })).toBeNull();
    // Offline: no active live calibration, but fallback remembers last calibrated device for past runs.
    expect(activeTouchCalibration({ state: 'no-device' })).toBeNull();
    expect(fallbackTouchCalibration({ state: 'no-device' })).toEqual(kawai);
    // Pedal lookup for Web MIDI returns inverted profile only for Kawai.
    expect(pedalCalibrationForDevice('Kawai MP11SE')?.inverted).toBe(true);
    expect(pedalCalibrationForDevice('Yamaha P-125')).toBeNull();
  });

  it('supports removing / forgetting one device calibration cleanly', () => {
    writeTouchCalibration(kawai);
    writeTouchCalibration(roland);
    removeTouchCalibration('Roland FP-30X');
    expect(readTouchStore().last).toBe('Kawai MP11SE');
    expect(activeTouchCalibration({ state: 'connected', names: ['Roland FP-30X'] })).toBeNull();
    removeTouchCalibration('Kawai MP11SE');
    expect(localStorage.getItem(TOUCH_CALIBRATION_PREF)).toBeNull();
  });

  it('handles missing, legacy or corrupt localStorage safely', () => {
    expect(parseTouchStore(null)).toEqual({ version: 1, devices: {}, last: null });
    expect(parseTouchStore('not-json')).toEqual({ version: 1, devices: {}, last: null });
    expect(parseTouchStore('{"devices":{"bad":{"velocity":{"p":50,"mf":50,"f":50}}}}')).toEqual({
      version: 1,
      devices: {},
      last: null,
    });
  });

  it('attributes run calibration strictly to the keyboard that played the run', () => {
    writeTouchCalibration(kawai);
    const both = { state: 'connected' as const, names: ['Kawai MP11SE', 'Yamaha P-125'] };

    // Run played on uncalibrated Yamaha while calibrated Kawai is also plugged in: stays null!
    const yamahaRun = mergeRunSource(
      mergeRunSource({ kind: 'none' }, { kind: 'midi', device: 'Yamaha P-125' }),
      { kind: 'midi', device: 'Yamaha P-125' },
    );
    expect(touchCalibrationForRun(yamahaRun, both)).toBeNull();

    // Run played on calibrated Kawai: gets Kawai's calibration.
    const kawaiRun = mergeRunSource({ kind: 'none' }, { kind: 'midi', device: 'Kawai MP11SE' });
    expect(touchCalibrationForRun(kawaiRun, both)).toEqual(kawai);

    // Mixed run (started on Kawai, touched Yamaha) or computer-keyboard run: stays null!
    const mixedRun = mergeRunSource(kawaiRun, { kind: 'midi', device: 'Yamaha P-125' });
    expect(touchCalibrationForRun(mixedRun, both)).toBeNull();
    const computerRun = mergeRunSource({ kind: 'none' }, { kind: 'other' });
    expect(touchCalibrationForRun(computerRun, both)).toBeNull();

    // Unattributed run: unambiguous with one connected keyboard, never guesses with two.
    expect(
      touchCalibrationForRun({ kind: 'none' }, { state: 'connected', names: ['Kawai MP11SE'] }),
    ).toEqual(kawai);
    expect(touchCalibrationForRun({ kind: 'none' }, both)).toBeNull();
  });

  it('offers latency calibration at most once per uncalibrated browser and never once calibrated', () => {
    expect(shouldOfferLatencyCalibration()).toBe(true);
    markLatencyCalibrationOffered();
    expect(shouldOfferLatencyCalibration()).toBe(false);

    localStorage.clear();
    expect(shouldOfferLatencyCalibration()).toBe(true);
    writeLatency({ offset: 15, at: 1000 });
    expect(shouldOfferLatencyCalibration()).toBe(false);
  });
});
