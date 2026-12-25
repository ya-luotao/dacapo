import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  hiddenBars,
  PROMPT_SHOW_MS,
  promptsByBar,
  randomPhraseStart,
  START_SHOW_MS,
  type MemoryStage,
} from '../../core/memory.ts';
import type { TrillStart } from '../../core/ornaments.ts';
import { summarizeRun } from '../../core/pieceRun.ts';
import { accompanimentPlan, playedForPlayer } from '../../core/playback.ts';
import { readPref, writePref } from '../../lib/localPrefs.ts';
import { createAccompanist } from '../../output/accompany.ts';
import { browserClock, type Scheduler } from '../../output/scheduler.ts';
import { ACCOMPANIMENT_LEVELS, readAccompanimentLevel } from '../output/prefs.ts';
import { writePiecePrefs } from './prefs.ts';
import { runReducer, startRun } from './run.ts';
import { ACCOMPANY_PREF, newRunId, WRONG_FLASH_MS } from './sessionScore.ts';
import type { PieceScoreState } from './usePieceScore.ts';

/**
 * Wait-mode and memory-mode run state, automatic other-hand accompaniment, wrong-key flashes,
 * and memory prompts (wrong-key reveal, Peek / KeyP, Start anywhere).
 */
export function useWaitSession({
  pieceId,
  scoreState,
  scale,
  trillStart,
  rhythmMode,
  memoryMode,
  initialStage,
  hasOutput,
  listening,
  scheduler,
}: {
  pieceId: string;
  scoreState: PieceScoreState;
  scale: number;
  trillStart: TrillStart;
  rhythmMode: boolean;
  memoryMode: boolean;
  initialStage: MemoryStage;
  hasOutput: boolean;
  listening: boolean;
  scheduler: Scheduler;
}) {
  const { score, order, steps, hands, loop, range, playedBars, firstBar, keyboard } = scoreState;
  /** Memory mode: how much of the score is shown (per piece, in this browser). */
  const [stage, setStageState] = useState<MemoryStage>(initialStage);
  const [accompany, setAccompanyState] = useState(() => readPref(ACCOMPANY_PREF) !== '0');
  const [accompanist] = useState(() => createAccompanist(scheduler, browserClock));

  // What the instrument plays for the player: the other hand when it accompanies, and the notes
  // of the hands practised that lie beyond the keyboard, whether or not it does.
  const forPlayer = useMemo(
    () => playedForPlayer(hands, accompany, keyboard),
    [hands, accompany, keyboard],
  );
  const backing = useMemo(
    () =>
      forPlayer
        ? accompanimentPlan({
            score,
            order,
            steps,
            hand: null,
            include: forPlayer,
            loop,
            scale,
            trillStart,
          })
        : null,
    [score, order, steps, forPlayer, loop, scale, trillStart],
  );
  const accompanying = hasOutput && backing !== null && !listening;

  // Memory mode: the bars hidden at the stage, for a run from its first bar (P7).
  const memory = useMemo(
    () => (memoryMode ? { stage, hidden: hiddenBars(score.measures, stage, firstBar) } : null),
    [memoryMode, stage, score, firstBar],
  );
  const [run, dispatch] = useReducer(
    runReducer,
    { id: newRunId(), steps, range, memory },
    startRun,
  );
  // Any change of hands, bars, repeats or what is hidden starts over (React's pattern for state
  // derived from props: set during render, before anything is painted).
  if (run.steps !== steps || run.range !== range || run.memory !== memory)
    dispatch({ type: 'restart', id: newRunId(), steps, range, memory });

  // Each completed step sets off the other hand's notes that belong to it.
  const handled = useRef(0);
  useEffect(() => {
    const records = run.records;
    // A new run starts with no records.
    const from = records.length < handled.current ? 0 : handled.current;
    handled.current = records.length;
    if (!accompanying || !backing) return;
    const velocity = ACCOMPANIMENT_LEVELS[readAccompanimentLevel()];
    for (const record of records.slice(from))
      accompanist.complete(backing, record.step, record.at, velocity);
  }, [run.records, accompanying, backing, accompanist]);

  const wrongKey = run.wrongKey;
  useEffect(() => {
    if (!wrongKey) return;
    const id = setTimeout(() => dispatch({ type: 'clearWrong', key: wrongKey }), WRONG_FLASH_MS);
    return () => clearTimeout(id);
  }, [wrongKey]);
  const wrong = useMemo(() => new Set(wrongKey ? [wrongKey.midi] : []), [wrongKey]);

  // Memory mode (docs/PIECES.md, "Memorising"): a wrong key in a hidden bar shows the step's notes
  // for a moment; Peek (the P key, or the button, held) shows the bar; Start anywhere shows its
  // first bar for two seconds. Each prompt is counted by the run.
  /** The step a wrong key fell on in a hidden bar, shown for a moment: its notes and keys. */
  const [prompt, setPrompt] = useState<{ noteIds: string[]; midis: number[] } | null>(null);
  const promptNotes = prompt?.noteIds ?? null;
  const [peeking, setPeeking] = useState(false);
  const [startShown, setStartShown] = useState<number | null>(null);
  // Set as the page renders (React's pattern for state derived from a change), on each wrong key.
  const [prompted, setPrompted] = useState(wrongKey);
  if (wrongKey !== prompted) {
    setPrompted(wrongKey);
    const fell = wrongKey ? run.steps[wrongKey.step] : undefined;
    // A new object each time, so a second wrong key shows them for as long again.
    if (fell && run.memory?.hidden.has(fell.measure))
      setPrompt({ noteIds: fell.noteIds, midis: fell.midis });
  }
  useEffect(() => {
    if (!prompt) return;
    const id = setTimeout(() => setPrompt(null), PROMPT_SHOW_MS);
    return () => clearTimeout(id);
  }, [prompt]);
  useEffect(() => {
    if (startShown === null) return;
    const id = setTimeout(() => setStartShown(null), START_SHOW_MS);
    return () => clearTimeout(id);
  }, [startShown]);
  // A new run or another stage forgets what was shown.
  const [shownFor, setShownFor] = useState(run.id);
  if (shownFor !== run.id) {
    setShownFor(run.id);
    setPrompt(null);
  }

  function peek(held: boolean) {
    if (held && !peeking) dispatch({ type: 'peek' });
    setPeeking(held);
  }
  const peekRef = useRef(peek);
  useLayoutEffect(() => {
    peekRef.current = peek;
  });
  useEffect(() => {
    if (!memoryMode) return;
    const typing = (target: EventTarget | null) =>
      target instanceof HTMLElement &&
      (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));
    const onDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyP' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e.target))
        return;
      e.preventDefault();
      peekRef.current(true);
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyP') peekRef.current(false);
    };
    const onBlur = () => peekRef.current(false);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [memoryMode]);

  function setStage(next: MemoryStage) {
    setStageState(next);
    writePiecePrefs(pieceId, { memoryStage: next });
  }

  function setAccompany(next: boolean) {
    setAccompanyState(next);
    writePref(ACCOMPANY_PREF, next ? null : '0');
  }

  /** A random phrase start of the bars practised, to play from: as a teacher asks at a lesson. */
  function startAnywhere(onSelect: (measure: number) => void) {
    const bars = range
      ? [...new Set(steps.slice(range.first, range.last + 1).map((s) => s.measure))]
      : playedBars;
    const next = randomPhraseStart(score.measures, bars, firstBar);
    if (next === null) return;
    onSelect(next);
    setStartShown(next);
  }

  function restartRun() {
    dispatch({ type: 'restart', id: newRunId(), steps, range, memory });
  }

  const wait = run.wait;
  const waitStep = wait && !wait.finished ? (steps[wait.current] ?? null) : null;
  // Bars a peek or Start anywhere shows (memory mode).
  const revealedBars = useMemo(() => {
    const bars = new Set<number>();
    if (peeking && waitStep) bars.add(waitStep.measure);
    if (startShown !== null) bars.add(startShown);
    return bars;
  }, [peeking, waitStep, startShown]);
  const done = !rhythmMode && Boolean(wait?.finished || run.ended);
  const summary = useMemo(() => (done ? summarizeRun(run.records) : null), [done, run.records]);
  const prompts = useMemo(
    () => (done && run.memory ? promptsByBar(run.records) : null),
    [done, run.memory, run.records],
  );

  return {
    run,
    dispatch,
    wait,
    waitStep,
    done,
    summary,
    prompts,
    wrong,
    stage,
    setStage,
    prompt,
    promptNotes,
    peeking,
    revealedBars,
    peek,
    startAnywhere,
    accompany,
    setAccompany,
    accompanist,
    forPlayer,
    restartRun,
  };
}

export type WaitSessionState = ReturnType<typeof useWaitSession>;
