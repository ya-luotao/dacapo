import { useCallback, useMemo, useState } from 'react';
import { barHeatmap, barStepsIn, weakestLoop, type BarMetric } from '../../core/barHeatmap.ts';
import type { KeyRange } from '../../core/instrument.ts';
import type { PieceSessionRecord } from '../../core/log.ts';
import {
  hasExpressionMarkings,
  piecePhrases,
  piecePlan,
  stepsPerBar,
} from '../../core/piecePlan.ts';
import { keysOfRun } from '../../core/runKeys.ts';
import type { TakeEvent } from '../../core/takes.ts';
import { readPref, writePref } from '../../lib/localPrefs.ts';
import { usePieceSteps, usePracticeStore } from '../practice/context.ts';
import { useBarFormat } from './barFormat.ts';
import type { PieceFormat } from './format.ts';
import { PLAN_PREF, WEAK_ALL_KEYS_PREF } from './prefs.ts';
import { useRunRecorder, waitRecording, type RecordableRun, type RunContext } from './record.ts';
import { rhythmTakeDone, type RhythmRunState } from './rhythm.ts';
import type { Run } from './run.ts';
import { usePieceRuns } from './runs.ts';
import { labelledLoop, NO_RECORDS, scoreInKey, WEAK_BARS_PREF } from './sessionScore.ts';
import type { PieceScoreState } from './usePieceScore.ts';

/**
 * Persists completed steps and takes, computes the weak-bars measure heatmap, and builds the
 * piece's learning plan drawer data from stored runs.
 */
export function usePiecePlan({
  pieceId,
  pieceTitle,
  scoreState,
  tempo,
  rhythmMode,
  memoryMode,
  format,
  run,
  rhythm,
  initialMetric,
}: {
  pieceId: string;
  pieceTitle: string;
  scoreState: PieceScoreState;
  tempo: number;
  rhythmMode: boolean;
  memoryMode: boolean;
  format: PieceFormat;
  run: Run;
  rhythm: RhythmRunState;
  initialMetric: BarMetric;
}) {
  const {
    written,
    writtenFacts,
    practised,
    score,
    checksum,
    leftHand,
    transpose,
    hands,
    repeats,
    loop,
    keyboard,
    steps,
    range,
    order,
  } = scoreState;
  const store = usePracticeStore();
  const [weakBars, setWeakBarsState] = useState(() => readPref(WEAK_BARS_PREF) === '1');
  /** The piece's plan, over the score (per browser, as Weak bars is). */
  const [planShown, setPlanShownState] = useState(() => readPref(PLAN_PREF) === '1');
  const [metric, setMetric] = useState<BarMetric>(initialMetric);
  const [table, setTable] = useState(false);
  // Runs in another key are counted only when asked for (shared with the library's cards).
  const [allKeys, setAllKeysState] = useState(() => readPref(WEAK_ALL_KEYS_PREF) === '1');

  const recorded = useMemo<RecordableRun>(
    () =>
      rhythmMode
        ? {
            id: rhythm.id,
            // A run is practice once a key was played: a Start left to run alone is not.
            records: rhythm.last ? rhythm.records : NO_RECORDS,
            startedEpoch: rhythm.startedEpoch,
            // Played to the end, or a loop ended with Stop (a loop only ends that way).
            ended:
              rhythm.status === 'ended'
                ? {
                    completed: rhythm.end === 'done' || (rhythm.end === 'stopped' && loop !== null),
                  }
                : null,
            take: rhythm.take,
            takeDone: rhythmTakeDone(rhythm),
          }
        : waitRecording(run),
    [rhythmMode, rhythm, run, loop],
  );

  const context: RunContext = {
    pieceId,
    checksum,
    title: pieceTitle,
    hands,
    loop: labelledLoop(loop, score.measures),
    repeats,
    tempo,
    ...(rhythmMode && { mode: 'rhythm' as const }),
    ...(memoryMode && { mode: 'memory' as const }),
    ...(leftHand !== 'written' && { leftHand }),
    ...(transpose !== 0 && { transpose }),
    // A keyboard with fewer keys goes with the run: whatever reads it knows the app's notes.
    keys: keyboard,
  };
  useRunRecorder(recorded, context, store);

  // The measure heatmap: this piece's step records, read when the page opens.
  const allRecords = usePieceSteps(pieceId);
  // The keyboard a past run was played on (`keysOfRun`): the one its session keeps, and its
  // take is read with it, whatever keyboard is chosen now.
  const keysOfPast = useCallback(
    (session: PieceSessionRecord, events: readonly TakeEvent[]): KeyRange | null => {
      if (!session.keys && !session.given) return null;
      const semitones = session.transpose ?? 0;
      const played = semitones === transpose ? score : scoreInKey(practised, semitones);
      if (!played) return null;
      return keysOfRun({
        score: played,
        hands: session.hands,
        repeats: session.repeats,
        loop: session.loop,
        mode: session.mode === 'rhythm' ? 'rhythm' : 'wait',
        keys: session.keys,
        given: session.given,
        completed: session.completed,
        events,
        records: allRecords?.filter((r) => r.sessionId === session.id),
      });
    },
    [allRecords, transpose, score, practised],
  );

  // Runs with another left hand are runs of other notes: neither counted nor an older version.
  const runs = usePieceRuns(pieceId);
  const records = useMemo(() => {
    if (!allRecords) return null;
    const others = new Set(
      runs.filter((item) => (item.leftHand ?? 'written') !== leftHand).map((item) => item.id),
    );
    return others.size === 0 ? allRecords : allRecords.filter((r) => !others.has(r.sessionId));
  }, [allRecords, runs, leftHand]);

  const otherKeyRuns = transpose !== 0 || runs.some((item) => item.transpose !== undefined);
  const handBars = useMemo(
    () => [...new Set(steps.map((s) => s.measure))].sort((a, b) => a - b),
    [steps],
  );
  // The steps a time through each bar takes: they tell the rounds of a loop of one bar apart.
  const barSteps = useMemo(() => barStepsIn(steps), [steps]);
  const heat = useMemo(
    () =>
      barHeatmap(records ?? [], {
        checksum,
        hands,
        bars: handBars,
        metric,
        allKeys,
        barSteps,
      }),
    [records, checksum, hands, handBars, metric, allKeys, barSteps],
  );
  const weakest = useMemo(() => weakestLoop(heat.cells, order), [heat, order]);
  const barFormat = useBarFormat(format, metric);

  // The piece's plan (docs/PIECES.md, "A piece's plan"): of the notes as written, from the
  // records of every run of the piece. Of the run in progress the times through it has finished
  // count: a tick comes as a round of the loop is completed, not under the player's hands. (In
  // rhythm mode a time through is told whole from the records, so all of them are taken.)
  const planOf = useMemo(
    () => ({
      phrases: piecePhrases(written, keyboard),
      barSteps: stepsPerBar(written),
      hasExpression: hasExpressionMarkings(written),
    }),
    [written, keyboard],
  );
  const live = recorded.ended ? null : recorded.id;
  const perRound = range ? range.last - range.first + 1 : 0;
  const lead = range ? (range.start ?? range.first) - range.first : 0;
  const learning = useMemo(() => {
    if (!planShown || !allRecords) return null;
    const mine = allRecords.filter((r) => r.sessionId === live);
    // The steps of the round the run is in, not yet through.
    const open = rhythmMode || perRound === 0 ? 0 : (mine.length + lead) % perRound;
    const held = new Set(open === 0 ? [] : mine.slice(-open).map((r) => r.id));
    return piecePlan({
      pieceId,
      ...planOf,
      facts: writtenFacts,
      sessions: runs,
      steps: held.size === 0 ? allRecords : allRecords.filter((r) => !held.has(r.id)),
    });
  }, [
    planShown,
    allRecords,
    live,
    rhythmMode,
    perRound,
    lead,
    pieceId,
    planOf,
    writtenFacts,
    runs,
  ]);

  const planAvailable = planOf.phrases.length > 0;
  const weakAvailable = weakBars || heat.cells.some((c) => c.runs > 0);

  function setAllKeys(next: boolean) {
    setAllKeysState(next);
    writePref(WEAK_ALL_KEYS_PREF, next ? '1' : null);
  }

  function setWeakBars(next: boolean) {
    setWeakBarsState(next);
    writePref(WEAK_BARS_PREF, next ? '1' : null);
    if (!next) setTable(false);
  }

  function setPlanShown(next: boolean) {
    setPlanShownState(next);
    writePref(PLAN_PREF, next ? '1' : null);
  }

  return {
    store,
    recorded,
    context,
    allRecords,
    runs,
    records,
    keysOfPast,
    weakBars,
    setWeakBars,
    planShown,
    setPlanShown,
    metric,
    setMetric,
    table,
    setTable,
    allKeys,
    setAllKeys,
    otherKeyRuns,
    heat,
    weakest,
    barFormat,
    learning,
    planAvailable,
    weakAvailable,
  };
}

export type PiecePlanState = ReturnType<typeof usePiecePlan>;
