import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { sessionMastery, toPractise, type ImprovAction } from '../../core/advice.ts';
import { isChordSymbolAnswer } from '../../core/answers.ts';
import {
  HARMONY_LEVEL_IDS,
  isHarmonyLevelId,
  nextHarmonyLevel,
  type HarmonyLevelId,
} from '../../core/chordSymbols.ts';
import { anyMastered } from '../../core/curriculum.ts';
import {
  HARMONY_MASTERY_MEDIAN_MS,
  HARMONY_TARGET_MS,
  harmonyLevelProgress,
  harmonyStats,
  suggestedHarmonyLevel,
  summarizeHarmony,
  type HarmonyLevelProgress,
} from '../../core/harmonySession.ts';
import { openingLevel } from '../../core/levelChoice.ts';
import { practiceLevelItems } from '../../core/practiceLevels.ts';
import { DEFAULT_SESSION_LENGTH, type SessionLength } from '../../core/session.ts';
import { noteWeight } from '../../core/weakness.ts';
import { useT } from '../../i18n/index.ts';
import { isBuiltin } from '../../output/output.ts';
import { browserClock } from '../../output/scheduler.ts';
import {
  practiceOf,
  sessionAdvice,
  takeAdvice,
  useFamilyAfter,
  type Practise,
} from '../cardAdvice.ts';
import { useInput } from '../input/context.ts';
import { InputNotice } from '../input/InputNotice.tsx';
import { LessonLine } from '../learn/LessonLine.tsx';
import { useMetronome } from '../metronome/context.ts';
import { useOutputSound, useOutputState } from '../output/context.ts';
import { ACCOMPANIMENT_LEVELS, readAccompanimentLevel } from '../output/prefs.ts';
import { readLatency } from '../pieces/rhythmPrefs.ts';
import { useActiveTouchCalibration } from '../touchCalibration.ts';
import { sharedClickTrack } from '../pieces/useRhythmPlayer.ts';
import { usePractice, usePracticeStore, useStorageStatus } from '../practice/context.ts';
import { KEEP_AWAKE_IDLE_MS, useKeepAwake } from '../useKeepAwake.ts';
import { ChordsSession } from './ChordsSession.tsx';
import { ChordsSetup } from './ChordsSetup.tsx';
import { ChordsSummary } from './ChordsSummary.tsx';
import { createHarmonyController } from './controller.ts';
import { createImprovController } from './improvController.ts';
import { ImprovFeedback } from './ImprovFeedback.tsx';
import { prefsSpec, readImprovPrefs, writeImprovPrefs, type ImprovPrefs } from './improvPrefs.ts';
import { ImprovSession } from './ImprovSession.tsx';
import { ImprovSetup } from './ImprovSetup.tsx';
import { HARMONY_PRACTICES, type HarmonyPractice } from './practices.ts';
import { readHarmonyPrefs, writeHarmonyPrefs, type HarmonyPrefs } from './prefs.ts';
import { ProgressionsSetup } from './ProgressionsSetup.tsx';
import { Segmented } from '../Segmented.tsx';
import { useRouteSearch } from '../hashRoute.ts';
import { parseLevelStart } from '../startParams.ts';

/** The Harmony page; opened with a level (a task of an assignment), it starts over on it. */
export function HarmonyPage() {
  const search = useRouteSearch();
  return <Harmony key={search} search={search} />;
}

/** The chord-symbol level a start names; null when it names none. */
function startLevel(search: string): HarmonyLevelId | null {
  const start = parseLevelStart(search);
  return start?.family === 'chordSymbol' && isHarmonyLevelId(start.level) ? start.level : null;
}

function Harmony({ search }: { search: string }) {
  const t = useT();
  const practice = usePracticeStore();
  const { answers } = usePractice();
  const { loaded } = useStorageStatus();
  const { hub, output, lastMidiSustain } = useInput();
  const metronome = useMetronome();
  const [controller] = useState(() => createHarmonyController({ practice }));
  const session = useSyncExternalStore(controller.subscribe, controller.getState);
  const [improv] = useState(() =>
    createImprovController({
      practice,
      scheduler: output.scheduler,
      clock: browserClock,
      onInterrupt: output.onInterrupt,
      clicks: sharedClickTrack,
      hold: () => metronome.block('improv'),
    }),
  );
  const improvView = useSyncExternalStore(improv.subscribe, improv.getState);
  const [improvPrefs, setImprovPrefs] = useState(readImprovPrefs);
  const sound = useOutputSound();
  const { selected } = useOutputState();
  /** The pedals' positions, for a take that starts with one down (64 is null until seen). */
  const pedals = useRef<{ 64: number | null; 66: number; 67: number }>({ 64: null, 66: 0, 67: 0 });
  useKeepAwake(session?.phase === 'running' || improvView.phase === 'running', KEEP_AWAKE_IDLE_MS);

  const progress = useMemo(() => {
    const own = answers.filter(isChordSymbolAnswer);
    return new Map<HarmonyLevelId, HarmonyLevelProgress>(
      HARMONY_LEVEL_IDS.map((id) => [id, harmonyLevelProgress(own, id)] as const),
    );
  }, [answers]);
  const suggested = suggestedHarmonyLevel(progress, HARMONY_LEVEL_IDS);
  // Opened on a level: that one, on Chords, in place of the suggestion and the practice shown last.
  const [opened] = useState(() => startLevel(search));
  const [openedItems] = useState(() => parseLevelStart(search)?.items ?? null);
  const [picked, setPicked] = useState<HarmonyLevelId | null>(opened);
  const [length, setLength] = useState<SessionLength>(DEFAULT_SESSION_LENGTH);
  const [hint, setHint] = useState(false);
  const [prefs, setPrefs] = useState(() => {
    const stored = readHarmonyPrefs();
    if (opened) return { ...stored, practice: 'chords' as const };
    const requested = new URLSearchParams(search).get('practice');
    const found = HARMONY_PRACTICES.find((p) => p === requested);
    return found ? { ...stored, practice: found } : stored;
  });
  // Else on the level picked last until that one is mastered, else on the suggestion; a level
  // picked or started here stays while the page does.
  const level =
    picked ??
    openingLevel(prefs.level, suggested, HARMONY_LEVEL_IDS, (id) => progress.get(id)!.mastered);
  const choose = useId();

  function changePrefs(patch: Partial<HarmonyPrefs>) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    writeHarmonyPrefs(next);
  }

  function changeImprovPrefs(patch: Partial<ImprovPrefs>) {
    const next = { ...improvPrefs, ...patch };
    setImprovPrefs(next);
    writeImprovPrefs(next);
  }

  const touchCalibration = useActiveTouchCalibration();
  useEffect(() => {
    pedals.current = { ...pedals.current, 64: null };
  }, [touchCalibration?.device]);

  /** The level the backing plays at (Settings) and the channel it goes on (a MIDI port's). */
  const improvSound = {
    level: ACCOMPANIMENT_LEVELS[readAccompanimentLevel()],
    channel: selected && !isBuiltin(selected) ? improvPrefs.channel : 0,
    pedal: touchCalibration?.pedal ?? null,
  };

  function startImprov(override?: Partial<typeof improvPrefs>) {
    const nextPrefs = override ? { ...improvPrefs, ...override } : improvPrefs;
    const sustain =
      pedals.current[64] ??
      lastMidiSustain(touchCalibration?.device) ??
      touchCalibration?.pedal?.rest ??
      0;
    improv.start({
      spec: prefsSpec(nextPrefs),
      click: nextPrefs.click,
      ...improvSound,
      latency: readLatency()?.offset ?? 0,
      pedals: { 64: sustain, 66: pedals.current[66], 67: pedals.current[67] },
    });
  }

  function takeImprovAdvice(action: ImprovAction) {
    const patch = action.kind === 'slower' ? { bpm: action.bpm } : { call: true };
    changeImprovPrefs(patch);
    startImprov(patch);
  }

  useEffect(() => () => controller.dispose(), [controller]);
  useEffect(() => () => improv.dispose(), [improv]);
  useEffect(
    () =>
      hub.onEvent((event) => {
        if (event.type === 'on') {
          controller.press(event.midi, event.time);
          improv.press(event.midi, event.velocity, event.time);
        } else if (event.type === 'off') {
          controller.release(event.midi, event.time);
          improv.release(event.midi, event.time);
        } else if (event.type === 'pedal') {
          pedals.current = { ...pedals.current, [event.controller]: event.value };
          improv.pedal(event.controller, event.value, event.time);
        }
      }),
    [hub, controller, improv],
  );

  const summary = useMemo(
    () => (session?.phase === 'done' ? summarizeHarmony(session) : null),
    [session],
  );

  function start(next: HarmonyLevelId) {
    setPicked(next);
    controller.start({ level: next, length, hint });
  }

  function onHint(next: boolean) {
    setHint(next);
    controller.setHint(next);
  }

  // "Practise these" (docs/ADVICE.md): what a list of symbols becomes as a short session.
  function practiceItemsOf(id: HarmonyLevelId, listed: readonly string[]): Practise | null {
    const of = harmonyStats(answers.filter(isChordSymbolAnswer));
    return practiceOf(listed, practiceLevelItems('chordSymbol', id) ?? [], (item) =>
      noteWeight(of[item], HARMONY_TARGET_MS),
    );
  }

  /** A session of some of the level's symbols: of the level like any other, and shorter. */
  function startItems(id: HarmonyLevelId, practise: Practise) {
    controller.start({ level: id, length: practise.length, hint, items: practise.items });
  }

  // Opened with items (Progress's "Practise these"): once the stored answers are in, a session of
  // those the level has starts; with none of them the level's, the level as usual.
  useEffect(() => {
    if (!loaded || !opened || !openedItems) return;
    const practise = practiceItemsOf(opened, openedItems);
    if (practise) startItems(opened, practise);
    // Once, when the records are in: what the page was opened with never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // What to work on next after a session (docs/ADVICE.md, "Cards").
  const after = useFamilyAfter();
  const advice = summary
    ? sessionAdvice({
        family: 'chordSymbol',
        level: summary.level,
        ...sessionMastery(
          answers.filter(isChordSymbolAnswer),
          (a) => a.sessionId === summary.id,
          (of) => harmonyLevelProgress(of, summary.level).mastered,
        ),
        isMastered: (id) => progress.get(id as HarmonyLevelId)?.mastered === true,
        answers: summary.cards,
        correct: summary.correct,
        complete: summary.cards >= summary.length,
        practise: practiceItemsOf(
          summary.level,
          toPractise(
            summary.missed.map((m) => m.item),
            summary.slowest,
            HARMONY_MASTERY_MEDIAN_MS,
          ),
        )?.items,
        familyAfter: after,
      })
    : null;

  if (improvView.phase === 'running') {
    return (
      <section className="read harmony">
        <h1 className="visually-hidden">{t('harmony.title')}</h1>
        <ImprovSession view={improvView} controller={improv} />
      </section>
    );
  }

  if (session?.phase === 'running') {
    return (
      <section className="read harmony">
        <h1 className="visually-hidden">{t('harmony.title')}</h1>
        <ChordsSession session={session} controller={controller} onHint={onHint} />
      </section>
    );
  }

  return (
    <section className="read harmony">
      <h1>{t('harmony.title')}</h1>
      {!loaded ? (
        // Until stored progress is in, every level would look "not practised yet".
        <p className="muted" role="status">
          {t('storage.loading')}
        </p>
      ) : improvView.phase === 'done' ? (
        <ImprovFeedback
          view={improvView}
          controller={improv}
          sound={improvSound}
          onAgain={() => startImprov()}
          onChange={improv.close}
          onAdvice={takeImprovAdvice}
        />
      ) : summary ? (
        <ChordsSummary
          summary={summary}
          progress={progress.get(summary.level)!}
          onAgain={() => start(summary.level)}
          onNextLevel={() => {
            const next = nextHarmonyLevel(summary.level) ?? summary.level;
            changePrefs({ level: next });
            start(next);
          }}
          onChooseLevel={controller.close}
          advice={advice}
          onAdvice={(action) =>
            takeAdvice(
              action,
              (id) => {
                changePrefs({ level: id as HarmonyLevelId });
                start(id as HarmonyLevelId);
              },
              (items) => startItems(summary.level, items),
            )
          }
        />
      ) : (
        <>
          <Segmented
            legend={t('harmony.practices')}
            name={`${choose}-practice`}
            className="harmony-practices"
            options={HARMONY_PRACTICES.map((p) => ({
              value: p,
              label: t(`harmony.practice.${p}`),
            }))}
            value={prefs.practice}
            onChange={(practice) => changePrefs({ practice })}
          />
          {prefs.practice === 'chords' ? (
            <PracticeSection practice="chords">
              <LessonLine practice="chordSymbol" known={anyMastered(progress.values())} />
              <ChordsSetup
                level={level}
                length={length}
                hint={hint}
                progress={progress}
                suggested={suggested}
                onLevel={(id) => {
                  // A level picked is kept for the next visit.
                  setPicked(id);
                  changePrefs({ level: id });
                }}
                onLength={setLength}
                onHint={setHint}
                onStart={(next) => start(next ?? level)}
              />
            </PracticeSection>
          ) : prefs.practice === 'progressions' ? (
            <PracticeSection practice="progressions">
              <ProgressionsSetup prefs={prefs} onPrefs={changePrefs} />
            </PracticeSection>
          ) : (
            <PracticeSection practice="improvise">
              <ImprovSetup
                prefs={improvPrefs}
                onPrefs={changeImprovPrefs}
                onStart={startImprov}
                sound={sound}
                port={selected !== null && !isBuiltin(selected)}
                view={improvView}
                controller={improv}
                playback={improvSound}
              />
            </PracticeSection>
          )}
        </>
      )}
    </section>
  );
}

/** A practice of the page under its heading, with what it asks of you. */
function PracticeSection({
  practice,
  children,
}: {
  practice: HarmonyPractice;
  children: ReactNode;
}) {
  const t = useT();
  const id = useId();
  return (
    <section className="harmony-practice" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="harmony-practice-title">
        {t(`harmony.practice.${practice}`)}
      </h2>
      <p className="muted read-intro">{t(`harmony.intro.${practice}`)}</p>
      <InputNotice />
      {children}
    </section>
  );
}
