import { useMemo } from 'react';
import type { ScoreNote, Step } from '../../core/score.ts';
import { NO_HINTS, type OpenPlayback } from './sessionScore.ts';
import type { PiecePlaybackState } from './usePiecePlayback.ts';

/**
 * Computes the on-screen piano highlights (marked target/sounding keys, playback wrong keys,
 * lighter hints for ornaments and app-played notes, and printed fingerings) for the active step.
 */
export function usePianoHighlight({
  playback,
  playbackView,
  listening,
  rhythmMode,
  memoryMode,
  showKeys,
  step,
  waitPressed,
  promptMidis,
  notesById,
}: {
  playback: OpenPlayback | null;
  playbackView: PiecePlaybackState['playbackView'];
  listening: boolean;
  rhythmMode: boolean;
  memoryMode: boolean;
  showKeys: boolean;
  step: Step | null;
  waitPressed: readonly number[] | undefined;
  promptMidis: readonly number[] | undefined;
  notesById: ReadonlyMap<string, ScoreNote>;
}) {
  const marked = useMemo(() => {
    // A run played back shows the keys it pressed, its wrong ones apart.
    if (playbackView)
      return new Set(playbackView.sounding.filter((m) => !playbackView.wrong.includes(m)));
    if (playback) return new Set<number>();
    // While listening the keyboard shows what sounds; otherwise, with Show keys, what to play.
    if (listening) return new Set(step?.midis ?? []);
    if (rhythmMode) return showKeys && step ? new Set(step.midis) : new Set<number>();
    // By heart: the keys are shown only while a wrong key shows the step's notes.
    if (memoryMode) return new Set(promptMidis ?? []);
    return showKeys && step
      ? new Set(step.midis.filter((m) => !waitPressed?.includes(m)))
      : new Set<number>();
  }, [
    playbackView,
    playback,
    listening,
    rhythmMode,
    memoryMode,
    promptMidis,
    showKeys,
    step,
    waitPressed,
  ]);

  const playbackWrong = useMemo(() => new Set(playbackView?.wrong ?? []), [playbackView]);

  // With Show keys, an ornament's other keys in a lighter mark (docs/EXPRESSION.md).
  const hinted = useMemo(() => {
    if (listening || memoryMode || !showKeys || !step?.ornaments) return NO_HINTS;
    return new Set(step.ornaments.flatMap((o) => o.keys).filter((k) => !marked.has(k)));
  }, [listening, memoryMode, showKeys, step, marked]);

  // The keys the app plays for the player, in the same lighter mark: shown, not asked for.
  const lighter = useMemo(() => {
    if (playback || listening || memoryMode || !showKeys || !step?.given) return hinted;
    return new Set([...hinted, ...step.given]);
  }, [playback, listening, memoryMode, showKeys, step, hinted]);

  // The fingers printed for the keys marked (a piece without fingering has none).
  const fingers = useMemo(() => {
    const out = new Map<number, number>();
    for (const id of step?.noteIds ?? []) {
      const note = notesById.get(id);
      if (note?.finger != null && !out.has(note.midi)) out.set(note.midi, note.finger);
    }
    return out;
  }, [step, notesById]);

  return { marked, playbackWrong, lighter, fingers };
}
