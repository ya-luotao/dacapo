// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { pieceFacts } from '../../core/pieceRecords.ts';
import type { Measure, Step } from '../../core/score.ts';
import { loadBuiltIn } from '../../pieces/library/index.ts';
import { readScore } from '../../pieces/load.ts';
import {
  inKey,
  labelledLoop,
  metricOf,
  oppositeHand,
  ownSteps,
  practise,
  scoreInKey,
  shownHidden,
} from './sessionScore.ts';

const MEASURES: readonly Measure[] = [
  {
    index: 0,
    number: '1',
    start: 0,
    duration: 3840,
    beats: 4,
    beatType: 4,
    repeat: { forward: false, backwardTimes: null, ending: [] },
    jumps: [],
  },
  {
    index: 1,
    number: '2a',
    start: 3840,
    duration: 3840,
    beats: 4,
    beatType: 4,
    repeat: { forward: false, backwardTimes: null, ending: [] },
    jumps: [],
  },
];

describe('sessionScore helpers', () => {
  it('maps practice modes to bar metrics and flips single hands', () => {
    expect(metricOf('wait')).toBe('hesitation');
    expect(metricOf('rhythm')).toBe('timing');
    expect(metricOf('memory')).toBe('memory');
    expect(oppositeHand('right')).toBe('left');
    expect(oppositeHand('left')).toBe('right');
  });

  it('labels bar loops with printed measure numbers or 1-based fallback', () => {
    expect(labelledLoop(null, MEASURES)).toBeNull();
    expect(labelledLoop({ from: 0, to: 1 }, MEASURES)).toEqual({
      from: 0,
      to: 1,
      fromLabel: '1',
      toLabel: '2a',
    });
    expect(labelledLoop({ from: 0, to: 4 }, MEASURES)).toEqual({
      from: 0,
      to: 4,
      fromLabel: '1',
      toLabel: '5',
    });
  });

  it('counts only player-owned steps and excludes revealed hidden bars', () => {
    const step = (index: number, midis: number[]): Step => ({
      index,
      played: 0,
      measure: 0,
      pass: 1,
      tick: index * 960,
      writtenTick: index * 960,
      beat: index + 1,
      midis,
      noteIds: [],
      heldIds: [],
    });
    const steps = [step(0, [60]), step(1, []), step(2, [62, 64]), step(3, [65])];
    expect(ownSteps(steps, 0, 3)).toBe(3);
    expect(ownSteps(steps, 1, 2)).toBe(1);
    expect([...shownHidden(new Set([0, 2, 4]), new Set([2]))]).toEqual([0, 4]);
  });

  it('derives written/transposed scores and caches moved scores per practised piece', async () => {
    const xml = await loadBuiltIn('beethoven-ode-to-joy');
    const score = readScore(xml, null);
    const base = { xml, score, facts: pieceFacts(score) };

    const written = practise(base, 'written');
    expect(written.leftHand).toBe('written');
    expect(written.score).toBe(score);

    const same = inKey(written, 0);
    expect(same.transpose).toBe(0);
    expect(same.score).toBe(score);

    const up = inKey(written, 2);
    expect(up.transpose).toBe(2);
    expect(up.score.notes[0]!.midi).toBe(score.notes[0]!.midi + 2);

    const cachedA = scoreInKey(written, 2);
    const cachedB = scoreInKey(written, 2);
    expect(cachedA).not.toBeNull();
    expect(cachedA).toBe(cachedB);
    expect(scoreInKey(written, 0)).toBe(score);
  });
});
