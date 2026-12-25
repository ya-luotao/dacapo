import { useMemo } from 'react';
import { rhythmAdvice, waitAdvice } from '../../core/advice.ts';
import { analyzeExpression, type Melody } from '../../core/expression.ts';
import { tempoLadder } from '../../core/tempoLadder.ts';
import { useRunTouchCalibration } from '../touchCalibration.ts';
import { afterRun, stepHand } from './advice.ts';
import { recordedRun } from './record.ts';
import { labelledLoop } from './sessionScore.ts';
import type { PiecePlanState } from './usePiecePlan.ts';
import type { PieceScoreState } from './usePieceScore.ts';
import type { RhythmSessionState } from './useRhythmSession.ts';
import type { WaitSessionState } from './useWaitSession.ts';

/**
 * Post-run analysis for a piece session: expression analysis for wait and rhythm takes,
 * next-step advice, review status change, and the reached tempo ladder rung.
 */
export function usePieceFeedback({
  pieceId,
  scoreState,
  melody,
  rhythmMode,
  waitState,
  rhythmState,
  planState,
  reviewOut,
  ignoringInput = false,
}: {
  pieceId: string;
  scoreState: PieceScoreState;
  melody: Melody;
  rhythmMode: boolean;
  waitState: WaitSessionState;
  rhythmState: RhythmSessionState;
  planState: PiecePlanState;
  reviewOut: boolean;
  ignoringInput?: boolean;
}) {
  const { writtenFacts, score, hands, twoHands, repeats, loop, keyboard, notesById } = scoreState;
  const { done, run, summary } = waitState;
  const { rhythm, rhythmSettings, rhythmSummary, latency, calibrating } = rhythmState;
  const { recorded, context, runs, allRecords } = planState;
  const touchCalibration = useRunTouchCalibration(
    rhythmMode ? rhythm.id : run.id,
    rhythmMode ? rhythm.status === 'running' : !done && !calibrating && !ignoringInput,
  );

  // The run's expression, from its take (docs/EXPRESSION.md): once it is over, and again as the
  // keys held at the end are let go.
  const waitTake = done ? run.take : null;
  const waitExpression = useMemo(
    () =>
      waitTake
        ? analyzeExpression({
            score,
            hands,
            repeats,
            loop,
            mode: 'wait',
            events: waitTake.events,
            melody,
            keys: keyboard,
            calibration: touchCalibration,
          })
        : null,
    [waitTake, score, hands, repeats, loop, melody, keyboard, touchCalibration],
  );

  const rhythmTake = rhythmSummary ? rhythm.take : null;
  const rhythmExpression = useMemo(
    () =>
      rhythmTake && rhythmSettings
        ? analyzeExpression({
            score,
            hands: rhythmSettings.hands,
            repeats: rhythmSettings.repeats,
            loop: rhythmSettings.loop,
            mode: 'rhythm',
            scale: rhythmSettings.tempo / 100,
            latency: rhythmSettings.latency,
            events: rhythmTake.events,
            melody,
            keys: rhythmSettings.keys,
            calibration: touchCalibration,
          })
        : null,
    [rhythmTake, rhythmSettings, score, melody, touchCalibration],
  );

  // What to work on next (docs/ADVICE.md): the run just played, as its records will have it,
  // among the piece's other runs; then the first rule that applies to its figures.
  const over = summary !== null || rhythmSummary !== null;
  const played = useMemo(() => {
    if (!over) return null;
    // A rhythm run is read against what it was started with, whatever was changed since.
    const settings = rhythmMode ? rhythmSettings : null;
    const latest = recordedRun(
      recorded,
      settings
        ? {
            ...context,
            hands: settings.hands,
            repeats: settings.repeats,
            loop: labelledLoop(settings.loop, score.measures),
            tempo: settings.tempo,
          }
        : context,
    );
    if (!latest) return null;
    return {
      run: latest,
      after: afterRun(latest, { sessions: runs, steps: allRecords }, writtenFacts, reviewOut),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the context is the run's: it is read when the run is over
  }, [over, recorded, rhythmSettings, runs, allRecords, writtenFacts, reviewOut]);

  const advice = useMemo(() => {
    if (!played) return null;
    const { after } = played;
    const touchCalibrated = touchCalibration !== null;
    const pedalCalibrated =
      touchCalibration?.pedal !== null && touchCalibration?.pedal !== undefined;
    if (rhythmSummary)
      return rhythmAdvice({
        tempo: played.run.session.tempo,
        summary: rhythmSummary,
        calibrated: latency !== null,
        whole: after.whole,
        next: after.ladder.next,
        expression: rhythmExpression,
        touchCalibrated,
        pedalCalibrated,
      });
    if (!summary) return null;
    return waitAdvice({
      stage: run.memory?.stage ?? null,
      hands,
      twoHands,
      // The steps the player had a key of: one passed is the app's.
      steps: run.records
        .filter((r) => !r.passed)
        .map((r) => ({
          measure: r.measure,
          ms: r.ms,
          wrong: r.wrong,
          prompts: r.prompts,
          hand: stepHand(run.steps[r.step], (id) => notesById.get(id)?.hand),
        })),
      notes: after.notes,
      whole: after.whole,
      next: after.ladder.next,
      expression: waitExpression,
      touchCalibrated,
      pedalCalibrated,
    });
  }, [
    played,
    rhythmSummary,
    summary,
    latency,
    run,
    hands,
    twoHands,
    notesById,
    rhythmExpression,
    waitExpression,
    touchCalibration,
  ]);

  // The rung reached with these hands, marked in the tempo control.
  const reached = useMemo(
    () => tempoLadder(pieceId, hands, runs, allRecords, writtenFacts).reached,
    [pieceId, hands, runs, allRecords, writtenFacts],
  );

  return {
    waitExpression,
    rhythmExpression,
    touchCalibrated: touchCalibration !== null,
    played,
    advice,
    reached,
  };
}

export type PieceFeedbackState = ReturnType<typeof usePieceFeedback>;
