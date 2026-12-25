// The summary of one rhythm-mode run: how many notes came in time, the player's tendency (early
// or late) and where they sped up or slowed down.

import { findDrift, type DriftDirection, type TimedHit } from './drift.ts';
import type { StepTiming } from './rhythm.ts';
import { trimmedMean } from './robust.ts';

/** "In time": at most this far from the beat. Around the smallest asynchrony a listener notices. */
export const IN_TIME_MS = 50;
/** Floor for the adaptive in-time window on the fastest subdivisions. */
export const MIN_IN_TIME_MS = 25;
/**
 * On fast subdivisions (e.g. sixteenth notes at high BPM), "in time" converges to this share of
 * the local note interval so it stays well below half the gap between consecutive notes.
 */
export const IN_TIME_SLOT_SHARE = 0.35;
/** A tendency smaller than this is "on the beat". */
export const TENDENCY_MS = 10;
/** The tendency ignores this share of notes at each end, so a slip does not make it. */
export const TENDENCY_TRIM = 0.2;

/**
 * Adaptive in-time tolerance in ms for a note separated by `intervalMs` from its neighbours:
 * stays `IN_TIME_MS` (50 ms) at moderate tempos and converges down to `MIN_IN_TIME_MS` (25 ms)
 * on fast subdivisions (e.g. 33 ms for 16th notes at 160 BPM, where the interval is 94 ms).
 */
export function inTimeWindow(intervalMs?: number | null): number {
  if (intervalMs == null || !Number.isFinite(intervalMs) || intervalMs <= 0) return IN_TIME_MS;
  return Math.round(
    Math.min(IN_TIME_MS, Math.max(MIN_IN_TIME_MS, intervalMs * IN_TIME_SLOT_SHARE)),
  );
}

/** Whether `deviation` (ms) falls within the converged in-time window for `intervalMs`. */
export function isDeviationInTime(
  deviation: number | null,
  intervalMs?: number | null,
): deviation is number {
  return deviation !== null && Math.abs(deviation) <= inTimeWindow(intervalMs);
}

/** One note of the run for the chart and its table, in the order due. */
export interface RunNote {
  /** Milliseconds from the first note due. */
  time: number;
  measure: number;
  pass: number;
  /** Which time round (0 = the first). */
  round: number;
  midi: number;
  deviation: number | null;
}

export interface RhythmStretch {
  direction: DriftDirection;
  /** Written measures where the stretch begins and ends, and the time rounds. */
  from: { measure: number; round: number };
  to: { measure: number; round: number };
  /** Milliseconds from the first note due: the first and last note of the stretch. */
  fromTime: number;
  toTime: number;
  change: number;
}

export interface RhythmSummary {
  /** Notes due, and of those: played in their window, within the in-time window, missed. */
  notes: number;
  hits: number;
  inTime: number;
  /**
   * Effective in-time window in ms when fast subdivisions tightened it below `IN_TIME_MS`;
   * absent when the standard `IN_TIME_MS` (50 ms) held throughout.
   */
  inTimeMs?: number;
  missed: number;
  extra: number;
  /** Trimmed mean deviation of the notes played (early −, late +); null without any. */
  tendency: number | null;
  drift: RhythmStretch[];
  wholeRun: boolean;
  /** Rounds played (a loop). */
  rounds: number;
  timeline: RunNote[];
}

/**
 * The first stretch that can be looped: one within a single time round and in written order. None
 * when the tempo moved through the whole run (there is nothing to cut out).
 */
export function loopableDrift(
  summary: Pick<RhythmSummary, 'drift' | 'wholeRun'>,
): RhythmStretch | null {
  if (summary.wholeRun) return null;
  return (
    summary.drift.find((s) => s.from.round === s.to.round && s.from.measure <= s.to.measure) ?? null
  );
}

export function summarizeRhythm(timings: readonly StepTiming[]): RhythmSummary {
  const ordered = [...timings].sort((a, b) => a.due - b.due);
  const origin = ordered[0]?.due ?? 0;
  const timeline: RunNote[] = [];
  const hits: TimedHit[] = [];
  // Bars in the order played, counting every round: the unit of "bars 9–12".
  const barKeys: string[] = [];
  const bars: { measure: number; round: number; first: number; last: number }[] = [];
  let extra = 0;
  let inTime = 0;
  let tightest = IN_TIME_MS;
  for (let i = 0; i < ordered.length; i++) {
    const t = ordered[i]!;
    const key = `${t.round}:${t.played}`;
    const time = t.due - origin;
    if (barKeys.at(-1) !== key) {
      barKeys.push(key);
      bars.push({ measure: t.measure, round: t.round, first: time, last: time });
    }
    bars.at(-1)!.last = time;
    extra += t.extra;
    const prevGap = i > 0 ? t.due - ordered[i - 1]!.due : Infinity;
    const nextGap =
      t.slot > 0 ? t.slot : i + 1 < ordered.length ? ordered[i + 1]!.due - t.due : Infinity;
    const stepWindow = inTimeWindow(Math.min(prevGap, nextGap));
    if (stepWindow < tightest) tightest = stepWindow;
    for (const note of t.notes) {
      timeline.push({
        time: t.due - origin,
        measure: t.measure,
        pass: t.pass,
        round: t.round,
        midi: note.midi,
        deviation: note.deviation,
      });
      if (note.deviation !== null) {
        hits.push({ bar: bars.length - 1, time: t.due - origin, deviation: note.deviation });
        if (Math.abs(note.deviation) <= stepWindow) inTime++;
      }
    }
  }
  const drift = findDrift(hits);
  return {
    notes: timeline.length,
    hits: hits.length,
    inTime,
    ...(tightest < IN_TIME_MS && { inTimeMs: tightest }),
    missed: timeline.length - hits.length,
    extra,
    tendency: trimmedMean(
      hits.map((h) => h.deviation),
      TENDENCY_TRIM,
    ),
    drift: drift.stretches.map((s) => ({
      direction: s.direction,
      from: { measure: bars[s.from]!.measure, round: bars[s.from]!.round },
      to: { measure: bars[s.to]!.measure, round: bars[s.to]!.round },
      fromTime: bars[s.from]!.first,
      toTime: bars[s.to]!.last,
      change: s.change,
    })),
    wholeRun: drift.wholeRun,
    rounds: new Set(ordered.map((t) => t.round)).size,
    timeline,
  };
}
