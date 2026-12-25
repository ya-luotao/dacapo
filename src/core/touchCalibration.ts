// Touch velocity and sustain pedal calibration (docs/EXPRESSION.md, docs/ADVICE.md):
// A ~15-second per-device calibration (5 soft p, 5 medium mf, 5 loud f strokes + press and
// release the sustain pedal once) measures one instrument's real velocity curve and pedal
// resting/active polarity. Calibrated anchors replace provisional hardcoded velocity/pedal
// thresholds and unlock deterministic expression and technique advice for that instrument.

import { median } from './session.ts';

/** Strokes collected for each dynamic level (p, mf, f). */
export const TOUCH_CALIBRATION_STROKES = 5;
/** Minimum p-to-f velocity span: below this the instrument is flat or fixed-touch. */
export const MIN_VELOCITY_SPAN = 15;
/** Minimum separation between adjacent anchors (p→mf and mf→f). */
export const MIN_ANCHOR_STEP = 4;

/** Standard MIDI CC 64 down cutoff when no pedal calibration is present. */
export const DEFAULT_PEDAL_THRESHOLD = 64;
/** Minimum CC 64 travel required to recognize a real press-and-release. */
export const MIN_PEDAL_TRAVEL = 30;
/** Values within this distance of 0 or 127 are considered at an extreme (switch or full travel). */
const EXTREME_MARGIN = 15;
/** Distance from resting value considered returned to rest. */
const REST_TOLERANCE = 15;

/**
 * Calibrated dynamic anchors for one instrument (1–127), strictly ordered: p < mf < f.
 */
export interface VelocityCalibration {
  /** Median velocity of 5 soft (p) strokes. */
  p: number;
  /** Median velocity of 5 medium (mf) strokes. */
  mf: number;
  /** Median velocity of 5 loud (f) strokes. */
  f: number;
}

/**
 * Calibrated sustain pedal polarity and threshold from pressing and releasing CC 64 once.
 * Normal polarity: rest ~0, pressed ~127 (`inverted: false`, down when `value >= threshold`).
 * Inverted polarity: rest ~127, pressed ~0 (`inverted: true`, down when `value <= threshold`).
 */
export interface PedalCalibration {
  /** Raw CC 64 value at rest (released), 0–127. */
  rest: number;
  /** Raw CC 64 value when pressed down, 0–127. */
  pressed: number;
  /** True for normally-closed / inverted-polarity pedals (`pressed < rest`). */
  inverted: boolean;
  /** Cutoff between up and down (midpoint of rest and pressed). */
  threshold: number;
}

/** Per-device calibration persisted locally in the browser. */
export interface TouchCalibration {
  velocity: VelocityCalibration;
  /** Null when the player skipped the pedal step (e.g. keyboard with no pedal). */
  pedal: PedalCalibration | null;
  /** MIDI device name at calibration time (trimmed; empty string if unnamed). */
  device: string;
  /** Epoch ms when calibrated. */
  at: number;
}

export type VelocityCalibrationResult =
  | { ok: true; velocity: VelocityCalibration }
  | { ok: false; reason: 'few' }
  | { ok: false; reason: 'flat'; span: number }
  | { ok: false; reason: 'order'; p: number; mf: number; f: number };

export type PedalCalibrationResult =
  { ok: true; pedal: PedalCalibration } | { ok: false; reason: 'no-travel' };

const isVelocity = (v: number) => Number.isFinite(v) && v >= 1 && v <= 127;
const isCcValue = (v: number) => Number.isFinite(v) && v >= 0 && v <= 127;

/**
 * Computes calibrated velocity anchors from soft (p), medium (mf), and loud (f) strokes.
 * Rejects fixed-touch/flat responses and out-of-order dynamic medians so thresholds never guess.
 */
export function calibrateVelocity(
  soft: readonly number[],
  medium: readonly number[],
  loud: readonly number[],
): VelocityCalibrationResult {
  const s = soft.filter(isVelocity);
  const m = medium.filter(isVelocity);
  const l = loud.filter(isVelocity);
  if (
    s.length < TOUCH_CALIBRATION_STROKES ||
    m.length < TOUCH_CALIBRATION_STROKES ||
    l.length < TOUCH_CALIBRATION_STROKES
  ) {
    return { ok: false, reason: 'few' };
  }
  const p = Math.round(median(s)!);
  const mf = Math.round(median(m)!);
  const f = Math.round(median(l)!);
  const span = Math.max(p, mf, f) - Math.min(p, mf, f);
  if (span < MIN_VELOCITY_SPAN) return { ok: false, reason: 'flat', span };
  if (mf - p < MIN_ANCHOR_STEP || f - mf < MIN_ANCHOR_STEP)
    return { ok: false, reason: 'order', p, mf, f };
  return { ok: true, velocity: { p, mf, f } };
}

export type PedalStepPhase = 'waiting' | 'pressed' | 'released';

/**
 * Tracks live progress during the "press and release your sustain pedal once" calibration step.
 * Handles both switch pedals (0/127 only) and continuous half-pedals, normal or inverted,
 * with or without a known pre-step resting value (`initial`).
 */
export function pedalStepPhase(
  samples: readonly number[],
  initial: number | null = null,
): PedalStepPhase {
  const clean = samples.filter(isCcValue);
  if (clean.length === 0) return 'waiting';

  if (initial !== null && isCcValue(initial)) {
    let maxDist = 0;
    for (const v of clean) maxDist = Math.max(maxDist, Math.abs(v - initial));
    if (maxDist < MIN_PEDAL_TRAVEL) return 'waiting';
    const last = clean.at(-1)!;
    return Math.abs(last - initial) <= REST_TOLERANCE ? 'released' : 'pressed';
  }

  // Without an initial CC value: a single event is always the press.
  if (clean.length === 1) return 'pressed';

  const first = clean[0]!;
  const last = clean.at(-1)!;
  const hasMid = clean.some((v) => v > EXTREME_MARGIN && v < 127 - EXTREME_MARGIN);

  // Switch pedal (values only near 0 and 127): press is first extreme, release jumps to the other.
  if (!hasMid) {
    if (Math.abs(last - first) >= MIN_PEDAL_TRAVEL) return 'released';
    return 'pressed';
  }

  // Continuous pedal: find peak farthest from first value, then detect reversal back toward rest.
  let peakIndex = 0;
  let peakDist = 0;
  clean.forEach((v, i) => {
    const d = Math.abs(v - first);
    if (d > peakDist) {
      peakDist = d;
      peakIndex = i;
    }
  });
  if (peakDist < MIN_PEDAL_TRAVEL) return 'pressed';
  const peak = clean[peakIndex]!;
  // Still moving toward (or sitting at) the peak: no reversal yet.
  if (peakIndex === clean.length - 1) return 'pressed';
  // Reversed back near rest (near `first` or past `first` to the opposite boundary).
  const returned =
    Math.abs(last - first) <= REST_TOLERANCE ||
    (peak > first && last <= Math.min(first, EXTREME_MARGIN)) ||
    (peak < first && last >= Math.max(first, 127 - EXTREME_MARGIN));
  return returned ? 'released' : 'pressed';
}

/**
 * Derives sustain pedal polarity and threshold from a completed press-and-release sequence.
 * The last sample is the released (resting) value; the farthest sample from it is the pressed peak.
 */
export function calibratePedal(
  samples: readonly number[],
  initial: number | null = null,
): PedalCalibrationResult {
  const clean = samples.filter(isCcValue);
  const seq = initial !== null && isCcValue(initial) ? [initial, ...clean] : clean;
  if (seq.length < 2) return { ok: false, reason: 'no-travel' };
  const rest = Math.round(seq.at(-1)!);
  let pressed = rest;
  for (const v of seq) {
    if (Math.abs(v - rest) > Math.abs(pressed - rest)) pressed = Math.round(v);
  }
  if (Math.abs(pressed - rest) < MIN_PEDAL_TRAVEL) return { ok: false, reason: 'no-travel' };
  const inverted = pressed < rest;
  // Exact mirror symmetry: normal (0..127) -> ceil(63.5) = 64 (>= 64 is down);
  // inverted (127..0) -> floor(63.5) = 63 (<= 63 is down).
  const threshold = inverted ? Math.floor((rest + pressed) / 2) : Math.ceil((rest + pressed) / 2);
  return { ok: true, pedal: { rest, pressed, inverted, threshold } };
}

// --- Calibrated thresholds & pedal interpretation ------------------------------------------------

/**
 * Calibrated single-level dynamic step (e.g. p → mp, mf → f), anchored to the instrument's
 * measured p-to-f span (3 dynamic levels). Floor of 4 matches `DYNAMIC_STEP_MIN`.
 */
export function calibratedDynamicStep(velocity: VelocityCalibration): number {
  return Math.max(4, Math.round((velocity.f - velocity.p) * 0.15));
}

/**
 * Calibrated accent margin above neighbouring steps, anchored to the measured p-to-f span.
 * Floor of 6 avoids unreasonable strictness on stiff keyboards while preventing false positives
 * on wide-range controllers.
 */
export function calibratedAccentStep(velocity: VelocityCalibration): number {
  return Math.max(6, Math.round((velocity.f - velocity.p) * 0.22));
}

/**
 * Calibrated melody-over-accompaniment balance margin, anchored to the measured p-to-f span.
 * Floor of 3 matches `BALANCE_STEP_MIN`.
 */
export function calibratedBalanceStep(velocity: VelocityCalibration): number {
  return Math.max(3, Math.round((velocity.f - velocity.p) * 0.1));
}

/**
 * Calibrated scale accent threshold (replaces hardcoded `ACCENT_VELOCITY = 12` in `evenness.ts`).
 * For a typical 60-unit p-to-f span this yields 12; scales proportionally across instruments.
 */
export function calibratedScaleAccent(velocity: VelocityCalibration): number {
  return Math.max(6, Math.round((velocity.f - velocity.p) * 0.2));
}

/** Whether a raw CC 64 value means the sustain pedal is pressed down. */
export function isPedalDown(value: number, pedal?: PedalCalibration | null): boolean {
  if (!pedal) return value >= DEFAULT_PEDAL_THRESHOLD;
  return pedal.inverted ? value <= pedal.threshold : value >= pedal.threshold;
}

/**
 * Maps a raw CC 64 value (0–127) into standard MIDI sustain depth 0..127 (0 = resting/up,
 * 64+ = down, 127 = fully down), accounting for inverted-polarity and partial-range pedals.
 * Piecewise linear around `pedal.threshold` so `pedalDepth(v, p) >= 64` holds iff
 * `isPedalDown(v, p)` is true, making normalized CC 64 self-contained across takes, charts,
 * historical playback, and exported `.mid` files. Without calibration returns rounded clamped raw.
 */
export function pedalDepth(value: number, pedal?: PedalCalibration | null): number {
  const clamped = Math.min(127, Math.max(0, value));
  if (!pedal) return Math.round(clamped);
  const { rest, pressed, inverted, threshold } = pedal;
  if (inverted) {
    if (clamped > threshold) {
      const span = rest - (threshold + 1);
      if (span <= 0) return 0;
      const t = Math.max(0, Math.min(1, (rest - clamped) / span));
      return Math.round(t * 63);
    }
    const span = threshold - pressed;
    if (span <= 0) return 127;
    const t = Math.max(0, Math.min(1, (threshold - clamped) / span));
    return 64 + Math.round(t * 63);
  }
  if (clamped < threshold) {
    const span = threshold - 1 - rest;
    if (span <= 0) return 0;
    const t = Math.max(0, Math.min(1, (clamped - rest) / span));
    return Math.round(t * 63);
  }
  const span = pressed - threshold;
  if (span <= 0) return 127;
  const t = Math.max(0, Math.min(1, (clamped - threshold) / span));
  return 64 + Math.round(t * 63);
}

/** Normalized depth (0..127) of the down threshold line for charts. */
export function pedalThresholdDepth(pedal?: PedalCalibration | null): number {
  return pedal ? pedalDepth(pedal.threshold, pedal) : DEFAULT_PEDAL_THRESHOLD;
}

/** Validates an untrusted object (e.g. from localStorage) as a `TouchCalibration`. */
export function parseTouchCalibration(value: unknown): TouchCalibration | null {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.device !== 'string' || typeof v.at !== 'number' || !Number.isFinite(v.at))
    return null;
  const vel = v.velocity as Record<string, unknown> | null | undefined;
  if (typeof vel !== 'object' || vel === null) return null;
  const { p, mf, f } = vel;
  if (
    typeof p !== 'number' ||
    typeof mf !== 'number' ||
    typeof f !== 'number' ||
    !isVelocity(p) ||
    !isVelocity(mf) ||
    !isVelocity(f) ||
    f - p < MIN_VELOCITY_SPAN ||
    mf - p < MIN_ANCHOR_STEP ||
    f - mf < MIN_ANCHOR_STEP
  ) {
    return null;
  }
  let pedal: PedalCalibration | null = null;
  if (v.pedal !== null && v.pedal !== undefined) {
    if (typeof v.pedal !== 'object') return null;
    const ped = v.pedal as Record<string, unknown>;
    if (
      typeof ped.rest !== 'number' ||
      typeof ped.pressed !== 'number' ||
      typeof ped.inverted !== 'boolean' ||
      typeof ped.threshold !== 'number' ||
      !isCcValue(ped.rest) ||
      !isCcValue(ped.pressed) ||
      !isCcValue(ped.threshold) ||
      Math.abs(ped.pressed - ped.rest) < MIN_PEDAL_TRAVEL ||
      ped.inverted !== ped.pressed < ped.rest
    ) {
      return null;
    }
    pedal = {
      rest: ped.rest,
      pressed: ped.pressed,
      inverted: ped.inverted,
      threshold: ped.threshold,
    };
  }
  return {
    velocity: { p, mf, f },
    pedal,
    device: v.device.trim(),
    at: v.at,
  };
}
