import { useEffect, useLayoutEffect, useRef, type Dispatch, type RefObject } from 'react';
import type { PedalPositions, TakeInput } from '../../core/takes.ts';
import type { PedalCalibration } from '../../core/touchCalibration.ts';
import type { BarLoop } from '../../core/wait.ts';
import type { InputHub } from '../../input/hub.ts';
import { isTextEntry } from '../../input/keyboard.ts';
import type { DemoPlayer } from '../../output/demo.ts';
import { hasOpenDialog } from '../dialog.ts';
import { rhythmTakeDone, type RhythmAction, type RhythmRunState } from './rhythm.ts';
import { takeDone, type Run, type RunAction } from './run.ts';
import type { RhythmPlayer } from './useRhythmPlayer.ts';

/** Live pedal state tracked between runs (64 stays null until a CC 64 event is observed). */
export interface LivePedals {
  64: number | null;
  66: number;
  67: number;
}

/**
 * Routes MIDI / computer-keyboard hub events to either wait/memory mode or rhythm mode,
 * keeping key-ups and pedal events flowing into the open take without re-rendering the page.
 */
export function usePieceMidiInput({
  hub,
  player,
  rhythmPlayer,
  rhythmMode,
  calibrating,
  playingBack,
  run,
  rhythm,
  dispatch,
  dispatchRhythm,
  takeOpenRef,
  pedalsRef,
  readPedals,
  pedalCalibration,
}: {
  hub: InputHub;
  player: DemoPlayer;
  rhythmPlayer: RhythmPlayer;
  rhythmMode: boolean;
  calibrating: boolean;
  playingBack: boolean;
  run: Run;
  rhythm: RhythmRunState;
  dispatch: Dispatch<RunAction>;
  dispatchRhythm: Dispatch<RhythmAction>;
  takeOpenRef: RefObject<boolean>;
  pedalsRef: RefObject<LivePedals>;
  readPedals: () => PedalPositions;
  pedalCalibration: PedalCalibration | null;
}) {
  const keysTo = useRef({ rhythmMode, calibrating, playingBack, readPedals, pedalCalibration });
  useLayoutEffect(() => {
    keysTo.current = { rhythmMode, calibrating, playingBack, readPedals, pedalCalibration };
    takeOpenRef.current = rhythmMode
      ? rhythm.take !== null && !rhythmTakeDone(rhythm)
      : run.take !== null && !takeDone(run);
  });

  useEffect(
    () =>
      hub.onEvent((event) => {
        if (event.type === 'pedal')
          pedalsRef.current = { ...pedalsRef.current, [event.controller]: event.value };
        if (event.type === 'sustain' || keysTo.current.calibrating) return;
        if (event.type !== 'on') {
          if (!takeOpenRef.current) return;
          const input: TakeInput =
            event.type === 'pedal'
              ? {
                  type: 'pedal',
                  controller: event.controller,
                  value: event.value,
                  time: event.time,
                }
              : { type: 'off', midi: event.midi, time: event.time };
          if (keysTo.current.rhythmMode) dispatchRhythm({ type: 'input', input });
          else if (player.getState() === 'stopped') dispatch({ type: 'input', input });
          return;
        }
        if (keysTo.current.rhythmMode) {
          if (rhythmPlayer.getSnapshot().state === 'stopped') return;
          const result = rhythmPlayer.press(event.midi, event.time);
          const { midi, velocity, time } = event;
          dispatchRhythm({ type: 'played', result, midi, velocity, time });
          return;
        }
        // Not while the demo or a run played back is on (or the transport is open).
        if (player.getState() !== 'stopped' || keysTo.current.playingBack) return;
        takeOpenRef.current = true;
        dispatch({
          type: 'press',
          midi: event.midi,
          velocity: event.velocity,
          time: event.time,
          at: Date.now(),
          pedals: keysTo.current.readPedals(),
          pedal: keysTo.current.pedalCalibration,
        });
      }),
    [hub, player, rhythmPlayer, dispatch, dispatchRhythm, takeOpenRef, pedalsRef],
  );
}

/**
 * Global transport & loop shortcuts for a piece session (Space, R, L), disabled while typing or
 * while an overlay, dialog, or Options popover is open.
 */
export function usePieceShortcuts({
  optionsRef,
  blocked,
  hasSummary,
  hasPlayback,
  rhythmMode,
  canStartRhythm,
  canListen,
  inTime,
  loop,
  weakest,
  currentBar,
  onTogglePlayback,
  onStartRhythm,
  onListen,
  onRestart,
  onStopRhythm,
  onClearLoop,
  onLoopWeakest,
  onLoopBar,
  onSettle,
}: {
  optionsRef: RefObject<HTMLDetailsElement | null>;
  blocked: boolean;
  hasSummary: boolean;
  hasPlayback: boolean;
  rhythmMode: boolean;
  canStartRhythm: boolean;
  canListen: boolean;
  inTime: boolean;
  loop: BarLoop | null;
  weakest: BarLoop | null;
  currentBar: number;
  onTogglePlayback: () => void;
  onStartRhythm: () => void;
  onListen: () => void;
  onRestart: () => void;
  onStopRhythm: () => void;
  onClearLoop: () => void;
  onLoopWeakest: () => void;
  onLoopBar: (bar: number) => void;
  onSettle: () => void;
}) {
  const shortcutRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  useLayoutEffect(() => {
    shortcutRef.current = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (isTextEntry(e.target)) return;
      if (
        e.target instanceof Element &&
        e.target.closest(
          'button, a, summary, input, select, textarea, [role="button"], [role="slider"], [role="dialog"], [contenteditable], [contenteditable="true"]',
        )
      )
        return;
      if (blocked || optionsRef.current?.open || hasOpenDialog()) return;
      if (e.code === 'Space') {
        if (hasSummary && !hasPlayback) return;
        if (hasPlayback) {
          e.preventDefault();
          onTogglePlayback();
        } else if (rhythmMode) {
          if (canStartRhythm) {
            e.preventDefault();
            onStartRhythm();
          }
        } else if (canListen) {
          e.preventDefault();
          onListen();
        }
      } else if (e.code === 'KeyR') {
        if (hasPlayback) return;
        if (!rhythmMode) {
          e.preventDefault();
          onRestart();
        } else if (inTime) {
          e.preventDefault();
          onStopRhythm();
        }
      } else if (e.code === 'KeyL') {
        if (inTime || hasPlayback) return;
        e.preventDefault();
        if (loop) {
          onClearLoop();
        } else if (weakest) {
          onLoopWeakest();
          return;
        } else {
          onLoopBar(currentBar);
        }
        onSettle();
      }
    };
  });

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => shortcutRef.current?.(e);
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, []);
}
