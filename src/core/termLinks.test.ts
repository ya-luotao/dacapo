// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import furElise from '../pieces/library/beethoven-fur-elise.musicxml?raw';
import { termBySlug } from '../learn/terms.ts';
import type { ArticulationAnalysis, DynamicsAnalysis, DynamicsJudgement } from './expression.ts';
import { parseMusicXml } from './musicxml.ts';
import { bar, note, Q, score } from './scoreFixtures.ts';
import {
  termForDynamicJudgement,
  termForTouch,
  termsForArticulation,
  termsForDynamics,
  termsForEar,
  termsForHarmonyChords,
  termsForImprov,
  termsForScoreMarkings,
  termsForSight,
  termsForTheory,
} from './termLinks.ts';

function expectAllKnown(slugs: readonly string[]) {
  expect(slugs.length).toBeGreaterThan(0);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const slug of slugs) {
    expect(termBySlug(slug), `unknown glossary slug: ${slug}`).toBeDefined();
  }
}

describe('contextual glossary term links', () => {
  it('maps dynamics judgements and tab state to existing glossary entries', () => {
    const base = {
      round: 0,
      tick: 0,
      bars: { from: 0, to: 1 },
      beat: 1,
      pass: 1,
      verdict: 'right' as const,
      change: 10,
      needed: 6,
    };
    const level: DynamicsJudgement = { ...base, kind: 'level', from: 'p', to: 'f', levels: 3 };
    const cresc: DynamicsJudgement = {
      ...base,
      kind: 'hairpin',
      hairpin: 'crescendo',
      written: 'wedge',
      end: 4 * Q,
      hand: 'right',
    };
    const dim: DynamicsJudgement = {
      ...base,
      kind: 'hairpin',
      hairpin: 'diminuendo',
      written: 'wedge',
      end: 4 * Q,
      hand: 'left',
    };
    const accent: DynamicsJudgement = {
      ...base,
      kind: 'accent',
      mark: 'sfz',
      hand: 'right',
      margin: 12,
    };

    expect(termForDynamicJudgement(level)).toBe('dynamic-marks');
    expect(termForDynamicJudgement(cresc)).toBe('crescendo');
    expect(termForDynamicJudgement(dim)).toBe('diminuendo');
    expect(termForDynamicJudgement(accent)).toBe('dynamic-marks');

    const analysis = {
      marked: true,
      judgements: [level, cresc, dim],
      balance: { balanced: 4, groups: 5, bars: [] },
    } as unknown as DynamicsAnalysis;
    const slugs = termsForDynamics(analysis);
    expectAllKnown(slugs);
    expect(slugs).toEqual(['dynamic-marks', 'crescendo', 'diminuendo', 'cantabile']);
  });

  it('maps articulation touches and analysis to legato/staccato glossary entries', () => {
    expect(termForTouch('legato')).toBe('legato');
    expect(termForTouch('staccato')).toBe('staccato');
    expect(termForTouch('staccatissimo')).toBe('staccato');
    expect(termForTouch('tenuto')).toBeNull();
    expect(termForTouch('plain')).toBeNull();

    const articulation = {
      notes: [{ touch: 'legato' }, { touch: 'plain' }, { touch: 'staccato' }],
      marks: { slurs: [], short: [], held: [] },
    } as unknown as ArticulationAnalysis;
    const slugs = termsForArticulation(articulation);
    expectAllKnown(slugs);
    expect(slugs).toEqual(['legato', 'staccato']);
  });

  it('extracts markings from real library scores and respects transposition and max cap', () => {
    const parsed = parseMusicXml(new DOMParser().parseFromString(furElise, 'application/xml'));
    const normal = termsForScoreMarkings(parsed);
    expectAllKnown(normal);
    expect(normal.length).toBeLessThanOrEqual(5);
    expect(normal).toContain('dynamic-marks');

    const transposed = termsForScoreMarkings(parsed, { transpose: 2, max: 6 });
    expectAllKnown(transposed);
    expect(transposed[0]).toBe('transposition');
    expect(transposed.length).toBeLessThanOrEqual(6);

    // Custom score with staccato, fermata, repeat, ending, dc-ds warning, tempo and key sig.
    const measures = [
      { ...bar(0, 0), repeat: { forward: true, backwardTimes: null, ending: [] } },
      { ...bar(1, 4 * Q), repeat: { forward: false, backwardTimes: 2, ending: [1] } },
    ];
    const custom = {
      ...score(measures, [{ ...note(0, 0, Q, 60), articulations: ['staccato'] }]),
      markings: {
        dynamics: [],
        hairpins: [],
        pedals: [],
        slurs: [],
        fermatas: [{ part: 0, staff: 1, measure: 1, tick: 4 * Q }],
      },
      tempos: [{ tick: 0, bpm: 126 }],
      keys: [{ measure: 0, tick: 0, fifths: 2, mode: 'major' as const }],
      warnings: ['jumps' as const],
    };
    const allCustom = termsForScoreMarkings(custom, { max: 12 });
    expectAllKnown(allCustom);
    expect(allCustom).toEqual(
      expect.arrayContaining([
        'staccato',
        'fermata',
        'repeat-sign',
        'first-and-second-endings',
        'da-capo',
        'dal-segno',
        'allegro',
        'metronome-mark',
        'key-signature',
      ]),
    );
  });

  it('maps sight-reading fragments to key, relative-keys, circle-of-fifths, tempo and barline', () => {
    const cMajor = termsForSight([{ fifths: 0, key: { tonic: 'C', mode: 'major' } }]);
    expectAllKnown(cMajor);
    expect(cMajor).toEqual(['key', 'tempo', 'barline']);

    const dMinor = termsForSight([
      { fifths: -1, key: { tonic: 'D', mode: 'minor' } },
      { fifths: 2, key: { tonic: 'D', mode: 'major' } },
    ]);
    expectAllKnown(dMinor);
    expect(dMinor).toEqual(['key-signature', 'relative-keys', 'circle-of-fifths', 'tempo']);
  });

  it('maps theory summaries by family and missed/slowest items', () => {
    const intervals = termsForTheory({
      family: 'readInterval',
      missed: [{ item: 'ri:A4:up' }, { item: 'ri:P5:down' }] as never,
      slowest: [{ item: 'ri:m6:up', ms: 1200 }],
    });
    expectAllKnown(intervals);
    expect(intervals).toEqual(['tritone', 'perfect-fifth', 'minor-sixth', 'interval-quality']);

    const keysMajor = termsForTheory({
      family: 'keySignature',
      missed: [],
      slowest: [{ item: 'ks:2s:major', ms: 1000 }],
    });
    expectAllKnown(keysMajor);
    expect(keysMajor).toEqual(['key-signature', 'order-of-sharps-and-flats', 'circle-of-fifths']);

    const keysMinor = termsForTheory({
      family: 'keySignature',
      missed: [{ item: 'ks:1f:minor' }] as never,
      slowest: [],
    });
    expectAllKnown(keysMinor);
    expect(keysMinor).toContain('relative-keys');

    const chordsInv = termsForTheory({
      family: 'readChord',
      missed: [{ item: 'rc:maj:1st' }] as never,
      slowest: [],
    });
    expectAllKnown(chordsInv);
    expect(chordsInv[0]).toBe('interval-inversion');
  });

  it('maps harmony chord-symbol and improv summaries to valid glossary terms', () => {
    const slashAndDom = termsForHarmonyChords({
      missed: [{ item: 'sym:C/E' }, { item: 'sym:G7' }] as never,
      slowest: [{ item: 'sym:Cmaj7', ms: 1500 }],
    });
    expectAllKnown(slashAndDom);
    expect(slashAndDom).toContain('interval-inversion');
    expect(slashAndDom).toContain('minor-seventh');

    const add9 = termsForHarmonyChords({
      missed: [],
      slowest: [{ item: 'sym:Cadd9', ms: 1100 }],
    });
    expectAllKnown(add9);
    expect(add9).toContain('compound-interval');

    const improvC = termsForImprov('C');
    expectAllKnown(improvC);
    expect(improvC).toEqual(['key', 'scale-degrees', 'consonance-and-dissonance']);

    const improvG = termsForImprov('G');
    expectAllKnown(improvG);
    expect(improvG).toContain('transposition');
  });

  it('maps ear summaries including compound intervals, chords and cadences', () => {
    const compound = termsForEar({
      family: 'interval',
      missed: [{ item: 'int:M9:up' }, { item: 'int:TT:harm' }] as never,
    });
    expectAllKnown(compound);
    expect(compound).toEqual(['compound-interval', 'tritone', 'interval-quality']);

    const chord = termsForEar({
      family: 'chord',
      missed: [{ item: 'chord:min:2nd' }] as never,
    });
    expectAllKnown(chord);
    expect(chord[0]).toBe('interval-inversion');

    const cadence = termsForEar({ family: 'cadence', missed: [] });
    expectAllKnown(cadence);
    expect(cadence).toEqual(['scale-degrees', 'consonance-and-dissonance', 'key']);
  });
});
