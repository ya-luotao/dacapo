import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type RefObject,
} from 'react';
import { isPianoKey } from '../../core/note.ts';
import { createNoteNames, symbolName, tonicName } from '../../core/noteNames.ts';
import { createInputHub, type HubEvent, type InputHub } from '../../input/hub.ts';
import type { PedalEvent } from '../../input/types.ts';
import { createPointerInput, POINTER_VELOCITY } from '../../input/pointer.ts';
import type { Locale } from '../../i18n/locale.ts';
import { formatMessage } from '../../i18n/locale.ts';
import { useHubState, useInput } from '../input/context.ts';
import { usePracticeStore } from '../practice/context.ts';
import { writeReturning } from '../today/prefs.ts';
import { LESSON_WORDS_DE } from './lessonWords.de.ts';
import { LESSON_WORDS_JA } from './lessonWords.ja.ts';
import { LESSON_WORDS_KO } from './lessonWords.ko.ts';
import { LESSON_WORDS_ZH_TW } from './lessonWords.zh-TW.ts';

// What every lesson's figures share: the lesson's language and the words they use, a way to hear
// a key played, and one exercise listening at a time (kit.tsx has the parts of the page).

const WRITTEN_HERE = {
  en: {
    plate: 'Plate',
    start: 'Start',
    again: 'Again',
    progress: '{n} of {total}',
    found: '{n} of {total} found',
    allFound: 'You found them all! Can you see the pattern now?',
    right: 'Yes, that’s {name}!',
    show: 'Show me',
    marked: 'Try {name}. I’ve marked the key for you.',
    repeat: 'You’ve found that one. Look for the same pattern in another octave.',
    higher: 'That’s {played}. Move right to {answer}.',
    lower: 'That’s {played}. Move left to {answer}.',
    onwards: 'Continue',
    done: 'You made it! {right} of {total} on the first try.',
    howToPlay: 'Click the keys or type the letters shown. Z and X shift the octave.',
    listening: 'I’m listening. Take your time.',
    ready: 'Ready when you are!',
    lastPlayed: 'You played',
    playAny: 'Play any key',
    middleC: 'middle C',
    listen: 'Listen',
    line: 'Line {n}',
    space: 'Space {n}',
    next: 'Next: {name}',
    sequenceDone: 'Played through: {total} notes, with {slips} wrong keys on the way.',
    choose: 'Pick an answer. We’ll check it together.',
    choiceRight: 'You’ve got it!',
    choiceWrong: 'Not quite: it is {answer}.',
    nextQuestion: 'Next',
    stop: 'Stop',
    tapAlong: 'Tap the pad or play a key on each beat.',
    early: 'early',
    late: 'late',
    onTime: 'Right on the beat!',
    offBy: '{ms} ms {side}',
    rhythmDone: '{good} of {total} in time. {tendency}',
    tendsEarly: 'You tend to be a little early.',
    tendsLate: 'You tend to be a little late.',
    tendsEven: 'Nicely even.',
    countIn: 'Count-in…',
    another: 'Another',
    halfStep: 'Half step',
    wholeStep: 'Whole step',
    countTrip: 'trip',
    countLet: 'let',
    countLast: 'a',
    skip: 'Skip',
    fixedTouch:
      'The computer keyboard, a click or a tap always plays at the same loudness, 96 of 127. A MIDI keyboard that senses touch shows how hard you play.',
    velocity: '{v} of 127',
    joined: 'joined',
    gap: 'gap {ms} ms',
    overlap: 'overlap {ms} ms',
    joins: '{joined} joined, {gaps} with a gap, {overlaps} overlapping.',
    lastJoin: 'The last: ',
    noteProgress: '{n} of {total}',
    keysLane: 'Keys',
    pedalLane: 'Pedal',
    soundLane: 'Sound',
    gapMark: 'gap',
    blurMark: 'blur',
    chordProgress: 'Chord {n} of {total}',
    fingersOnly: 'The sustain pedal is down: the sound carries on, but this shows your fingers.',
    playSome: 'Play a few notes.',
    chordListening: 'Listening: play the chord, its notes together or one at a time.',
    chordSoFar: 'So far: {notes}.',
    chordWrong: '{name} is not in this chord. Start again: it is {answer}, marked on the keyboard.',
    chordRight: 'Right: {answer}.',
    chordBass: 'The right notes, but not the right one lowest. Start again: {answer}.',
  },
  'zh-CN': {
    plate: '图',
    start: '开始',
    again: '再来一次',
    progress: '第 {n} 题，共 {total} 题',
    found: '已找到 {n} / {total}',
    allFound: '都找到了！看出琴键排列的规律了吗？',
    right: '没错，就是 {name}！',
    show: '给我提示',
    marked: '试试 {name}，我把琴键标出来啦。',
    repeat: '这个已经找到啦，换个八度再找找看。',
    higher: '你弹的是 {played}，往右找找 {answer}。',
    lower: '你弹的是 {played}，往左找找 {answer}。',
    onwards: '继续',
    done: '完成啦！{total} 题里有 {right} 题一次就答对了。',
    howToPlay: '点击琴键，或按琴键上标的字母。用 Z 和 X 切换八度。',
    listening: '我在听，慢慢弹。',
    ready: '准备好了就开始吧！',
    lastPlayed: '你弹的是',
    playAny: '随便弹一个键',
    middleC: '中央 C',
    listen: '听一听',
    line: '第 {n} 线',
    space: '第 {n} 间',
    next: '下一个：{name}',
    sequenceDone: '弹完了：一共 {total} 个音，途中按错 {slips} 次。',
    choose: '选一个答案，我们一起看看。',
    choiceRight: '答对啦！',
    choiceWrong: '这次是 {answer}，再对照一下吧。',
    nextQuestion: '下一题',
    stop: '停止',
    tapAlong: '跟着拍子，每拍轻点一下打击垫或弹一个音。',
    early: '早了',
    late: '晚了',
    onTime: '正好踩在拍子上！',
    offBy: '{side} {ms} 毫秒',
    rhythmDone: '{total} 个音里有 {good} 个在拍子上。{tendency}',
    tendsEarly: '你整体稍微偏早。',
    tendsLate: '你整体稍微偏晚。',
    tendsEven: '很均匀。',
    countIn: '预备拍……',
    another: '换一个',
    halfStep: '半音',
    wholeStep: '全音',
    countTrip: '连',
    countLet: '音',
    countLast: 'a',
    skip: '跳过',
    fixedTouch:
      '电脑键盘、点击或轻触永远用同一个力度弹，是 127 里的 96。能感应触键的 MIDI 键盘，才能显示你弹得多重。',
    velocity: '{v} / 127',
    joined: '连上了',
    gap: '断开 {ms} 毫秒',
    overlap: '重叠 {ms} 毫秒',
    joins: '{joined} 处连上，{gaps} 处断开，{overlaps} 处重叠。',
    lastJoin: '最后一处：',
    noteProgress: '第 {n} 个音，共 {total} 个',
    keysLane: '琴键',
    pedalLane: '踏板',
    soundLane: '声音',
    gapMark: '断开',
    blurMark: '混浊',
    chordProgress: '第 {n} 个和弦，共 {total} 个',
    fingersOnly: '延音踏板踩着：声音还在延续，这里显示的是你的手指。',
    playSome: '弹几个音试试。',
    chordListening: '正在听：弹出这个和弦，几个音一起弹或一个一个弹都行。',
    chordSoFar: '已经弹了：{notes}。',
    chordWrong: '{name} 不在这个和弦里。重新来：它是 {answer}，已在键盘上标出。',
    chordRight: '对了：{answer}。',
    chordBass: '音都对，但最低的音不对。重新来：{answer}。',
  },
} as const satisfies Record<'en' | 'zh-CN', Record<string, string>>;

export type LessonCopyKey = keyof (typeof WRITTEN_HERE)['en'];

/**
 * The figures' words in every language the app supports, the same keys in each.
 * Taiwan's, Japanese, Korean and German are in files of their own (`lessonWords.<locale>.ts`), which take
 * the keys from here.
 */
export const LESSON_WORDS: Readonly<Record<Locale, Readonly<Record<LessonCopyKey, string>>>> = {
  ...WRITTEN_HERE,
  'zh-TW': LESSON_WORDS_ZH_TW,
  ja: LESSON_WORDS_JA,
  ko: LESSON_WORDS_KO,
  de: LESSON_WORDS_DE,
};

export interface LessonContextValue {
  slug: string;
  language: Locale;
  /** The active exercise, or null: only it hears the keys. */
  active: string | null;
  setActive: (id: string | null) => void;
  /**
   * The lesson is drawn once, for a page without scripts (docs/SITE.md): its figures as they
   * first appear, without the buttons and choices that nothing would answer, and a direct link
   * into the app in place of each exercise.
   */
  staticPage?: boolean;
  /** Returns the app link for the next exercise on a static lesson page. */
  staticExerciseHref?: () => string;
}

export const LessonContext = createContext<LessonContextValue>({
  slug: '',
  language: 'en',
  active: null,
  setActive: () => undefined,
});

/** The notes a lesson's figures play, for their keyboards and drawings. */
export const LessonDemos = createContext(createInputHub());

export function useLessonLanguage(): Locale {
  return useContext(LessonContext).language;
}

/** Whether the lesson is drawn for a page without scripts: a figure then leaves its controls out. */
export function useStaticPage(): boolean {
  return useContext(LessonContext).staticPage === true;
}

/** Returns the app link factory for exercises on a static lesson page, if present. */
export function useStaticExerciseHref(): (() => string) | undefined {
  return useContext(LessonContext).staticExerciseHref;
}

/** The words the figures use, in the lesson's language. */
export function useCopy(): (key: LessonCopyKey, vars?: Record<string, string | number>) => string {
  const { language } = useContext(LessonContext);
  return useCallback((key, vars) => formatMessage(LESSON_WORDS[language][key], vars), [language]);
}

/**
 * Marks the lesson finished: for its last exercise. The tick is a record of the practice store
 * (the first time counts: finishing it again changes nothing), and whoever has one is a returning
 * player for the home page from then on.
 */
export function useCompleteLesson(): () => void {
  const { slug } = useContext(LessonContext);
  const store = usePracticeStore();
  return useCallback(() => {
    store.markLesson(slug);
    writeReturning(true);
  }, [store, slug]);
}

/** A key's name as a lesson in `language` prints it: C4, F♯3; in German Fis3. */
export function keyName(midi: number, language: string): string {
  return createNoteNames('letters', language).midiName(midi);
}

/** The names the figures print, always letters, in the lesson's language: German has H, B and Fis. */
export function useLessonNames() {
  const { language } = useContext(LessonContext);
  return useMemo(() => {
    const { midiName, formatPitch, letterName } = createNoteNames('letters', language);
    return {
      /** A key of the keyboard: `F♯3`. */
      keyName: (midi: number) => midiName(midi),
      /** A written pitch: `F♯4`. */
      pitchName: formatPitch,
      /** The same without its octave: `F♯`. */
      letterName,
      /** A key's tonic: `B♭`; German writes a minor key's small. */
      tonicName: (tonic: string, mode: 'major' | 'minor' = 'major') =>
        tonicName(tonic, mode, language),
      /** A chord symbol: `Bm7`, in German `Hm7`. */
      symbolName: (text: string) => symbolName(text, language),
    };
  }, [language]);
}

export function keyHint(
  copy: ReturnType<typeof useCopy>,
  keyName: (midi: number) => string,
  played: number,
  target: number,
): string {
  return copy(played < target ? 'higher' : 'lower', {
    played: keyName(played),
    answer: keyName(target),
  });
}

/** A requested hint shows the same key as a correction, without recording a miss. */
export function useKeyGuide(target: number | undefined, missed: boolean) {
  const copy = useCopy();
  const { keyName } = useLessonNames();
  const [shown, setShown] = useState(false);
  const marked = useMemo(
    () => new Set((missed || shown) && target !== undefined ? [target] : []),
    [target, missed, shown],
  );
  return {
    marked,
    hint: shown && target !== undefined ? copy('marked', { name: keyName(target) }) : null,
    showHint: missed || shown ? undefined : () => setShown(true),
    clear: () => setShown(false),
  };
}

export function exerciseMood(active: boolean, done: boolean, at: number, retry: boolean) {
  if (done) return 'done';
  if (!active) return 'waiting';
  if (retry) return 'wrong';
  return at ? 'correct' : 'listening';
}

/** The lesson is lazy-loaded. Follow its actual exercises in reading order, including
 * optional ones, without starting a timed exercise or sounding a key on the player's behalf. */
export function visitExercise(from: HTMLElement) {
  const lesson = from.closest('.lesson')!;
  const frames = Array.from(lesson.querySelectorAll<HTMLElement>('.exercise'));
  const current = from.closest<HTMLElement>('.exercise');
  const next = current
    ? frames[frames.indexOf(current) + 1]
    : (frames.find((f) => f.dataset.mood !== 'done') ?? frames[0]);
  const target = next ?? lesson.querySelector<HTMLElement>('.lesson-end')!;
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    block: 'center',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
}

/** Show both the player's keys and the keys a figure is demonstrating. */
export function useLessonKeys() {
  const demos = useContext(LessonDemos);
  const { held, sustained } = useHubState();
  const preview = useSyncExternalStore(demos.subscribe, demos.getState, demos.getState).held;
  const visible = useMemo(
    () => (preview.size ? new Map([...held, ...preview]) : held),
    [held, preview],
  );
  return { held: visible, sustained };
}

/**
 * Calls `listener` with every key the player presses, from any keyboard, when (performance.now())
 * and how hard (1–127; the computer keys and a click always give the same). Keys a figure plays by
 * itself are left out.
 */
export function useNoteOn(
  listener: (midi: number, time: number, velocity: number) => void,
  enabled = true,
): void {
  const { hub } = useInput();
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => {
    if (!enabled) return;
    return hub.onEvent((event) => {
      if (event.type === 'on') latest.current(event.midi, event.time, event.velocity);
    });
  }, [hub, enabled]);
}

function useLessonEvents(
  listener: (event: HubEvent, demo: boolean, other: InputHub) => void,
): void {
  const { hub } = useInput();
  const demos = useContext(LessonDemos);
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => {
    const offPlayer = hub.onEvent((event) => latest.current(event, false, demos));
    const offDemo = demos.onEvent((event) => latest.current(event, true, hub));
    return () => {
      offPlayer();
      offDemo();
    };
  }, [hub, demos]);
}

/** A drawing sees one key press until both the figure and the player let go. */
export function useFigureEvents(listener: (event: HubEvent) => void): void {
  useLessonEvents((event, _demo, other) => {
    if ('midi' in event && other.getState().held.has(event.midi)) return;
    listener(event);
  });
}

/** Only the keys and sustain transitions that a lesson timeline records. */
export function useKeyEvents(
  listener: (event: Exclude<HubEvent, PedalEvent>, demo: boolean) => void,
): void {
  useLessonEvents((event, demo) => {
    if (event.type !== 'pedal') listener(event, demo);
  });
}

/**
 * An exercise that listens only while it is the active one, so a key pressed for one exercise
 * never answers another on the same page. Starting one stops the others.
 */
export function useExercise(): {
  id: string;
  active: boolean;
  start: () => void;
  stop: () => void;
} {
  const id = useId();
  const { active, setActive } = useContext(LessonContext);
  const start = useCallback(() => setActive(id), [id, setActive]);
  const stop = useCallback(() => setActive(null), [setActive]);
  return { id, active: active === id, start, stop };
}

/**
 * Plays and lights a figure's notes. Stopping releases its keys and cancels the rest of its run.
 */
export function useDemoKeys(cancelRun?: () => void) {
  const { output } = useInput();
  const demos = useContext(LessonDemos);
  const id = useId();
  const [pointer] = useState(createPointerInput);
  const sounding = useRef(new Map<number, () => void>());
  const stop = useCallback(() => {
    for (const release of sounding.current.values()) release();
    cancelRun?.();
  }, [cancelRun]);
  useEffect(() => {
    const remove = demos.add({ id, start: pointer.start });
    const off = output.onInterrupt(stop);
    return () => {
      off();
      stop();
      remove();
    };
  }, [demos, id, pointer, output, stop]);
  const playKey = useCallback(
    (midi: number, ms = 450, velocity = POINTER_VELOCITY) => {
      if (!isPianoKey(midi)) return;
      const keys = sounding.current;
      keys.get(midi)?.();
      const now = performance.now();
      const note = output.getState().selected
        ? output.scheduler.play({ midi, velocity, on: now, off: now + ms })
        : null;
      pointer.press(midi, midi, now, velocity);
      const release = () => {
        clearTimeout(timer);
        if (note !== null) output.scheduler.cut(note);
        pointer.release(midi, performance.now());
        keys.delete(midi);
      };
      const timer = setTimeout(release, ms);
      keys.set(midi, release);
    },
    [pointer, output],
  );
  return { playKey, stop };
}

/** A figure that plays a single key, such as a landmark pitch. */
export function usePlayKey() {
  return useDemoKeys().playKey;
}

/**
 * Starts an exercise when one of its keys is clicked, so that very click is its first answer.
 * Only a key: a button in the exercise (Listen) does not start it.
 */
export function useStartOnPress(
  exercise: ReturnType<typeof useExercise>,
  done: boolean,
): { onPointerDownCapture: (e: PointerEvent) => void; listening: () => boolean } {
  const pending = useRef(false);
  const onPointerDownCapture = (e: PointerEvent) => {
    if (exercise.active || done) return;
    if (!(e.target as Element).closest?.('[data-midi]')) return;
    pending.current = true;
    exercise.start();
  };
  useEffect(() => {
    if (exercise.active) pending.current = false;
  }, [exercise.active]);
  const listening = () => exercise.active || pending.current;
  return { onPointerDownCapture, listening };
}

/** Keys flashed for a moment, as a wrong key is. */
export function useFlash(): [ReadonlySet<number>, (midi: number) => void] {
  const [keys, setKeys] = useState<ReadonlySet<number>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = (midi: number) => {
    setKeys(new Set([midi]));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setKeys(new Set()), 700);
  };
  return [keys, flash];
}

/**
 * Plays keys one after another (a chord when a step holds several), lighting them as it goes, and
 * says which step is sounding. Playing again, or leaving, stops the last run.
 */
export function usePlaySequence(): {
  play: (steps: readonly (number | readonly number[])[], gapMs?: number) => void;
  stop: () => void;
  at: number | null;
} {
  const [at, setAt] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    setAt(null);
  }, []);
  const { playKey, stop } = useDemoKeys(cancel);
  const play = useCallback(
    (steps: readonly (number | readonly number[])[], gapMs = 480) => {
      stop();
      const next = (i: number) => {
        if (i >= steps.length) {
          setAt(null);
          return;
        }
        setAt(i);
        const step = steps[i]!;
        for (const midi of typeof step === 'number' ? [step] : step) playKey(midi, gapMs - 60);
        timer.current = setTimeout(() => next(i + 1), gapMs);
      };
      next(0);
    },
    [playKey, stop],
  );
  return { play, stop, at };
}

/**
 * The width of an element in CSS pixels, as it changes: for a timeline drawn one SVG unit to a
 * pixel, whose words and bars keep their size on a phone.
 */
export function useElementWidth<T extends Element>(
  fallback: number,
): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** A note a figure plays by itself: when (ms from the start), how long, and how hard (1–127). */
export interface TimedNote {
  midi: number;
  at: number;
  ms: number;
  velocity?: number;
}

/**
 * Plays notes at their own times, lengths and loudness: a phrase getting louder, a chord held into
 * the next, a trill. Says which notes are sounding (by index) and when the run started, for a
 * figure that draws it as it goes. Playing again, or leaving, stops the last run.
 */
export function usePlayNotes(): {
  play: (notes: readonly TimedNote[]) => void;
  stop: () => void;
  lit: ReadonlySet<number>;
  /** When the run started (performance.now()), or null when nothing is playing. */
  started: number | null;
} {
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set());
  const [started, setStarted] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cancel = useCallback(() => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
    setLit(new Set());
    setStarted(null);
  }, []);
  const { playKey, stop } = useDemoKeys(cancel);
  const play = useCallback(
    (notes: readonly TimedNote[]) => {
      stop();
      setStarted(performance.now());
      const later = (ms: number, run: () => void) => timers.current.push(setTimeout(run, ms));
      notes.forEach((note, i) => {
        later(note.at, () => {
          playKey(note.midi, note.ms, note.velocity);
          setLit((now) => new Set(now).add(i));
        });
        later(note.at + note.ms, () =>
          setLit((now) => {
            const next = new Set(now);
            next.delete(i);
            return next;
          }),
        );
      });
      const end = Math.max(0, ...notes.map((n) => n.at + n.ms));
      later(end + 20, () => {
        timers.current = [];
        setLit(new Set());
        setStarted(null);
      });
    },
    [playKey, stop],
  );
  return { play, stop, lit, started };
}
