import { describe, expect, it } from 'vitest';
import { sampleHeader, sampleRhythmStep, T0 } from '../storage/fixtures.ts';
import { pieceSession, rhythmCounts } from './pieceRecords.ts';
import type { StepTiming } from './rhythm.ts';
import { judgeTaps, rhythmEarTendency } from './rhythmEar.ts';
import { buildExercise, exerciseSteps } from './rhythmExercise.ts';
import { judgeRhythmRun } from './rhythmRead.ts';
import { IN_TIME_MS, inTimeWindow, MIN_IN_TIME_MS, summarizeRhythm } from './rhythmRun.ts';

/** Quarter notes at ♩ = 90, four per bar, over `bars` bars; `dev(n)` per note (null: missed). */
function timings(bars: number, dev: (n: number) => number | null, rounds = 1): StepTiming[] {
  const out: StepTiming[] = [];
  for (let round = 0; round < rounds; round++) {
    for (let n = 0; n < bars * 4; n++) {
      const played = Math.floor(n / 4);
      const i = round * bars * 4 + n;
      out.push({
        step: n,
        round,
        measure: played,
        pass: 1,
        played,
        due: i * 667,
        slot: 667,
        notes: [{ midi: 60, deviation: dev(i) }],
        extra: 0,
      });
    }
  }
  return out;
}

describe('summarizeRhythm', () => {
  it('counts hits, notes within ±50 ms, missed and extra notes', () => {
    const list = timings(2, (n) => [0, 49, 50, 51, -50, -51, null, 120][n % 8]!);
    list[3]!.extra = 2;
    const s = summarizeRhythm(list);
    expect(s).toMatchObject({ notes: 8, hits: 7, missed: 1, extra: 2, rounds: 1 });
    expect(s.inTime).toBe(4); // 0, 49, 50, −50
    expect(IN_TIME_MS).toBe(50);
  });

  it('reports the tendency: late by a steady 40 ms, unmoved by a slip', () => {
    const late = summarizeRhythm(timings(4, (n) => (n === 5 ? -140 : n === 9 ? null : 40)));
    expect(late.tendency).toBe(40);
    expect(late.drift).toEqual([]);
    const early = summarizeRhythm(timings(4, () => -25));
    expect(early.tendency).toBe(-25);
    expect(summarizeRhythm(timings(1, () => null)).tendency).toBeNull();
  });

  it('names the bars where the player sped up, with the rounds of a loop', () => {
    // Bars 9–12 of 16 rush from 0 to −60 ms.
    const rush = summarizeRhythm(
      timings(16, (n) => (n >= 32 && n < 48 ? (-60 * (n - 32)) / 15 : 0)),
    );
    expect(rush.drift).toEqual([
      {
        direction: 'faster',
        from: { measure: 8, round: 0 },
        to: { measure: 11, round: 0 },
        fromTime: 32 * 667,
        toTime: 47 * 667,
        change: -60,
      },
    ]);
    // A four-bar loop played four times, dragging in the third time round.
    const loop = summarizeRhythm(
      timings(4, (n) => (n >= 32 && n < 48 ? 5 * (n - 32) : n >= 48 ? 75 : 0), 4),
    );
    expect(loop.rounds).toBe(4);
    expect(loop.drift[0]).toMatchObject({
      direction: 'slower',
      from: { measure: 0, round: 2 },
      to: { measure: 3, round: 2 },
    });
  });

  it('lays out every note for the chart, from the first due', () => {
    const list = timings(1, (n) => (n === 2 ? null : n * 10));
    list.forEach((t) => (t.due += 5000));
    expect(summarizeRhythm(list).timeline.map((n) => [n.time, n.deviation])).toEqual([
      [0, 0],
      [667, 10],
      [1334, null],
      [2001, 30],
    ]);
  });
});

describe('rhythm sessions', () => {
  it('count notes, hits and notes in time; time is the steps’ share of the run', () => {
    const steps = Array.from({ length: 10 }, (_, n) => sampleRhythmStep('r1', n));
    expect(rhythmCounts(steps)).toEqual({
      notes: 20,
      hits: 18,
      inTime: steps
        .flatMap((s) => s.notes!)
        .filter((n) => n.deviation !== null && Math.abs(n.deviation) <= 50).length,
    });
    const session = pieceSession(sampleHeader('r1', { mode: 'rhythm' }), steps, true);
    expect(session).toMatchObject({
      mode: 'rhythm',
      activeMs: 6670,
      steps: 10,
      wrong: 1,
      endedAt: T0 + 9 * 667 + 667,
      rhythm: { notes: 20, hits: 18 },
    });
  });
});

describe('adaptive in-time window on fast subdivisions', () => {
  it('stays 50 ms at moderate tempos and converges cleanly below half-interval on fast sixteenths', () => {
    expect(inTimeWindow(null)).toBe(IN_TIME_MS);
    expect(inTimeWindow(500)).toBe(50); // quarter @ 120 BPM
    expect(inTimeWindow(250)).toBe(50); // eighth @ 120 BPM
    expect(inTimeWindow(150)).toBe(50); // sixteenth @ 100 BPM
    expect(inTimeWindow(125)).toBe(44); // sixteenth @ 120 BPM (< 62.5 ms)
    expect(inTimeWindow(93.75)).toBe(33); // sixteenth @ 160 BPM (< 46.9 ms)
    expect(inTimeWindow(75)).toBe(26); // sixteenth @ 200 BPM (< 37.5 ms)
    expect(inTimeWindow(40)).toBe(MIN_IN_TIME_MS); // floored at 25 ms
  });

  it('applies converged window in summarizeRhythm and rhythmCounts for 160 BPM sixteenth notes', () => {
    // 16th notes at 160 BPM: 93.75 ms apart -> window = 33 ms (45 ms off is NOT in time!).
    const fast: StepTiming[] = [0, 30, 33, 45, -45, -20].map((dev, n) => ({
      step: n,
      round: 0,
      measure: 0,
      pass: 1,
      played: 0,
      due: n * 93.75,
      slot: 93.75,
      notes: [{ midi: 60 + n, deviation: dev }],
      extra: 0,
    }));
    const s = summarizeRhythm(fast);
    expect(s.inTimeMs).toBe(33);
    expect(s.inTime).toBe(4); // 0, 30, 33, -20 (45 and -45 rejected!)

    const counts = rhythmCounts(fast.map((t) => ({ ms: Math.round(t.slot), notes: t.notes })));
    expect(counts).toEqual({ notes: 6, hits: 6, inTime: 4 });
  });

  it('applies converged window in Read Rhythm (judgeRhythmRun) and Rhythm Dictation (judgeTaps)', () => {
    // R4 four-sixteenths cell ('ssss') at 160 BPM: onsets 93.75 ms apart -> window = 33 ms.
    const exercise = buildExercise('R4', '4/4', ['ssss', 'q', 'q', 'q']);
    const steps = exerciseSteps(exercise);
    const timingsFor = (dev: number): StepTiming[] =>
      steps.map((s) => ({
        step: s.index,
        round: 0,
        measure: 0,
        pass: 1,
        played: 0,
        due: s.tick,
        slot: 93.75,
        notes: s.midis.map((midi) => ({ midi, deviation: dev })),
        extra: 0,
      }));
    // 45 ms off on 160 BPM sixteenths fails the converged 33 ms window (passes at 60 BPM = 250 ms gap!).
    const fastRead = judgeRhythmRun(exercise, 160, timingsFor(45), []);
    expect(fastRead.cells[0]!.correct).toBe(false);
    expect(fastRead.cells[0]!.limits).toEqual([[33, 33, 33, 33]]);
    expect(fastRead.onsets[0]!.limitMs).toBe(33);
    expect(judgeRhythmRun(exercise, 160, timingsFor(30), []).cells[0]!.correct).toBe(true);
    expect(judgeRhythmRun(exercise, 60, timingsFor(45), []).cells[0]!.correct).toBe(true);

    // Same for Rhythm Dictation tap-back (`judgeTaps`).
    const bar = ['ssss', 'q', 'q', 'q'];
    const tapTimings = (dev: number): StepTiming[] =>
      Array.from({ length: 7 }, (_, i) => ({
        step: i,
        round: 0,
        measure: 2,
        pass: 1,
        played: 2,
        due: i * 93.75,
        slot: 93.75,
        notes: [{ midi: 64, deviation: dev }],
        extra: 0,
      }));
    const fastTap = judgeTaps(bar, '4/4', 160, tapTimings(45), []);
    expect(fastTap.cells[0]!.correct).toBe(false);
    expect(fastTap.cells[0]!.limits).toEqual([33, 33, 33, 33]);
    expect(fastTap.onsets[0]!.limitMs).toBe(33);
    expect(judgeTaps(bar, '4/4', 160, tapTimings(30), []).cells[0]!.correct).toBe(true);

    // `rhythmEarTendency` computes trimmed mean over tap-back deviations and ignores choice answers.
    expect(
      rhythmEarTendency([
        {
          id: '1',
          sessionId: 's',
          family: 'rhythmEar',
          level: 'R1',
          item: 'rhythmEar:q:4/4',
          bpm: 80,
          question: 0,
          replays: 0,
          at: 1,
          by: 'play',
          prompt: [0],
          answer: { deviations: [25, 25, 25, 25, -90], extras: [] },
          correct: true,
        },
      ]),
    ).toBe(25);
  });
});
