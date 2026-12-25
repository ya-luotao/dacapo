import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { TrillStart } from '../../core/ornaments.ts';
import { DEMO_VELOCITY, demoPlan } from '../../core/playback.ts';
import {
  comparePlayback,
  keysStruck,
  playbackAt,
  takePlayback,
  type PlaybackRun,
  type TakePlayback,
} from '../../core/takePlayback.ts';
import { useT } from '../../i18n/index.ts';
import { createDemoPlayer } from '../../output/demo.ts';
import type { MidiOutput } from '../../output/output.ts';
import { browserClock, type Scheduler } from '../../output/scheduler.ts';
import { ACCOMPANIMENT_LEVELS, readAccompanimentLevel } from '../output/prefs.ts';
import { useFallbackTouchCalibration } from '../touchCalibration.ts';
import type { CompareChoice } from './PlaybackBar.tsx';
import { NO_KEYS, saveRunMidi, type OpenPlayback, type PlaybackSource } from './sessionScore.ts';
import type { PieceScoreState } from './usePieceScore.ts';

/**
 * Demo listening, take playback (including Compare mode), and MIDI export for a piece session.
 */
export function usePiecePlayback({
  pieceTitle,
  scoreState,
  tempo,
  trillStart,
  output,
}: {
  pieceTitle: string;
  scoreState: PieceScoreState;
  tempo: number;
  trillStart: TrillStart;
  output: { scheduler: Scheduler; onInterrupt: MidiOutput['onInterrupt'] };
}) {
  const { score, scoreIn, order, steps, hands, loop, startBar } = scoreState;
  const t = useT();
  const touchCalibration = useFallbackTouchCalibration();
  const [player] = useState(() =>
    createDemoPlayer(output.scheduler, browserClock, output.onInterrupt),
  );
  const demo = useSyncExternalStore(player.subscribe, player.getState);
  const demoStep = useSyncExternalStore(player.subscribe, player.currentStep);
  const demoCue = useSyncExternalStore(player.subscribe, player.cue);
  /** A run played back (docs/PIECES.md, "Play back your run"): the sheets give way to the score. */
  const [playback, setPlayback] = useState<OpenPlayback | null>(null);
  const listening = demo !== 'stopped';
  const scale = tempo / 100;

  const plan = useMemo(
    () => demoPlan({ score, order, steps, hands, loop, startBar, scale, trillStart }),
    [score, order, steps, hands, loop, startBar, scale, trillStart],
  );

  useEffect(
    () => () => {
      player.stop();
      output.scheduler.panic();
    },
    [player, output],
  );

  // A run played back: its own steps (its hands and repeats), the keys of the step struck so far,
  // and what sounds at this moment (read again as each key of the plan goes down or up).
  const playing = playback && demo !== 'stopped' ? playback.data : null;
  const playbackStep = playing && demoStep !== null ? (playing.steps[demoStep] ?? null) : null;
  const playbackView = useMemo(() => {
    if (!playing) return null;
    const ms = player.position()?.ms ?? 0;
    const since = playing.plan.steps.findLast((s) => s.at <= ms)?.at ?? 0;
    return {
      ...playbackAt(playing, ms),
      pressed: demoStep === null ? NO_KEYS : keysStruck(playing, demoStep, since, ms),
      cue: demoCue,
    };
  }, [playing, player, demoStep, demoCue]);

  const playbackMeasures = useMemo(
    () => (playback ? playback.data.bars.map((b) => b.measure) : []),
    [playback],
  );

  /** Starts, pauses, or resumes demo listening. `beforeStart` prepares the session for playback. */
  function toggleDemo(beforeStart: () => void) {
    // The player's own state: a click can come before React has rendered the last change.
    const state = player.getState();
    if (state === 'playing') player.pause();
    else if (state === 'paused') player.resume();
    else if (plan) {
      beforeStart();
      player.play(plan, DEMO_VELOCITY);
    }
  }

  /** Keeps an active demo playing at the same musical position after a tempo change. */
  function retimeDemo(nextTempo: number) {
    const state = player.getState();
    const at = player.position();
    if (state === 'stopped' || !at || playback) return;
    const retimed = demoPlan({
      score,
      order,
      steps,
      hands,
      loop,
      startBar,
      scale: nextTempo / 100,
      trillStart,
    });
    if (!retimed) {
      player.stop();
      return;
    }
    // Milliseconds scale inversely with the tempo; the place in the music stays.
    player.play(
      retimed,
      DEMO_VELOCITY,
      { round: at.round, ms: (at.ms * tempo) / nextTempo },
      state === 'paused',
    );
  }

  /** The plan of a run played back: as it was played, or compared with the score as written. */
  function playbackOf(source: PlaybackSource, compare: CompareChoice): TakePlayback | null {
    // The keys of a take are the keys played: it is read against the piece in its run's key.
    const played = scoreIn(source.settings.transpose);
    if (!played) return null;
    const input: PlaybackRun = {
      score: played,
      hands: source.settings.hands,
      repeats: source.settings.repeats,
      loop: source.settings.loop,
      mode: source.mode,
      tempo: source.settings.tempo,
      latency: source.settings.latency,
      events: source.events,
      trillStart,
      // The notes the app played for the player sound as the other hand does.
      keys: source.settings.keys,
      givenVelocity: ACCOMPANIMENT_LEVELS[readAccompanimentLevel()],
      pedal: touchCalibration?.pedal ?? null,
    };
    return compare === 'off' ? takePlayback(input) : comparePlayback(input, compare);
  }

  /** Plays a run back: `beforeStart` silences active playback and pauses the wait clock. */
  function startPlayback(source: PlaybackSource, beforeStart: () => void) {
    const data = playbackOf(source, 'off');
    if (!data) return;
    beforeStart();
    setPlayback({ source, compare: 'off', data });
    player.play(data.plan, DEMO_VELOCITY);
  }

  function togglePlayback() {
    if (!playback) return;
    const state = player.getState();
    if (state === 'playing') player.pause();
    else if (state === 'paused') player.resume();
    else player.play(playback.data.plan, DEMO_VELOCITY);
  }

  function playbackFrom(measure: number) {
    const bar = playback?.data.bars.find((b) => b.measure === measure);
    if (!playback || !bar) return;
    player.play(playback.data.plan, DEMO_VELOCITY, { round: 0, ms: bar.at });
  }

  function comparePlaybackBy(compare: CompareChoice) {
    if (!playback) return;
    const data = playbackOf(playback.source, compare);
    if (!data) return;
    setPlayback({ ...playback, compare, data });
    player.play(data.plan, DEMO_VELOCITY);
  }

  function closePlayback() {
    player.stop();
    setPlayback(null);
  }

  function clearPlayback() {
    setPlayback(null);
  }

  function saveRun(source: PlaybackSource, startedAt: number, sameNotes = true): boolean {
    return saveRunMidi(pieceTitle || t('pieces.untitled'), score, source, startedAt, sameNotes);
  }

  return {
    player,
    demo,
    demoStep,
    listening,
    plan,
    playback,
    playbackStep,
    playbackView,
    playbackMeasures,
    toggleDemo,
    retimeDemo,
    startPlayback,
    togglePlayback,
    playbackFrom,
    comparePlaybackBy,
    closePlayback,
    clearPlayback,
    saveRun,
  };
}

export type PiecePlaybackState = ReturnType<typeof usePiecePlayback>;
