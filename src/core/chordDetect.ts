// Live chord identification and touch velocity helpers for Free Play, reusing the Harmony page's
// chord-symbol model (core/chordSymbols.ts). Pure, so every spelling and disambiguation rule is
// unit-tested.

import {
  isSymbolRoot,
  rootPc,
  spellRoot,
  SYMBOL_QUALITIES,
  SYMBOL_TONES,
  symbolTones,
  type ChordSymbol,
  type SymbolQuality,
} from './chordSymbols.ts';
import { pitchClass } from './note.ts';
import type { Root } from './theoryItems.ts';

/**
 * Preference order when two interpretations share the same pitch classes and bass (e.g. an
 * inversion of a minor 7th vs an inversion of a major 6th). Simpler, more common qualities first.
 */
const QUALITY_RANK: Readonly<Record<SymbolQuality, number>> = {
  maj: 0,
  min: 1,
  dom7: 2,
  maj7: 3,
  min7: 4,
  dim: 5,
  aug: 6,
  hdim7: 7,
  dim7: 8,
  sus4: 9,
  sus2: 10,
  add9: 11,
  maj6: 12,
  min6: 13,
};

/** Qualities allowed as the upper chord of a non-chord-tone slash chord (e.g. F/G, C/B). */
const SLASH_TRIADS: readonly SymbolQuality[] = ['maj', 'min', 'dim', 'aug', 'sus4', 'sus2'];

/** Precomputed pitch-class sets for each quality relative to pitch class 0. */
const QUALITY_PCS: Readonly<Record<SymbolQuality, readonly number[]>> = Object.fromEntries(
  SYMBOL_QUALITIES.map((q) => [q, [...new Set(SYMBOL_TONES[q].map((t) => t.semitones % 12))]]),
) as unknown as Record<SymbolQuality, readonly number[]>;

function matchesExact(pcs: ReadonlySet<number>, root: number, quality: SymbolQuality): boolean {
  const offsets = QUALITY_PCS[quality];
  if (offsets.length !== pcs.size) return false;
  for (const offset of offsets) {
    if (!pcs.has((root + offset) % 12)) return false;
  }
  return true;
}

/** Spell the slash bass in the chord's own spelling where possible, keeping within `SYMBOL_ROOTS`. */
function spellBass(root: Root, quality: SymbolQuality, bassPc: number): Root {
  const inChord = symbolTones({ root, quality, bass: null }).find((t) => rootPc(t) === bassPc);
  if (inChord && isSymbolRoot(inChord)) return inChord;
  return spellRoot(bassPc, 'maj');
}

interface Candidate {
  symbol: ChordSymbol;
  /** 0 = root position, 1 = chord-tone inversion, 2 = non-chord slash bass. */
  bassTier: 0 | 1 | 2;
  qualityRank: number;
  accidentals: number;
}

function scoreCandidate(
  rPc: number,
  quality: SymbolQuality,
  bassPc: number,
  bassTier: 0 | 1 | 2,
): Candidate {
  const root = spellRoot(rPc, quality);
  const bass = bassTier === 0 ? null : spellBass(root, quality, bassPc);
  const symbol: ChordSymbol = { root, quality, bass };
  const accidentals = Math.abs(root.alter) + (bass ? Math.abs(bass.alter) : 0);
  return {
    symbol,
    bassTier,
    qualityRank: QUALITY_RANK[quality],
    accidentals,
  };
}

function compareCandidates(a: Candidate, b: Candidate): number {
  return (
    a.bassTier - b.bassTier ||
    a.qualityRank - b.qualityRank ||
    a.accidentals - b.accidentals ||
    rootPc(a.symbol.root) - rootPc(b.symbol.root)
  );
}

/**
 * Identify a real-time chord symbol from played MIDI note numbers, reusing `core/chordSymbols.ts`.
 * Requires at least three distinct pitch classes (single notes and bare two-note intervals return
 * null). Root position is preferred over inversions (`C6` over `Am7/C`; `Am7` over `C6/A`;
 * `Csus2` over `Gsus4/C`), and chord-tone inversions over non-chord slash chords (`F/G`, `C/B`).
 */
export function identifyChord(midis: readonly number[]): ChordSymbol | null {
  if (midis.length < 3) return null;
  const sorted = [...new Set(midis)].sort((a, b) => a - b);
  const bassPc = pitchClass(sorted[0]!);
  const pcs = new Set(sorted.map(pitchClass));
  if (pcs.size < 3) return null;

  const candidates: Candidate[] = [];
  for (let r = 0; r < 12; r++) {
    if (!pcs.has(r)) continue;
    for (const quality of SYMBOL_QUALITIES) {
      if (!matchesExact(pcs, r, quality)) continue;
      // Never label a triad over its 2nd/9th in the bass as `Xadd9/9th` (e.g. G + F A C is F/G).
      if (quality === 'add9' && bassPc === (r + 2) % 12) continue;
      candidates.push(scoreCandidate(r, quality, bassPc, r === bassPc ? 0 : 1));
    }
  }

  // Non-chord slash bass (e.g. F/G, C/B, Am/G when upper notes form a clean triad).
  if (candidates.length === 0 && pcs.size >= 4) {
    const upper = new Set(sorted.slice(1).map(pitchClass));
    if (upper.size === 3 && !upper.has(bassPc)) {
      for (let r = 0; r < 12; r++) {
        if (!upper.has(r)) continue;
        for (const quality of SLASH_TRIADS) {
          if (!matchesExact(upper, r, quality)) continue;
          candidates.push(scoreCandidate(r, quality, bassPc, 2));
        }
      }
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort(compareCandidates);
  return candidates[0]!.symbol;
}

/**
 * The touch velocity (1–127) of the most recently struck held key (`held` is kept in press order
 * by `createInputHub`). Null when no key is held.
 */
export function touchVelocity(held: ReadonlyMap<number, number>): number | null {
  if (held.size === 0) return null;
  let latest = 0;
  for (const velocity of held.values()) latest = velocity;
  if (!Number.isFinite(latest) || latest <= 0) return null;
  return Math.max(1, Math.min(127, Math.round(latest)));
}

export type DynamicLabel = 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff';

/** Approximate conventional dynamic marking for a MIDI velocity (1–127). */
export function velocityDynamic(velocity: number): DynamicLabel {
  if (velocity <= 32) return 'pp';
  if (velocity <= 52) return 'p';
  if (velocity <= 72) return 'mp';
  if (velocity <= 92) return 'mf';
  if (velocity <= 112) return 'f';
  return 'ff';
}
