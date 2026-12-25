// Contextual glossary links (docs/GLOSSARY.md): maps musical concepts that genuinely appear in
// practice UI (expression markings, score markings, sight-reading, theory, harmony and ear
// summaries) to the slugs of `src/learn/terms.ts`. Pure, so every mapping is unit-tested and
// held to existing glossary entries.

import { parseSymbolItem, type ChordSymbol } from './chordSymbols.ts';
import { parseItem, type IntervalName as EarIntervalName } from './earItems.ts';
import type { EarSessionSummary } from './earSession.ts';
import type {
  ArticulationAnalysis,
  DynamicsAnalysis,
  DynamicsJudgement,
  Touch,
} from './expression.ts';
import type { HarmonySessionSummary } from './harmonySession.ts';
import type { Score } from './score.ts';
import type { SightFragment } from './sightFragment.ts';
import { tempoName } from './tempoNames.ts';
import { parseTheoryItem, type IntervalName as TheoryIntervalName } from './theoryItems.ts';
import type { TheorySessionSummary } from './theorySession.ts';

const MAX_DEFAULT = 5;

function dedupe(slugs: readonly (string | null | undefined)[], max = MAX_DEFAULT): string[] {
  const out: string[] = [];
  for (const slug of slugs) {
    if (!slug || out.includes(slug)) continue;
    out.push(slug);
    if (out.length >= max) break;
  }
  return out;
}

// --- Expression panel -------------------------------------------------------------------------

/** The glossary entry explaining a judged dynamics marking. */
export function termForDynamicJudgement(j: DynamicsJudgement): string {
  if (j.kind === 'hairpin') return j.hairpin === 'crescendo' ? 'crescendo' : 'diminuendo';
  return 'dynamic-marks';
}

/** Glossary entries relevant to the Dynamics tab of a run. */
export function termsForDynamics(dynamics: DynamicsAnalysis): string[] {
  const slugs: string[] = [];
  if (dynamics.marked) slugs.push('dynamic-marks');
  for (const j of dynamics.judgements) slugs.push(termForDynamicJudgement(j));
  if (dynamics.balance) slugs.push('cantabile');
  return dedupe(slugs, 4);
}

/** The glossary entry explaining an articulation touch; null when none exists. */
export function termForTouch(touch: Touch): string | null {
  if (touch === 'legato') return 'legato';
  if (touch === 'staccato' || touch === 'staccatissimo') return 'staccato';
  return null;
}

/** Glossary entries relevant to the Articulation tab of a run. */
export function termsForArticulation(articulation: ArticulationAnalysis): string[] {
  const slugs: string[] = [];
  for (const note of articulation.notes) {
    const slug = termForTouch(note.touch);
    if (slug) slugs.push(slug);
  }
  if (articulation.marks.slurs.length > 0) slugs.push('legato');
  if (articulation.marks.short.length > 0) slugs.push('staccato');
  return dedupe(slugs, 3);
}

// --- Score markings (Pieces) ------------------------------------------------------------------

/**
 * Glossary entries for the real musical markings present in a score, ordered from expression and
 * score-roadmap signs to tempo and key signature, capped at `max` to stay quiet and compact.
 */
export function termsForScoreMarkings(
  score: Score,
  options: { transpose?: number; max?: number } = {},
): string[] {
  const { transpose = 0, max = MAX_DEFAULT } = options;
  const slugs: string[] = [];

  if (transpose !== 0) slugs.push('transposition');
  if (score.markings.dynamics.length > 0) slugs.push('dynamic-marks');
  if (score.markings.hairpins.some((h) => h.kind === 'crescendo')) slugs.push('crescendo');
  if (score.markings.hairpins.some((h) => h.kind === 'diminuendo')) slugs.push('diminuendo');
  if (score.markings.slurs.length > 0) slugs.push('legato');
  if (
    score.notes.some((n) =>
      n.articulations?.some((a) => a === 'staccato' || a === 'staccatissimo' || a === 'spiccato'),
    )
  ) {
    slugs.push('staccato');
  }
  if (score.markings.fermatas.length > 0) slugs.push('fermata');
  if (score.measures.some((m) => m.repeat.forward || m.repeat.backwardTimes !== null)) {
    slugs.push('repeat-sign');
  }
  if (score.measures.some((m) => m.repeat.ending.length > 0)) {
    slugs.push('first-and-second-endings');
  }
  if (score.warnings.includes('jumps')) {
    slugs.push('da-capo', 'dal-segno');
  }
  const firstTempo = score.tempos[0];
  if (firstTempo) {
    slugs.push(tempoName(firstTempo.bpm), 'metronome-mark');
  }
  if (score.keys?.some((k) => k.fifths !== 0)) {
    slugs.push('key-signature');
  }

  return dedupe(slugs, max);
}

// --- Intervals (Read theory & Ear) ------------------------------------------------------------

const SIMPLE_INTERVAL_SLUG: Readonly<Record<string, string>> = {
  m2: 'minor-second',
  M2: 'major-second',
  m3: 'minor-third',
  M3: 'major-third',
  P4: 'perfect-fourth',
  TT: 'tritone',
  A4: 'tritone',
  d5: 'tritone',
  P5: 'perfect-fifth',
  m6: 'minor-sixth',
  M6: 'major-sixth',
  m7: 'minor-seventh',
  M7: 'major-seventh',
  P8: 'octave',
};

const COMPOUND_EAR_INTERVALS = new Set<EarIntervalName>(['m9', 'M9', 'm10', 'M10', 'P11', 'P12']);

function theoryIntervalSlug(name: TheoryIntervalName): string {
  const key = `${name.quality}${name.number}`;
  return SIMPLE_INTERVAL_SLUG[key] ?? 'interval-quality';
}

function earIntervalSlug(name: EarIntervalName): string {
  if (COMPOUND_EAR_INTERVALS.has(name)) return 'compound-interval';
  return SIMPLE_INTERVAL_SLUG[name] ?? 'interval';
}

// --- Sight-reading summary --------------------------------------------------------------------

/** Glossary entries for the keys, meters and pulse met in a sight-reading session. */
export function termsForSight(
  fragments: readonly (Pick<SightFragment, 'fifths' | 'key'> | null)[],
): string[] {
  const slugs: string[] = [];
  const drawn = fragments.filter((f): f is Pick<SightFragment, 'fifths' | 'key'> => f !== null);
  if (drawn.some((f) => f.fifths !== 0)) slugs.push('key-signature');
  else slugs.push('key');
  if (drawn.some((f) => f.key.mode === 'minor')) slugs.push('relative-keys');
  if (drawn.some((f) => Math.abs(f.fifths) >= 2)) slugs.push('circle-of-fifths');
  slugs.push('tempo', 'barline');
  return dedupe(slugs, 4);
}

// --- Theory summary (Read) --------------------------------------------------------------------

/** Glossary entries for the concepts met in a theory-cards summary (intervals, keys, chords). */
export function termsForTheory(
  summary: Pick<TheorySessionSummary, 'family' | 'missed' | 'slowest'>,
): string[] {
  const items = [...summary.missed.map((m) => m.item), ...summary.slowest.map((s) => s.item)];
  const parsed = items.map(parseTheoryItem).filter((p) => p !== null);

  if (summary.family === 'readInterval') {
    const slugs = parsed.flatMap((p) =>
      p.family === 'readInterval' ? [theoryIntervalSlug(p.name)] : [],
    );
    if (slugs.length === 0) slugs.push('interval', 'interval-quality');
    else slugs.push('interval-quality');
    return dedupe(slugs, 4);
  }

  if (summary.family === 'keySignature') {
    const hasMinor = parsed.some((p) => p.family === 'keySignature' && p.mode === 'minor');
    return dedupe(
      hasMinor
        ? ['key-signature', 'relative-keys', 'circle-of-fifths', 'order-of-sharps-and-flats']
        : ['key-signature', 'order-of-sharps-and-flats', 'circle-of-fifths'],
      4,
    );
  }

  // readChord
  const hasInversion = parsed.some((p) => p.family === 'readChord' && p.inversion !== 'root');
  const slugs = ['major-third', 'minor-third'];
  if (hasInversion) slugs.unshift('interval-inversion');
  slugs.push('consonance-and-dissonance');
  return dedupe(slugs, 4);
}

// --- Harmony summaries (Chord symbols & Improvise) --------------------------------------------

function slugsForChordSymbol(symbol: ChordSymbol): string[] {
  const out: string[] = [];
  if (symbol.bass !== null) out.push('interval-inversion');
  switch (symbol.quality) {
    case 'dim':
    case 'dim7':
      out.push('tritone', 'minor-third');
      break;
    case 'hdim7':
      out.push('tritone', 'minor-seventh');
      break;
    case 'dom7':
      out.push('minor-seventh', 'tritone');
      break;
    case 'maj7':
      out.push('major-seventh', 'major-third');
      break;
    case 'min7':
      out.push('minor-seventh', 'minor-third');
      break;
    case 'min':
    case 'min6':
      out.push('minor-third', 'perfect-fifth');
      break;
    case 'aug':
      out.push('major-third', 'consonance-and-dissonance');
      break;
    case 'sus2':
    case 'sus4':
      out.push('perfect-fourth', 'perfect-fifth');
      break;
    case 'add9':
      out.push('compound-interval', 'major-third');
      break;
    default:
      out.push('major-third', 'perfect-fifth');
      break;
  }
  return out;
}

/** Glossary entries for a chord-symbols session summary, favouring the missed and slowest chords. */
export function termsForHarmonyChords(
  summary: Pick<HarmonySessionSummary, 'missed' | 'slowest'>,
): string[] {
  const symbols = [
    ...summary.missed.map((m) => parseSymbolItem(m.item)),
    ...summary.slowest.map((s) => parseSymbolItem(s.item)),
  ].filter((s): s is ChordSymbol => s !== null);

  const slugs = symbols.flatMap(slugsForChordSymbol);
  slugs.push('scale-degrees', 'consonance-and-dissonance');
  return dedupe(slugs, 4);
}

/** Glossary entries for an improvisation feedback sheet. */
export function termsForImprov(key: string): string[] {
  const slugs = ['key', 'scale-degrees', 'consonance-and-dissonance'];
  if (key !== 'C') slugs.push('transposition');
  return dedupe(slugs, 4);
}

// --- Ear summary ------------------------------------------------------------------------------

/** Glossary entries for an ear-training session summary. */
export function termsForEar(summary: Pick<EarSessionSummary, 'family' | 'missed'>): string[] {
  const parsed = summary.missed.map((m) => parseItem(m.item)).filter((p) => p !== null);

  switch (summary.family) {
    case 'interval': {
      const slugs = parsed.flatMap((p) =>
        p.family === 'interval' ? [earIntervalSlug(p.name)] : [],
      );
      if (slugs.length === 0) slugs.push('interval', 'interval-quality');
      else slugs.push('interval-quality');
      return dedupe(slugs, 4);
    }
    case 'chord': {
      const hasInversion = parsed.some((p) => p.family === 'chord' && p.inversion !== 'root');
      return dedupe(
        [
          hasInversion ? 'interval-inversion' : null,
          'major-third',
          'minor-third',
          'consonance-and-dissonance',
        ],
        4,
      );
    }
    case 'cadence':
      return ['scale-degrees', 'consonance-and-dissonance', 'key'];
    default:
      return ['key', 'interval'];
  }
}
