import { describe, expect, it } from 'vitest';
import {
  calibratedAccentStep,
  calibratedBalanceStep,
  calibratedDynamicStep,
  calibratedScaleAccent,
  calibratePedal,
  calibrateVelocity,
  DEFAULT_PEDAL_THRESHOLD,
  isPedalDown,
  parseTouchCalibration,
  pedalDepth,
  pedalStepPhase,
  pedalThresholdDepth,
  type PedalCalibration,
} from './touchCalibration.ts';

describe('calibrateVelocity', () => {
  it('computes rounded medians for p, mf, f when monotonically ordered with enough span', () => {
    const res = calibrateVelocity(
      [28, 32, 30, 35, 29],
      [60, 65, 63, 62, 66],
      [96, 100, 94, 98, 99],
    );
    expect(res).toEqual({ ok: true, velocity: { p: 30, mf: 63, f: 98 } });
  });

  it('rejects incomplete stroke counts', () => {
    expect(calibrateVelocity([30, 32, 31, 30], [60, 61, 62, 63, 64], [90, 92, 95, 91, 93])).toEqual(
      {
        ok: false,
        reason: 'few',
      },
    );
  });

  it('rejects fixed-touch / flat velocity responses', () => {
    expect(
      calibrateVelocity([80, 80, 80, 80, 80], [80, 80, 80, 80, 80], [80, 80, 80, 80, 80]),
    ).toEqual({ ok: false, reason: 'flat', span: 0 });
    expect(
      calibrateVelocity([60, 62, 61, 60, 63], [65, 66, 65, 64, 65], [70, 72, 71, 70, 72]),
    ).toEqual({ ok: false, reason: 'flat', span: 10 });
  });

  it('rejects overlapping or reversed dynamic medians', () => {
    expect(
      calibrateVelocity([70, 72, 71, 69, 70], [60, 62, 61, 63, 60], [100, 102, 98, 101, 99]),
    ).toEqual({ ok: false, reason: 'order', p: 70, mf: 61, f: 100 });
    expect(
      calibrateVelocity([30, 31, 32, 30, 29], [95, 96, 94, 95, 95], [97, 98, 96, 97, 97]),
    ).toEqual({ ok: false, reason: 'order', p: 30, mf: 95, f: 97 });
  });

  it('derives calibrated dynamic, accent, balance and scale thresholds proportional to p-to-f span', () => {
    const typical = { p: 35, mf: 65, f: 95 }; // span 60
    expect(calibratedDynamicStep(typical)).toBe(9);
    expect(calibratedAccentStep(typical)).toBe(13);
    expect(calibratedBalanceStep(typical)).toBe(6);
    expect(calibratedScaleAccent(typical)).toBe(12);

    const sensitive = { p: 15, mf: 65, f: 115 }; // span 100
    expect(calibratedDynamicStep(sensitive)).toBe(15);
    expect(calibratedAccentStep(sensitive)).toBe(22);
    expect(calibratedBalanceStep(sensitive)).toBe(10);
    expect(calibratedScaleAccent(sensitive)).toBe(20);

    const stiff = { p: 50, mf: 60, f: 70 }; // span 20 -> hits floors cleanly
    expect(calibratedDynamicStep(stiff)).toBe(4);
    expect(calibratedAccentStep(stiff)).toBe(6);
    expect(calibratedBalanceStep(stiff)).toBe(3);
    expect(calibratedScaleAccent(stiff)).toBe(6);
  });
});

describe('pedalStepPhase and calibratePedal', () => {
  it('detects a normal switch pedal (0/127) with and without initial value', () => {
    expect(pedalStepPhase([], null)).toBe('waiting');
    expect(pedalStepPhase([127], null)).toBe('pressed');
    expect(pedalStepPhase([127, 0], null)).toBe('released');
    expect(calibratePedal([127, 0], null)).toEqual({
      ok: true,
      pedal: { rest: 0, pressed: 127, inverted: false, threshold: 64 },
    });

    expect(pedalStepPhase([127], 0)).toBe('pressed');
    expect(pedalStepPhase([127, 0], 0)).toBe('released');
    expect(calibratePedal([127, 0], 0)).toEqual({
      ok: true,
      pedal: { rest: 0, pressed: 127, inverted: false, threshold: 64 },
    });
  });

  it('detects an inverted-polarity switch pedal (rest 127, pressed 0)', () => {
    expect(pedalStepPhase([0], null)).toBe('pressed');
    expect(pedalStepPhase([0, 127], null)).toBe('released');
    expect(calibratePedal([0, 127], null)).toEqual({
      ok: true,
      pedal: { rest: 127, pressed: 0, inverted: true, threshold: 63 },
    });

    expect(pedalStepPhase([0], 127)).toBe('pressed');
    expect(pedalStepPhase([0, 127], 127)).toBe('released');
    expect(calibratePedal([0, 127], 127)).toEqual({
      ok: true,
      pedal: { rest: 127, pressed: 0, inverted: true, threshold: 63 },
    });
  });

  it('does not falsely finalize a continuous pedal mid-press before release', () => {
    expect(pedalStepPhase([12, 45, 90, 127], null)).toBe('pressed');
    expect(pedalStepPhase([12, 45, 90, 127, 80, 30, 0], null)).toBe('released');
    expect(calibratePedal([12, 45, 90, 127, 80, 30, 0], null)).toEqual({
      ok: true,
      pedal: { rest: 0, pressed: 127, inverted: false, threshold: 64 },
    });
  });

  it('handles continuous inverted and partial-range half-pedals', () => {
    expect(pedalStepPhase([120, 85, 40, 5], null)).toBe('pressed');
    expect(pedalStepPhase([120, 85, 40, 5, 50, 100, 127], null)).toBe('released');
    expect(calibratePedal([120, 85, 40, 5, 50, 100, 127], null)).toEqual({
      ok: true,
      pedal: { rest: 127, pressed: 5, inverted: true, threshold: 66 },
    });

    expect(calibratePedal([20, 60, 100, 55, 10], 10)).toEqual({
      ok: true,
      pedal: { rest: 10, pressed: 100, inverted: false, threshold: 55 },
    });
  });

  it('rejects insufficient pedal travel', () => {
    expect(calibratePedal([0, 10, 0], null)).toEqual({ ok: false, reason: 'no-travel' });
    expect(calibratePedal([127], null)).toEqual({ ok: false, reason: 'no-travel' });
  });
});

describe('isPedalDown and pedalDepth', () => {
  const normal: PedalCalibration = { rest: 0, pressed: 127, inverted: false, threshold: 64 };
  const inverted: PedalCalibration = { rest: 127, pressed: 0, inverted: true, threshold: 63 };

  it('falls back to MIDI standard >= 64 when uncalibrated', () => {
    expect(isPedalDown(63, null)).toBe(false);
    expect(isPedalDown(64, null)).toBe(true);
    expect(pedalDepth(90, null)).toBe(90);
    expect(pedalThresholdDepth(null)).toBe(DEFAULT_PEDAL_THRESHOLD);
  });

  it('interprets normal and inverted polarity symmetrically', () => {
    expect(isPedalDown(0, normal)).toBe(false);
    expect(isPedalDown(64, normal)).toBe(true);
    expect(isPedalDown(127, normal)).toBe(true);
    expect(pedalDepth(0, normal)).toBe(0);
    expect(pedalDepth(127, normal)).toBe(127);

    expect(isPedalDown(127, inverted)).toBe(false);
    expect(isPedalDown(64, inverted)).toBe(false);
    expect(isPedalDown(63, inverted)).toBe(true);
    expect(isPedalDown(0, inverted)).toBe(true);
    expect(pedalDepth(127, inverted)).toBe(0);
    expect(pedalDepth(0, inverted)).toBe(127);
    expect(pedalThresholdDepth(inverted)).toBe(64);
  });

  it('guarantees pedalDepth >= 64 iff isPedalDown across normal, inverted, and asymmetric pedals', () => {
    const profiles: PedalCalibration[] = [
      normal,
      inverted,
      { rest: 10, pressed: 110, inverted: false, threshold: 60 },
      { rest: 120, pressed: 10, inverted: true, threshold: 65 },
      { rest: 127, pressed: 5, inverted: true, threshold: 66 },
    ];
    for (const p of profiles) {
      expect(pedalDepth(p.rest, p)).toBe(0);
      expect(pedalDepth(p.pressed, p)).toBe(127);
      expect(pedalDepth(p.threshold, p)).toBe(64);
      for (let v = 0; v <= 127; v++) {
        const d = pedalDepth(v, p);
        expect(d).toBeGreaterThanOrEqual(0);
        expect(d).toBeLessThanOrEqual(127);
        expect(d >= 64).toBe(isPedalDown(v, p));
      }
    }
  });
});

describe('parseTouchCalibration', () => {
  it('validates complete profiles (with or without pedal) and rejects corrupt data', () => {
    const valid = {
      velocity: { p: 32, mf: 64, f: 96 },
      pedal: { rest: 127, pressed: 0, inverted: true, threshold: 63 },
      device: '  Kawai MP11SE ',
      at: 1_700_000_000_000,
    };
    expect(parseTouchCalibration(valid)).toEqual({
      ...valid,
      device: 'Kawai MP11SE',
    });
    expect(parseTouchCalibration({ ...valid, pedal: null })?.pedal).toBeNull();

    // Corrupt polarity mismatch or flat velocity rejected.
    expect(
      parseTouchCalibration({
        ...valid,
        pedal: { rest: 127, pressed: 0, inverted: false, threshold: 63 },
      }),
    ).toBeNull();
    expect(
      parseTouchCalibration({
        ...valid,
        velocity: { p: 60, mf: 60, f: 60 },
      }),
    ).toBeNull();
    expect(parseTouchCalibration(null)).toBeNull();
  });
});
