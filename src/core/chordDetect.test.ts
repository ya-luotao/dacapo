import { describe, expect, it } from 'vitest';
import { identifyChord, touchVelocity, velocityDynamic } from './chordDetect.ts';
import {
  formatSymbol,
  parseSymbol,
  SYMBOL_QUALITIES,
  symbolOn,
  symbolVoicing,
} from './chordSymbols.ts';

const name = (midis: readonly number[]) => {
  const chord = identifyChord(midis);
  return chord ? formatSymbol(chord) : null;
};

describe('identifyChord', () => {
  it('returns null for fewer than three distinct pitch classes or unrecognized clusters', () => {
    expect(name([])).toBeNull();
    expect(name([60])).toBeNull();
    expect(name([60, 72])).toBeNull();
    expect(name([60, 64])).toBeNull();
    expect(name([60, 67, 72])).toBeNull(); // C + G + C (2 pitch classes)
    expect(name([60, 61, 62])).toBeNull(); // chromatic cluster
    expect(name([60, 61, 62, 63, 64])).toBeNull();
  });

  it('identifies every chord quality in core/chordSymbols.ts in root position', () => {
    for (const quality of SYMBOL_QUALITIES) {
      for (let pc = 0; pc < 12; pc++) {
        const expected = symbolOn(pc, quality);
        const voiced = symbolVoicing(expected);
        const found = identifyChord(voiced);
        expect(found, `${formatSymbol(expected)} (${voiced.join(',')})`).not.toBeNull();
        // Every identified chord must be a canonical symbol readable by parseSymbol.
        expect(parseSymbol(formatSymbol(found!))).toEqual(found);
        expect(formatSymbol(found!)).toBe(formatSymbol(expected));
      }
    }
  });

  it('identifies inversions with slash bass and handles doubled octaves', () => {
    expect(name([64, 67, 72])).toBe('C/E');
    expect(name([55, 60, 64, 72])).toBe('C/G');
    expect(name([60, 64, 69])).toBe('Am/C');
    expect(name([52, 57, 60, 64, 69])).toBe('Am/E');
    expect(name([48, 60, 64, 67, 76])).toBe('C');
  });

  it('disambiguates enharmonic and rotational chord ties cleanly by bass note', () => {
    // C E G A: root position wins over inversion.
    expect(name([60, 64, 67, 69])).toBe('C6');
    expect(name([57, 60, 64, 67])).toBe('Am7');
    // E bass inversion of {C, E, G, A}: Am7/E beats C6/E.
    expect(name([52, 60, 67, 69])).toBe('Am7/E');

    // C D G: Csus2 over C, Gsus4 over G.
    expect(name([60, 62, 67])).toBe('Csus2');
    expect(name([55, 60, 62])).toBe('Gsus4');

    // C Eb G A: Cm6 over C, Am7b5 over A.
    expect(name([60, 63, 67, 69])).toBe('Cm6');
    expect(name([57, 60, 63, 67])).toBe('Am7♭5');

    // Symmetrical chords take the bass as root (spelled by core/chordSymbols.ts: D♯°7).
    expect(name([60, 63, 66, 69])).toBe('C°7');
    expect(name([63, 66, 69, 72])).toBe('D♯°7');
    expect(name([60, 64, 68])).toBe('C+');
  });

  it('identifies non-chord slash chords such as F/G and F/B without mislabelling as add9/9th', () => {
    expect(name([55, 65, 69, 72])).toBe('F/G');
    expect(name([43, 55, 65, 69, 72])).toBe('F/G'); // octave-doubled bass
    expect(name([59, 65, 69, 72])).toBe('F/B');
    expect(name([47, 59, 65, 69, 72])).toBe('F/B'); // octave-doubled bass
    // Third-inversion major 7th and minor 7th over their 7ths.
    expect(name([59, 60, 64, 67])).toBe('Cmaj7/B');
    expect(name([55, 57, 60, 64])).toBe('Am7/G');
  });
});

describe('touchVelocity and velocityDynamic', () => {
  it('reads the most recently struck held key velocity and clamps to 1..127', () => {
    expect(touchVelocity(new Map())).toBeNull();
    expect(touchVelocity(new Map([[60, 0]]))).toBeNull();
    expect(
      touchVelocity(
        new Map([
          [48, 52],
          [64, 94.6],
        ]),
      ),
    ).toBe(95);
    expect(touchVelocity(new Map([[60, 200]]))).toBe(127);
  });

  it('maps velocities to conventional dynamic labels', () => {
    expect(velocityDynamic(20)).toBe('pp');
    expect(velocityDynamic(45)).toBe('p');
    expect(velocityDynamic(64)).toBe('mp');
    expect(velocityDynamic(88)).toBe('mf');
    expect(velocityDynamic(104)).toBe('f');
    expect(velocityDynamic(124)).toBe('ff');
  });
});
