import type { BarMetric } from '../../core/barHeatmap.ts';
import type { KeyRange } from '../../core/instrument.ts';
import type { LeftHandChoice } from '../../core/leadSheet.ts';
import {
  pieceFacts,
  type LoopRange,
  type PieceFacts,
  type PracticeMode,
} from '../../core/pieceRecords.ts';
import type { RepeatMode } from '../../core/repeats.ts';
import type { HandSelection, Measure, Score, Step } from '../../core/score.ts';
import { runGrid } from '../../core/smfWrite.ts';
import type { TakeEvent } from '../../core/takes.ts';
import type { TakePlayback } from '../../core/takePlayback.ts';
import type { BarLoop } from '../../core/wait.ts';
import { transposed, withLeftHand } from '../../pieces/derive.ts';
import type { CompareChoice } from './PlaybackBar.tsx';
import type { RecordInput } from './record.ts';
import { saveMidi } from './saveMidi.ts';
import type { OpenPiece } from './usePiece.ts';

export const SHOW_KEYS_PREF = 'dacapo.pieces.showKeys';
export const ACCOMPANY_PREF = 'dacapo.pieces.accompany';
export const WEAK_BARS_PREF = 'dacapo.pieces.weakBars';

export const MODES: readonly PracticeMode[] = ['wait', 'rhythm', 'memory'];
export const HAND_CHOICES = ['right', 'left', 'both'] as const;
export const WRONG_FLASH_MS = 350;

export const NO_KEYS: readonly number[] = [];
export const NO_WRONG: ReadonlySet<number> = new Set();
export const NO_NOTES: readonly string[] = [];
export const NO_HINTS: ReadonlySet<number> = new Set();
export const NO_RECORDS: readonly RecordInput[] = [];

export const metricOf = (mode: PracticeMode): BarMetric =>
  mode === 'rhythm' ? 'timing' : mode === 'memory' ? 'memory' : 'hesitation';

export const oppositeHand = (hand: 'right' | 'left'): 'right' | 'left' =>
  hand === 'right' ? 'left' : 'right';

export const newRunId = (): string => crypto.randomUUID();

/** Where the page's back link goes: the Pieces page, or the page a generated piece came from. */
export interface PieceBack {
  href: string;
  label: string;
}

/** The piece as it is practised: its score with the left hand chosen, and that score's facts. */
export interface PractisedPiece {
  xml: string;
  score: Score;
  facts: PieceFacts;
  /** The left hand in effect: `written` too when the pattern could not be written. */
  leftHand: LeftHandChoice;
}

export function practise(
  piece: Pick<OpenPiece, 'xml' | 'score' | 'facts'>,
  leftHand: LeftHandChoice,
): PractisedPiece {
  if (leftHand !== 'written') {
    try {
      const made = withLeftHand(piece.xml, piece.score, leftHand);
      return { ...made, facts: pieceFacts(made.score), leftHand };
    } catch {
      // A score the pattern cannot be written into is practised as written.
    }
  }
  return { xml: piece.xml, score: piece.score, facts: piece.facts, leftHand: 'written' };
}

/** The piece as it is drawn and judged: in its written key, or moved by `transpose` semitones. */
export interface ShownPiece {
  xml: string;
  score: Score;
  /** The transposition in effect: 0 too when the piece could not be moved. */
  transpose: number;
}

export function inKey(piece: PractisedPiece, semitones: number): ShownPiece {
  if (semitones !== 0) {
    try {
      return { ...transposed(piece.xml, piece.score.hands, semitones), transpose: semitones };
    } catch {
      // A score that cannot be moved is practised as written.
    }
  }
  return { xml: piece.xml, score: piece.score, transpose: 0 };
}

/** The piece in the keys of past runs, kept as long as the piece is. */
const movedScores = new WeakMap<PractisedPiece, Map<number, Score | null>>();

/** The piece's score moved by `semitones`; null when it cannot be moved. */
export function scoreInKey(piece: PractisedPiece, semitones: number): Score | null {
  if (semitones === 0) return piece.score;
  let known = movedScores.get(piece);
  if (!known) movedScores.set(piece, (known = new Map<number, Score | null>()));
  if (!known.has(semitones)) {
    const moved = inKey(piece, semitones);
    known.set(semitones, moved.transpose === semitones ? moved.score : null);
  }
  return known.get(semitones) ?? null;
}

/** What a run was practised with, for reading its take. */
export interface RunSettings {
  hands: HandSelection;
  repeats: RepeatMode;
  loop: BarLoop | null;
  /** Percent of the score's tempo. */
  tempo: number;
  /** Rhythm mode: the latency taken off every key. */
  latency: number;
  /** Semitones the piece was moved by; 0 in the written key. */
  transpose: number;
  /** The keyboard it was played on, when it had fewer keys; null with every key. */
  keys: KeyRange | null;
}

/** A run to play back: what was played and how it was practised. */
export interface PlaybackSource {
  events: readonly TakeEvent[];
  mode: 'wait' | 'rhythm';
  settings: RunSettings;
  /** When it was played (epoch ms), or null for the run just played. */
  startedAt: number | null;
}

export interface OpenPlayback {
  source: PlaybackSource;
  compare: CompareChoice;
  data: TakePlayback;
}

/** A loop with its bars' printed numbers, as the log keeps it. */
export function labelledLoop(bars: BarLoop | null, measures: readonly Measure[]): LoopRange | null {
  if (!bars) return null;
  return {
    ...bars,
    fromLabel: measures[bars.from]?.number ?? String(bars.from + 1),
    toLabel: measures[bars.to]?.number ?? String(bars.to + 1),
  };
}

/**
 * The steps from `first` to `last` the player has a key of: a step passed (all of it beyond
 * their keyboard) is no step of theirs, on the status line as in the summary.
 */
export function ownSteps(steps: readonly Step[], first: number, last: number): number {
  let n = 0;
  for (let i = first; i <= last; i++) if (steps[i] && steps[i]!.midis.length > 0) n++;
  return n;
}

/** The hidden bars not shown at the moment: their numbers stand in the middle of the staff. */
export function shownHidden(
  hidden: ReadonlySet<number>,
  revealed: ReadonlySet<number>,
): Set<number> {
  return new Set([...hidden].filter((bar) => !revealed.has(bar)));
}

/**
 * Saves a run as a MIDI file (docs/PIECES.md, "A take as a MIDI file"): a rhythm run on its
 * beat, read against the score (its bars and steps are the same in every key); any other run,
 * and one played on other notes than the piece has now, with its own times.
 */
export function saveRunMidi(
  title: string,
  score: Score,
  source: PlaybackSource,
  startedAt: number,
  sameNotes = true,
): boolean {
  const { events, settings } = source;
  return saveMidi({
    title,
    events,
    startedAt,
    latency: settings.latency,
    grid: source.mode === 'rhythm' && sameNotes ? runGrid({ score, ...settings, events }) : null,
  });
}
