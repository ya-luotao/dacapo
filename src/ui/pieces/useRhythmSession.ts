import { useMemo, useReducer, useState, type RefObject } from 'react';
import type { TrillStart } from '../../core/ornaments.ts';
import { demoPlan, type playedForPlayer } from '../../core/playback.ts';
import { rhythmPlan } from '../../core/rhythm.ts';
import { summarizeRhythm } from '../../core/rhythmRun.ts';
import type { PedalPositions } from '../../core/takes.ts';
import type { PedalCalibration } from '../../core/touchCalibration.ts';
import type { MidiOutput } from '../../output/output.ts';
import type { ClickMode } from '../../output/rhythm.ts';
import type { Scheduler } from '../../output/scheduler.ts';
import { ACCOMPANIMENT_LEVELS, readAccompanimentLevel } from '../output/prefs.ts';
import { idleRhythm, rhythmReducer } from './rhythm.ts';
import {
  markLatencyCalibrationOffered,
  readClickMode,
  readClickVolume,
  readLatency,
  shouldOfferLatencyCalibration,
  writeClickMode,
  writeClickVolume,
} from './rhythmPrefs.ts';
import { newRunId, type RunSettings } from './sessionScore.ts';
import type { PieceScoreState } from './usePieceScore.ts';
import { useRhythmPlayer } from './useRhythmPlayer.ts';

/**
 * Rhythm-mode playback, run state, click/volume settings, and latency calibration state.
 */
export function useRhythmSession({
  rhythmMode,
  scoreState,
  tempo,
  scale,
  trillStart,
  forPlayer,
  hasOutput,
  output,
  blockMetronome,
  takeOpenRef,
  readPedals,
  pedalCalibration,
}: {
  rhythmMode: boolean;
  scoreState: PieceScoreState;
  tempo: number;
  scale: number;
  trillStart: TrillStart;
  forPlayer: ReturnType<typeof playedForPlayer>;
  hasOutput: boolean;
  output: { scheduler: Scheduler; onInterrupt: MidiOutput['onInterrupt'] };
  blockMetronome: () => () => void;
  takeOpenRef: RefObject<boolean>;
  readPedals: () => PedalPositions;
  pedalCalibration: PedalCalibration | null;
}) {
  const { score, order, steps, hands, repeats, loop, startBar, transpose, keyboard } = scoreState;
  const [clickMode, setClickModeState] = useState(readClickMode);
  const [volume, setVolumeState] = useState(readClickVolume);
  const [latency, setLatency] = useState(readLatency);
  /** Latency calibration sheet: one-time first-run offer, or opened manually/from advice. */
  const [calibration, setCalibration] = useState<'offer' | 'open' | null>(null);
  const [calibrating, setCalibrating] = useState(false);

  const { player: rhythmPlayer, snapshot: beat } = useRhythmPlayer(
    output.scheduler,
    output.onInterrupt,
    blockMetronome,
  );
  const [rhythm, dispatchRhythm] = useReducer(rhythmReducer, newRunId(), idleRhythm);
  /** What the rhythm run was started with: its result is read against it, whatever changes since. */
  const [rhythmSettings, setRhythmSettings] = useState<RunSettings | null>(null);
  const inTime = beat.state !== 'stopped';

  const timed = useMemo(
    () =>
      rhythmMode ? rhythmPlan({ score, order, steps, loop, startBar, scale, trillStart }) : null,
    [rhythmMode, score, order, steps, loop, startBar, scale, trillStart],
  );
  // In rhythm mode the other hand plays in time, from the same timeline.
  const timedBacking = useMemo(
    () =>
      rhythmMode && forPlayer && hasOutput
        ? demoPlan({
            score,
            order,
            steps,
            hands,
            loop,
            startBar,
            scale,
            include: forPlayer,
            trillStart,
          })
        : null,
    [
      rhythmMode,
      hands,
      forPlayer,
      hasOutput,
      score,
      order,
      steps,
      loop,
      startBar,
      scale,
      trillStart,
    ],
  );

  const rhythmSummary = useMemo(
    () =>
      rhythmMode && rhythm.status === 'ended' && !rhythm.hidden && rhythm.timings.length > 0
        ? summarizeRhythm(rhythm.timings)
        : null,
    [rhythmMode, rhythm],
  );

  function setClickMode(choice: ClickMode) {
    setClickModeState(choice);
    writeClickMode(choice);
  }

  function setVolume(next: number) {
    setVolumeState(next);
    writeClickVolume(next);
  }

  /** Starts a rhythm run (from a click: the click needs a user gesture to sound). */
  function startRhythm(beforeStart: () => void, afterStart: () => void) {
    if (!timed) return;
    setCalibration(null);
    beforeStart();
    const id = newRunId();
    const offset = readLatency()?.offset ?? 0;
    const origin = rhythmPlayer.start({
      plan: timed,
      backing: timedBacking,
      velocity: ACCOMPANIMENT_LEVELS[readAccompanimentLevel()],
      clickMode,
      volume,
      latency: offset,
      onSettled: (timings) => dispatchRhythm({ type: 'settled', timings }),
      onEnd: (reason) => dispatchRhythm({ type: 'end', reason }),
    });
    takeOpenRef.current = true;
    setRhythmSettings({ hands, repeats, loop, tempo, latency: offset, transpose, keys: keyboard });
    dispatchRhythm({
      type: 'start',
      id,
      epochOrigin: Date.now() - performance.now() + origin,
      origin,
      latency: offset,
      pedals: readPedals(),
      pedal: pedalCalibration,
    });
    afterStart();
  }

  function toggleRhythm(beforeStart: () => void, afterStart: () => void) {
    if (rhythmPlayer.getSnapshot().state !== 'stopped') {
      rhythmPlayer.stop();
      return;
    }
    if (shouldOfferLatencyCalibration()) {
      markLatencyCalibrationOffered();
      setCalibration('offer');
      return;
    }
    startRhythm(beforeStart, afterStart);
  }

  function resetRhythm() {
    dispatchRhythm({ type: 'reset', id: newRunId() });
  }

  function hideRhythm() {
    dispatchRhythm({ type: 'hide' });
  }

  return {
    clickMode,
    setClickMode,
    volume,
    setVolume,
    latency,
    setLatency,
    calibration,
    setCalibration,
    calibrating,
    setCalibrating,
    rhythmPlayer,
    beat,
    inTime,
    rhythm,
    dispatchRhythm,
    rhythmSettings,
    timed,
    rhythmSummary,
    startRhythm,
    toggleRhythm,
    resetRhythm,
    hideRhythm,
  };
}

export type RhythmSessionState = ReturnType<typeof useRhythmSession>;
