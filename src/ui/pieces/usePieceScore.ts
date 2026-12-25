import { useCallback, useEffect, useMemo, useState } from 'react';
import { beyondKeys, isFullKeys } from '../../core/instrument.ts';
import { leftHandFor, leftHandPatterns, type LeftHandChoice } from '../../core/leadSheet.ts';
import { isProgressionPieceId } from '../../core/progressions.ts';
import { playOrder, type RepeatMode } from '../../core/repeats.ts';
import { buildSteps, keyRange, type HandSelection, type Score } from '../../core/score.ts';
import { termsForScoreMarkings } from '../../core/termLinks.ts';
import { pieceKey } from '../../core/transpose.ts';
import { firstWaited, waitRange, type BarLoop } from '../../core/wait.ts';
import { useInstrumentKeys } from '../instrument.ts';
import { keyboardRange, whiteKeys } from '../piano/range.ts';
import { startLoop, type PieceStart } from '../startParams.ts';
import { readPiecePrefs, writePiecePrefs, type PiecePrefs } from './prefs.ts';
import { inKey, oppositeHand, practise, scoreInKey } from './sessionScore.ts';
import type { OpenPiece } from './usePiece.ts';

/**
 * The score surface a piece session practises: left-hand pattern, transposition, hand playability,
 * repeat order, active loop/start bar, instrument key span, and built steps/wait range.
 */
export function usePieceScore({
  piece,
  prefs,
  start,
}: {
  piece: OpenPiece;
  prefs: PiecePrefs;
  start?: PieceStart | null;
}) {
  // The left hand: as written, or a pattern made from the chord symbols and written into the
  // score (docs/HARMONY.md, "Lead sheets (H3)"). A progression's pattern is its own.
  // (The piece is a new object whenever the page renders: its parts are what stays the same.)
  const { xml: writtenXml, score: written, facts: writtenFacts } = piece;
  const patterns = useMemo(
    () => (isProgressionPieceId(piece.id) ? [] : leftHandPatterns(written)),
    [piece.id, written],
  );
  const [leftHandChoice, setLeftHandState] = useState<LeftHandChoice | null>(prefs.leftHand);
  const practised = useMemo(
    () =>
      practise(
        { xml: writtenXml, score: written, facts: writtenFacts },
        patterns.length > 0 ? leftHandFor(written, leftHandChoice ?? undefined) : 'written',
      ),
    [writtenXml, written, writtenFacts, patterns, leftHandChoice],
  );
  const { leftHand } = practised;
  // Records are kept in the written key: a transposed run says how far it was moved.
  const { checksum } = practised.facts;

  // The key (docs/HARMONY.md, "Transposing (H4)"): the piece as practised, moved up to six
  // semitones either way. A progression is in the key its page was opened in.
  const canTranspose = !isProgressionPieceId(piece.id);
  const [transposeChoice, setTransposeState] = useState(canTranspose ? prefs.transpose : 0);
  const shown = useMemo(() => inKey(practised, transposeChoice), [practised, transposeChoice]);
  const { score, transpose } = shown;

  /** The piece in the key of a past run, for playing it back and judging its take. */
  const scoreIn = useCallback(
    (semitones: number): Score | null =>
      semitones === transpose ? score : scoreInKey(practised, semitones),
    [transpose, score, practised],
  );
  const writtenKey = useMemo(() => pieceKey(written), [written]);

  const [handsChoice, setHandsState] = useState<HandSelection>(prefs.hands);
  // A hand the piece has nothing for cannot be chosen: the other one is practised instead (a
  // lead sheet with its left hand as written has only the right; Both is then the right hand).
  const playable = {
    right: practised.facts.bars.right > 0,
    left: practised.facts.bars.left > 0,
    both: true,
  };
  const hands: HandSelection =
    handsChoice !== 'both' && !playable[handsChoice] && playable[oppositeHand(handsChoice)]
      ? oppositeHand(handsChoice)
      : handsChoice;
  const twoHands = playable.right && playable.left;

  const [repeats, setRepeats] = useState<RepeatMode>('play');
  const [loop, setLoop] = useState<BarLoop | null>(() => startLoop(start, score.measures.length));
  const [startBar, setStartBar] = useState(() => loop?.from ?? 0);

  const hasRepeats = score.measures.some(
    (m) => m.repeat.backwardTimes !== null || m.repeat.ending.length > 0,
  );
  const hasTrill = useMemo(
    () => score.notes.some((n) => n.ornaments?.some((o) => o.kind === 'trill')),
    [score],
  );
  const order = useMemo(() => playOrder(score.measures, repeats), [score, repeats]);

  // The instrument's keys (docs/PERSONAL.md, "The instrument's keys"): on a keyboard with fewer
  // keys the steps wait for the keys it has, and the app plays the others.
  const instrument = useInstrumentKeys();
  const keyboard = isFullKeys(instrument) ? null : instrument;
  const steps = useMemo(
    () => buildSteps(score, hands, order, keyboard),
    [score, hands, order, keyboard],
  );
  const range = useMemo(
    () => waitRange(steps, order, loop, startBar),
    [steps, order, loop, startBar],
  );
  const playedBars = useMemo(() => {
    const bars = [...new Set(order.map((p) => p.measure))];
    return bars.sort((a, b) => a - b);
  }, [order]);

  // On a keyboard with fewer keys: the first bar the player has a step in from the start bar.
  const begins = range ? firstWaited(steps, range) : null;
  const firstBar = range
    ? (steps[begins?.current ?? range.start ?? range.first]?.measure ?? startBar)
    : startBar;
  // Every step from the start bar on is the app's (round the loop too): nothing is left for the
  // player to play.
  const allGiven = range !== null && begins === null;

  const keys = useMemo(() => {
    const span = keyRange(score, 'both') ?? [60, 72];
    return keyboardRange(span[0], span[1]);
  }, [score]);
  const whites = useMemo(() => whiteKeys(keys), [keys]);
  // What of the piece lies beyond the player's keyboard: its page says so under the score.
  const beyond = useMemo(
    () =>
      keyboard &&
      beyondKeys(
        score.notes.flatMap((n) => (n.hand === null || n.tieStop ? [] : [n.midi])),
        keyboard,
      ),
    [score, keyboard],
  );
  const notesById = useMemo(() => new Map(score.notes.map((n) => [n.id, n])), [score]);
  const scoreTerms = useMemo(() => termsForScoreMarkings(score, { transpose }), [score, transpose]);

  // The library's line for the piece counts its steady bars without opening the file: it is
  // told the checksum and the bars of the piece with this left hand.
  const practisedFacts = leftHand === 'written' ? null : practised.facts;
  useEffect(() => {
    const kept = readPiecePrefs(piece.id).practised;
    if ((kept?.checksum ?? null) === (practisedFacts?.checksum ?? null)) return;
    writePiecePrefs(piece.id, {
      practised: practisedFacts && { checksum: practisedFacts.checksum, bars: practisedFacts.bars },
    });
  }, [piece.id, practisedFacts]);

  function setHands(next: HandSelection) {
    setHandsState(next);
    writePiecePrefs(piece.id, { hands: next });
  }

  function setLeftHand(next: LeftHandChoice) {
    setLeftHandState(next);
    writePiecePrefs(piece.id, { leftHand: next });
  }

  function setTranspose(next: number) {
    setTransposeState(next);
    writePiecePrefs(piece.id, { transpose: next });
  }

  return {
    written,
    writtenFacts,
    writtenKey,
    patterns,
    practised,
    leftHand,
    checksum,
    canTranspose,
    shown,
    score,
    transpose,
    scoreIn,
    playable,
    hands,
    twoHands,
    repeats,
    setRepeats,
    loop,
    setLoop,
    startBar,
    setStartBar,
    hasRepeats,
    hasTrill,
    order,
    keyboard,
    steps,
    range,
    playedBars,
    begins,
    firstBar,
    allGiven,
    keys,
    whites,
    beyond,
    notesById,
    scoreTerms,
    setHands,
    setLeftHand,
    setTranspose,
  };
}

export type PieceScoreState = ReturnType<typeof usePieceScore>;
