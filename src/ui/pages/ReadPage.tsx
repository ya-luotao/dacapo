import { useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';
import { sessionMastery, toPractise } from '../../core/advice.ts';
import { isRhythmAnswer, isTheoryAnswer } from '../../core/answers.ts';
import { anyMastered } from '../../core/curriculum.ts';
import { openingLevel } from '../../core/levelChoice.ts';
import { getLevel, LEVEL_IDS, nextLevel, type LevelId } from '../../core/levels.ts';
import { levelProgress, MASTERY_MEDIAN_MS, suggestedLevel } from '../../core/mastery.ts';
import { practiceLevelItems } from '../../core/practiceLevels.ts';
import {
  nextRhythmLevel,
  RHYTHM_LEVEL_IDS,
  RHYTHM_MIN_BPM,
  type RhythmLevelId,
} from '../../core/rhythmCells.ts';
import { RHYTHM_TARGET_MS } from '../../core/rhythmExercise.ts';
import {
  RHYTHM_SESSION_LENGTHS,
  rhythmLevelProgress,
  rhythmStats,
  suggestedRhythmLevel,
  summarizeRhythmSession,
  type RhythmLevelProgress,
} from '../../core/rhythmRead.ts';
import { DEFAULT_SESSION_LENGTH, summarize, type SessionLength } from '../../core/session.ts';
import { nextSightLevel, SIGHT_LEVEL_IDS, type SightLevelId } from '../../core/sightLevels.ts';
import {
  firstTimeRun,
  SIGHT_MIN_BPM,
  sightLevelProgress,
  suggestedSightLevel,
  summarizeSightSession,
  type SightLevelProgress,
} from '../../core/sightRead.ts';
import {
  getTheoryLevel,
  nextTheoryLevel,
  THEORY_LEVELS,
  theoryLevelsOf,
  type TheoryFamily,
  type TheoryLevelId,
} from '../../core/theoryItems.ts';
import {
  suggestedTheoryLevel,
  summarizeTheory,
  theoryLevelProgress,
  theoryMasteryMedianMs,
  theoryStats,
  theoryTargetMs,
  type TheoryLevelProgress,
} from '../../core/theorySession.ts';
import { noteWeight } from '../../core/weakness.ts';
import { useT } from '../../i18n/index.ts';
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
import { PracticeMeter } from '../PracticeMeter.tsx';
import { CalibrationSheet } from '../pieces/RhythmParts.tsx';
import {
  markLatencyCalibrationOffered,
  readLatency,
  shouldOfferLatencyCalibration,
  type Latency,
} from '../pieces/rhythmPrefs.ts';
import { usePractice, usePracticeStore, useStorageStatus } from '../practice/context.ts';
import { createReadController } from '../read/controller.ts';
import {
  READ_CHOICE_GROUPS,
  READ_CHOICES,
  readReadPrefs,
  writeReadPrefs,
  type ReadChoice,
  type ReadPrefs,
} from '../read/prefs.ts';
import { ReadSession } from '../read/ReadSession.tsx';
import { ReadSetup } from '../read/ReadSetup.tsx';
import { ReadSummary } from '../read/ReadSummary.tsx';
import { createRhythmController } from '../read/rhythmController.ts';
import {
  readRhythmPrefs,
  tempoOf,
  withTempo,
  writeRhythmPrefs,
  type RhythmPrefs,
} from '../read/rhythmPrefs.ts';
import { RhythmSession } from '../read/RhythmSession.tsx';
import { RhythmSetup } from '../read/RhythmSetup.tsx';
import { MISSED_SHOWN, RhythmSummary } from '../read/RhythmSummary.tsx';
import { createTheoryController } from '../read/theoryController.ts';
import { TheorySession } from '../read/TheorySession.tsx';
import { TheorySetup } from '../read/TheorySetup.tsx';
import { TheorySummary } from '../read/TheorySummary.tsx';
import { createSightController } from '../read/sightController.ts';
import {
  readSightPrefs,
  sightTempoOf,
  withSightTempo,
  writeSightPrefs,
  type SightPrefs,
} from '../read/sightPrefs.ts';
import { SightSession } from '../read/SightSession.tsx';
import { SightSetup } from '../read/SightSetup.tsx';
import { SightSummary } from '../read/SightSummary.tsx';
import { sharedClickTrack } from '../pieces/useRhythmPlayer.ts';
import { loadMusicFont } from '../staff/font.ts';
import { prefetchVerovio } from '../notation/verovio.ts';
import { KEEP_AWAKE_IDLE_MS, useKeepAwake } from '../useKeepAwake.ts';
import { useRouteSearch } from '../hashRoute.ts';
import { readStart } from '../read/start.ts';
import { parseLevelStart } from '../startParams.ts';
import { readingFloor } from '../../core/startingPoint.ts';
import { readStartPref } from '../start/prefs.ts';

/** The Read page; opened with a level (a task of an assignment), it starts over on it. */
export function ReadPage() {
  const search = useRouteSearch();
  return <Read key={search} search={search} />;
}

function Read({ search }: { search: string }) {
  const t = useT();
  const practice = usePracticeStore();
  const { attempts, answers, sessions, stats } = usePractice();
  const { loaded } = useStorageStatus();
  const { hub } = useInput();
  const [controller] = useState(() => createReadController({ practice }));
  const [theory] = useState(() => createTheoryController({ practice }));
  const [rhythm] = useState(() => createRhythmController({ practice }));
  const [sight] = useState(() => createSightController({ practice }));
  const session = useSyncExternalStore(controller.subscribe, controller.getState);
  const theorySession = useSyncExternalStore(theory.subscribe, theory.getState);
  const rhythmSession = useSyncExternalStore(rhythm.subscribe, rhythm.getState);
  const sightSession = useSyncExternalStore(sight.subscribe, sight.getState);
  useKeepAwake(
    session?.phase === 'running' ||
      theorySession?.phase === 'running' ||
      rhythmSession?.phase === 'running' ||
      sightSession?.phase === 'running',
    KEEP_AWAKE_IDLE_MS,
  );

  // What the page was opened on, in place of what it remembers and what it would suggest.
  const [opened] = useState(() => readStart(parseLevelStart(search)));
  // Opened with items of the level (Progress's "Practise these"): a session of those starts.
  const [openedItems] = useState(() => parseLevelStart(search)?.items ?? null);
  const [prefs, setPrefs] = useState(() => {
    const stored = readReadPrefs();
    if (opened) {
      return { ...stored, choice: opened.choice === 'theory' ? opened.family : opened.choice };
    }
    const requested = new URLSearchParams(search).get('family');
    const found = READ_CHOICES.find((c) => c === requested);
    return found ? { ...stored, choice: found } : stored;
  });
  const { choice } = prefs;

  const progress = useMemo(
    () => new Map(LEVEL_IDS.map((id) => [id, levelProgress(attempts, id)] as const)),
    [attempts],
  );
  // Someone who plays already begins where their reading does (docs/START.md).
  const [floor] = useState(() => readingFloor(readStartPref()));
  const suggested = suggestedLevel([...progress.values()], floor);
  // Opens on what the page was opened with, else on the level picked last until that one is
  // mastered (below a player's floor too: a pick is a pick), else on the suggestion; a level
  // picked or started here stays while the page does.
  const [picked, setPicked] = useState<LevelId | null>(
    opened?.choice === 'notes' ? opened.level : null,
  );
  const level =
    picked ??
    openingLevel(prefs.levels.notes, suggested, LEVEL_IDS, (id) => progress.get(id)!.mastered);
  const [length, setLength] = useState<SessionLength>(DEFAULT_SESSION_LENGTH);
  const [hint, setHint] = useState(false);

  const theoryProgress = useMemo(() => {
    const ofTheory = answers.filter(isTheoryAnswer);
    return new Map<TheoryLevelId, TheoryLevelProgress>(
      THEORY_LEVELS.map((l) => [l.id, theoryLevelProgress(ofTheory, l.id)] as const),
    );
  }, [answers]);
  // Each kind of card follows its suggestion until a level of it is picked.
  const [theoryPicked, setTheoryPicked] = useState<Partial<Record<TheoryFamily, TheoryLevelId>>>(
    opened?.choice === 'theory' ? { [opened.family]: opened.level } : {},
  );
  const rhythmProgress = useMemo(() => {
    const ofRhythm = answers.filter(isRhythmAnswer);
    return new Map<RhythmLevelId, RhythmLevelProgress>(
      RHYTHM_LEVEL_IDS.map((id) => [id, rhythmLevelProgress(ofRhythm, id)] as const),
    );
  }, [answers]);
  const [rhythmPicked, setRhythmPicked] = useState<RhythmLevelId | null>(
    opened?.choice === 'rhythm' ? opened.level : null,
  );
  const rhythmLevel =
    rhythmPicked ??
    openingLevel(
      prefs.levels.rhythm,
      suggestedRhythmLevel(rhythmProgress),
      RHYTHM_LEVEL_IDS,
      (id) => rhythmProgress.get(id)!.mastered,
    );
  const [rhythmPrefs, setRhythmPrefs] = useState(readRhythmPrefs);
  const sightProgress = useMemo(() => {
    const ofSight = sessions.filter((s) => s.kind === 'sight');
    return new Map<SightLevelId, SightLevelProgress>(
      SIGHT_LEVEL_IDS.map((id) => [id, sightLevelProgress(ofSight, id)] as const),
    );
  }, [sessions]);
  const [sightPicked, setSightPicked] = useState<SightLevelId | null>(
    opened?.choice === 'sight' ? opened.level : null,
  );
  const sightLevel =
    sightPicked ??
    openingLevel(
      prefs.levels.sight,
      suggestedSightLevel(sightProgress),
      SIGHT_LEVEL_IDS,
      (id) => sightProgress.get(id)!.mastered,
    );
  const [sightPrefs, setSightPrefs] = useState(readSightPrefs);
  // The latency is read afresh when the setup shows (a session may have calibrated meanwhile).
  const [latency, setLatency] = useState<Latency | null>(readLatency);
  const [calibration, setCalibration] = useState<{
    target: 'rhythm' | 'sight';
    mode: 'offer' | 'open';
    level: RhythmLevelId | SightLevelId;
  } | null>(null);

  const family = choice === 'notes' || choice === 'rhythm' || choice === 'sight' ? null : choice;
  const theoryLevel = family
    ? (theoryPicked[family] ??
      openingLevel(
        prefs.levels[family],
        suggestedTheoryLevel(family, theoryProgress),
        theoryLevelsOf(family).map((l) => l.id),
        (id) => theoryProgress.get(id)!.mastered,
      ))
    : null;
  // A level of what is chosen is mastered: its lesson is not named any more (LessonLine).
  const known = anyMastered(
    choice === 'rhythm'
      ? rhythmProgress.values()
      : choice === 'sight'
        ? sightProgress.values()
        : family
          ? theoryLevelsOf(family).map((l) => theoryProgress.get(l.id))
          : progress.values(),
  );
  const masteredCount =
    choice === 'rhythm'
      ? {
          done: RHYTHM_LEVEL_IDS.filter((id) => rhythmProgress.get(id)?.mastered).length,
          total: RHYTHM_LEVEL_IDS.length,
        }
      : choice === 'sight'
        ? {
            done: SIGHT_LEVEL_IDS.filter((id) => sightProgress.get(id)?.mastered).length,
            total: SIGHT_LEVEL_IDS.length,
          }
        : family
          ? (() => {
              const levels = theoryLevelsOf(family);
              return {
                done: levels.filter((l) => theoryProgress.get(l.id)?.mastered).length,
                total: levels.length,
              };
            })()
          : {
              done: LEVEL_IDS.filter((id) => progress.get(id)?.mastered).length,
              total: LEVEL_IDS.length,
            };

  // Fetch the notation font while the user picks a level, so the first card is not delayed.
  useEffect(loadMusicFont, []);
  // The rhythm lines and the fragments are drawn by Verovio: fetched while the setup is open.
  const timed = choice === 'rhythm' || choice === 'sight';
  useEffect(() => (timed ? prefetchVerovio() : undefined), [timed]);
  useEffect(() => () => controller.dispose(), [controller]);
  useEffect(() => () => theory.dispose(), [theory]);
  useEffect(() => () => rhythm.dispose(), [rhythm]);
  useEffect(() => () => sight.dispose(), [sight]);

  useEffect(
    () =>
      hub.onEvent((event) => {
        if (event.type === 'on') {
          controller.press(event.midi, event.time);
          theory.press(event.midi, event.time);
        } else if (event.type === 'off') {
          theory.release(event.midi, event.time);
        }
      }),
    [hub, controller, theory],
  );

  const summary = useMemo(() => (session?.phase === 'done' ? summarize(session) : null), [session]);
  const theorySummary = useMemo(
    () => (theorySession?.phase === 'done' ? summarizeTheory(theorySession) : null),
    [theorySession],
  );
  const rhythmSummary = useMemo(
    () =>
      rhythmSession?.phase === 'done' && rhythmSession.answers.length > 0
        ? summarizeRhythmSession(rhythmSession)
        : null,
    [rhythmSession],
  );
  const sightSummary = useMemo(
    () => (sightSession?.phase === 'done' ? summarizeSightSession(sightSession) : null),
    [sightSession],
  );
  // A session stopped before any run was played leaves nothing to sum up.
  useEffect(() => {
    if (rhythmSession?.phase === 'done' && rhythmSession.answers.length === 0) rhythm.close();
  }, [rhythmSession, rhythm]);
  useEffect(() => {
    if (sightSession?.phase === 'done' && !summarizeSightSession(sightSession)) sight.close();
  }, [sightSession, sight]);

  function changePrefs(patch: Partial<ReadPrefs>) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    writeReadPrefs(next);
  }

  /** A level picked (on the setup, or as the next level): kept for the next visit. */
  function keepLevel(of: ReadChoice, id: string) {
    changePrefs({ levels: { ...prefs.levels, [of]: id } });
  }

  function start(next: LevelId) {
    setPicked(next);
    controller.start(next, length, hint);
  }

  function startTheory(next: TheoryLevelId) {
    const nextFamily = getTheoryLevel(next).family;
    setTheoryPicked((p) => ({ ...p, [nextFamily]: next }));
    theory.start({ level: next, by: prefs.chordBy, length, hint });
  }

  function changeRhythmPrefs(patch: Partial<RhythmPrefs>) {
    setRhythmPrefs((prefs) => {
      const next = { ...prefs, ...patch };
      writeRhythmPrefs(next);
      return next;
    });
  }

  function startRhythm(next: RhythmLevelId, bpmOverride?: number) {
    setCalibration(null);
    setRhythmPicked(next);
    rhythm.start({
      level: next,
      bpm: bpmOverride ?? tempoOf(rhythmPrefs, next),
      length: rhythmPrefs.length,
    });
  }

  function requestRhythm(next: RhythmLevelId) {
    if (shouldOfferLatencyCalibration()) {
      markLatencyCalibrationOffered();
      setCalibration({ target: 'rhythm', mode: 'offer', level: next });
      return;
    }
    startRhythm(next);
  }

  function changeSightPrefs(patch: Partial<SightPrefs>) {
    setSightPrefs((prefs) => {
      const next = { ...prefs, ...patch };
      writeSightPrefs(next);
      return next;
    });
  }

  function startSight(next: SightLevelId) {
    setCalibration(null);
    // From the click: the click track can sound when a run starts after the look by itself.
    sharedClickTrack();
    setSightPicked(next);
    sight.start({ level: next, length: sightPrefs.length });
  }

  function requestSight(next: SightLevelId) {
    if (sightPrefs.play === 'time' && shouldOfferLatencyCalibration()) {
      markLatencyCalibrationOffered();
      setCalibration({ target: 'sight', mode: 'offer', level: next });
      return;
    }
    startSight(next);
  }

  function onHint(next: boolean) {
    setHint(next);
    controller.setHint(next);
  }

  // "Practise these" (docs/ADVICE.md): what a list of items becomes as a short session of the
  // level, by what each kind of card draws from and weighs by.
  const practiceNotes = (id: LevelId, listed: readonly string[]) =>
    practiceOf(listed, practiceLevelItems('notes', id) ?? [], (key) => noteWeight(stats[key]));
  const practiceTheory = (id: TheoryLevelId, listed: readonly string[]) => {
    const { family } = getTheoryLevel(id);
    const of = theoryStats(answers.filter(isTheoryAnswer));
    return practiceOf(listed, practiceLevelItems(family, id) ?? [], (item) =>
      noteWeight(of[item], theoryTargetMs(family)),
    );
  };
  const practiceRhythm = (id: RhythmLevelId, listed: readonly string[]) => {
    const of = rhythmStats(answers.filter(isRhythmAnswer));
    return practiceOf(listed, practiceLevelItems('rhythm', id) ?? [], (item) =>
      noteWeight(of[item], RHYTHM_TARGET_MS),
    );
  };

  // A session of some of the level's items: of the level like any other, and shorter.
  function startNotes(id: LevelId, practise: Practise) {
    const notes = getLevel(id).notes.filter((n) => practise.items.includes(n.key));
    controller.start(id, practise.length, hint, notes);
  }

  function startTheoryItems(id: TheoryLevelId, practise: Practise) {
    theory.start({
      level: id,
      by: prefs.chordBy,
      length: practise.length,
      hint,
      items: practise.items,
    });
  }

  /** Lines for the cells to work on: the shortest session, its unit being a line and not a card. */
  function startRhythmItems(id: RhythmLevelId, practise: Practise) {
    rhythm.start({
      level: id,
      bpm: tempoOf(rhythmPrefs, id),
      length: RHYTHM_SESSION_LENGTHS[0],
      focus: practise.items,
    });
  }

  // Opened with items: once the stored answers are in, a session of those the level has starts
  // (the page is on that level already); with none of them the level's, the level as usual.
  useEffect(() => {
    if (!loaded || !opened || !openedItems) return;
    if (opened.choice === 'notes') {
      const practise = practiceNotes(opened.level, openedItems);
      if (practise) startNotes(opened.level, practise);
    } else if (opened.choice === 'theory') {
      const practise = practiceTheory(opened.level, openedItems);
      if (practise) startTheoryItems(opened.level, practise);
    } else if (opened.choice === 'rhythm') {
      const practise = practiceRhythm(opened.level, openedItems);
      if (practise) startRhythmItems(opened.level, practise);
    }
    // Once, when the records are in: what the page was opened with never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // What to work on next after each kind of session (docs/ADVICE.md, "Cards").
  const after = useFamilyAfter();
  const advice = summary
    ? sessionAdvice({
        family: 'notes',
        level: summary.level,
        ...sessionMastery(
          attempts,
          (a) => a.sessionId === summary.id,
          (of) => levelProgress(of, summary.level).mastered,
        ),
        isMastered: (id) => progress.get(id as LevelId)?.mastered === true,
        answers: summary.cards,
        correct: summary.correct,
        complete: summary.cards >= summary.length,
        practise: practiceNotes(
          summary.level,
          toPractise(
            summary.missed,
            summary.slowest.map((s) => ({ item: s.note, ms: s.ms })),
            MASTERY_MEDIAN_MS,
          ),
        )?.items,
        familyAfter: after,
      })
    : null;
  const theoryAdvice = theorySummary
    ? sessionAdvice({
        family: theorySummary.family,
        level: theorySummary.level,
        ...sessionMastery(
          answers.filter(isTheoryAnswer),
          (a) => a.sessionId === theorySummary.id,
          (of) => theoryLevelProgress(of, theorySummary.level).mastered,
        ),
        isMastered: (id) => theoryProgress.get(id as TheoryLevelId)?.mastered === true,
        answers: theorySummary.cards,
        correct: theorySummary.correct,
        complete: theorySummary.cards >= theorySummary.length,
        practise: practiceTheory(
          theorySummary.level,
          toPractise(
            theorySummary.missed.map((m) => m.item),
            theorySummary.slowest,
            theoryMasteryMedianMs(theorySummary.family),
          ),
        )?.items,
        familyAfter: after,
      })
    : null;
  const rhythmAdvice = rhythmSummary
    ? sessionAdvice({
        family: 'rhythm',
        level: rhythmSummary.level,
        ...sessionMastery(
          answers.filter(isRhythmAnswer),
          (a) => a.sessionId === rhythmSummary.id,
          (of) => rhythmLevelProgress(of, rhythmSummary.level).mastered,
        ),
        isMastered: (id) => rhythmProgress.get(id as RhythmLevelId)?.mastered === true,
        answers: rhythmSummary.cells,
        correct: rhythmSummary.correct,
        complete: rhythmSummary.exercises >= rhythmSummary.length,
        practise: practiceRhythm(
          rhythmSummary.level,
          rhythmSummary.missed.slice(0, MISSED_SHOWN).map((m) => m.item),
        )?.items,
        tendency: rhythmSummary.tendency,
        calibrated: latency !== null || readLatency() !== null,
        tempo: { bpm: rhythmSummary.bpm, minBpm: RHYTHM_MIN_BPM },
        familyAfter: after,
      })
    : null;
  const sightAdvice = useMemo(() => {
    if (!sightSummary) return null;
    const timedRuns = sightSummary.fragments.flatMap((f) => {
      const first = firstTimeRun(f);
      return first ? [first] : [];
    });
    const sightNotes = timedRuns.reduce((n, r) => n + r.notes, 0);
    const sightInTime = timedRuns.reduce((n, r) => n + r.inTime, 0);
    const devs = timedRuns.flatMap((r) => (r.tendency === null ? [] : [r.tendency]));
    const sightTendency = devs.length === 0 ? null : devs.reduce((a, b) => a + b, 0) / devs.length;
    const sightBpm = timedRuns.at(-1)?.bpm ?? null;
    return sessionAdvice({
      family: 'sight',
      level: sightSummary.level,
      ...sessionMastery(
        sessions.filter((s) => s.kind === 'sight'),
        (s) => s.id === sightSummary.id,
        (of) => sightLevelProgress(of, sightSummary.level).mastered,
      ),
      isMastered: (id) => sightProgress.get(id as SightLevelId)?.mastered === true,
      answers: sightNotes,
      correct: sightInTime,
      complete: sightSummary.fragments.length >= sightSummary.length,
      tendency: sightTendency,
      calibrated: latency !== null || readLatency() !== null,
      tempo: sightBpm !== null ? { bpm: sightBpm, minBpm: SIGHT_MIN_BPM } : null,
      familyAfter: after,
    });
  }, [sightSummary, sessions, sightProgress, latency, after]);

  function onTheoryHint(next: boolean) {
    setHint(next);
    theory.setHint(next);
  }

  if (session?.phase === 'running') {
    return (
      <section className="read">
        <h1 className="visually-hidden">{t('read.title')}</h1>
        <ReadSession session={session} controller={controller} onHint={onHint} />
      </section>
    );
  }

  if (rhythmSession?.phase === 'running') {
    return (
      <section className="read">
        <h1 className="visually-hidden">{t('read.title')}</h1>
        <RhythmSession
          key={rhythmSession.id}
          session={rhythmSession}
          controller={rhythm}
          prefs={rhythmPrefs}
          onPrefs={changeRhythmPrefs}
        />
      </section>
    );
  }

  if (sightSession?.phase === 'running') {
    return (
      <section className="read">
        <h1 className="visually-hidden">{t('read.title')}</h1>
        <SightSession
          key={sightSession.id}
          session={sightSession}
          controller={sight}
          prefs={sightPrefs}
          bpm={sightTempoOf(sightPrefs, sightSession.level)}
        />
      </section>
    );
  }

  if (theorySession?.phase === 'running') {
    return (
      <section className="read">
        <h1 className="visually-hidden">{t('read.title')}</h1>
        <TheorySession session={theorySession} controller={theory} onHint={onTheoryHint} />
      </section>
    );
  }

  return (
    <section className="read">
      {summary || rhythmSummary || sightSummary || theorySummary ? (
        <h1>{t('read.title')}</h1>
      ) : (
        <header className="practice-cover">
          <h1>{t('read.title')}</h1>
          <p className="muted read-intro" aria-live="polite">
            {t(
              choice === 'rhythm'
                ? 'rhythm.intro'
                : choice === 'sight'
                  ? 'sight.intro'
                  : family
                    ? `theory.intro.${family}`
                    : 'read.intro',
            )}
          </p>
        </header>
      )}
      {!loaded ? (
        // Until stored progress is in, every level would look "not practised yet".
        <p className="muted" role="status">
          {t('storage.loading')}
        </p>
      ) : summary ? (
        <ReadSummary
          summary={summary}
          progress={progress.get(summary.level)!}
          onAgain={() => start(summary.level)}
          onNextLevel={() => {
            const next = nextLevel(summary.level) ?? summary.level;
            keepLevel('notes', next);
            start(next);
          }}
          onChooseLevel={controller.close}
          advice={advice}
          onAdvice={(action) =>
            takeAdvice(
              action,
              (id) => {
                keepLevel('notes', id);
                start(id as LevelId);
              },
              (items) => startNotes(summary.level, items),
            )
          }
        />
      ) : rhythmSummary ? (
        <>
          <RhythmSummary
            summary={rhythmSummary}
            progress={rhythmProgress.get(rhythmSummary.level)!}
            onAgain={() => startRhythm(rhythmSummary.level)}
            onNextLevel={() => {
              const next = nextRhythmLevel(rhythmSummary.level) ?? rhythmSummary.level;
              keepLevel('rhythm', next);
              startRhythm(next);
            }}
            onChooseLevel={rhythm.close}
            advice={rhythmAdvice}
            onAdvice={(action) =>
              takeAdvice(
                action,
                (id) => {
                  keepLevel('rhythm', id);
                  startRhythm(id as RhythmLevelId);
                },
                (items) => startRhythmItems(rhythmSummary.level, items),
                {
                  onCalibrate: () =>
                    setCalibration({
                      target: 'rhythm',
                      mode: 'open',
                      level: rhythmSummary.level,
                    }),
                  onTempo: (bpm) => {
                    changeRhythmPrefs(withTempo(rhythmPrefs, rhythmSummary.level, bpm));
                    startRhythm(rhythmSummary.level, bpm);
                  },
                },
              )
            }
          />
          {calibration && calibration.target === 'rhythm' && (
            <CalibrationSheet
              offer={calibration.mode === 'offer'}
              onCalibrate={() => setCalibration((c) => (c ? { ...c, mode: 'open' } : null))}
              onStart={() => startRhythm(calibration.level as RhythmLevelId)}
              onRunning={() => undefined}
              onChange={setLatency}
              onClose={() => setCalibration(null)}
            />
          )}
        </>
      ) : sightSummary ? (
        <>
          <SightSummary
            summary={sightSummary}
            progress={sightProgress.get(sightSummary.level)!}
            onAgain={() => startSight(sightSummary.level)}
            onNextLevel={() => {
              const next = nextSightLevel(sightSummary.level) ?? sightSummary.level;
              keepLevel('sight', next);
              startSight(next);
            }}
            onChooseLevel={sight.close}
            advice={sightAdvice}
            onAdvice={(action) =>
              takeAdvice(
                action,
                (id) => {
                  keepLevel('sight', id);
                  startSight(id as SightLevelId);
                },
                () => undefined,
                {
                  onCalibrate: () =>
                    setCalibration({
                      target: 'sight',
                      mode: 'open',
                      level: sightSummary.level,
                    }),
                  onTempo: (bpm) => {
                    changeSightPrefs(withSightTempo(sightPrefs, sightSummary.level, bpm));
                    startSight(sightSummary.level);
                  },
                },
              )
            }
          />
          {calibration && calibration.target === 'sight' && (
            <CalibrationSheet
              offer={calibration.mode === 'offer'}
              onCalibrate={() => setCalibration((c) => (c ? { ...c, mode: 'open' } : null))}
              onStart={() => startSight(calibration.level as SightLevelId)}
              onRunning={() => undefined}
              onChange={setLatency}
              onClose={() => setCalibration(null)}
            />
          )}
        </>
      ) : theorySummary ? (
        <TheorySummary
          summary={theorySummary}
          progress={theoryProgress.get(theorySummary.level)!}
          onAgain={() => startTheory(theorySummary.level)}
          onNextLevel={() => {
            const next = nextTheoryLevel(theorySummary.level) ?? theorySummary.level;
            keepLevel(getTheoryLevel(next).family, next);
            startTheory(next);
          }}
          onChooseLevel={theory.close}
          advice={theoryAdvice}
          onAdvice={(action) =>
            takeAdvice(
              action,
              (id) => {
                keepLevel(theorySummary.family, id);
                startTheory(id as TheoryLevelId);
              },
              (items) => startTheoryItems(theorySummary.level, items),
            )
          }
        />
      ) : (
        <>
          <ReadChooser choice={choice} onChoice={(next) => changePrefs({ choice: next })} />
          <p className="muted setup-mastered-count">
            {t('setup.masteredCount', masteredCount)}
            <PracticeMeter {...masteredCount} />
          </p>
          <InputNotice />
          <LessonLine practice={choice} known={known} />
          {choice === 'rhythm' ? (
            <>
              <RhythmSetup
                level={rhythmLevel}
                prefs={rhythmPrefs}
                progress={rhythmProgress}
                suggested={suggestedRhythmLevel(rhythmProgress)}
                latency={readLatency()}
                onLevel={(id) => {
                  setRhythmPicked(id);
                  keepLevel('rhythm', id);
                }}
                onTempo={(bpm) => changeRhythmPrefs(withTempo(rhythmPrefs, rhythmLevel, bpm))}
                onPrefs={changeRhythmPrefs}
                onCalibrate={() =>
                  setCalibration({ target: 'rhythm', mode: 'open', level: rhythmLevel })
                }
                onStart={(next) => requestRhythm(next ?? rhythmLevel)}
              />
              {calibration && calibration.target === 'rhythm' && (
                <CalibrationSheet
                  offer={calibration.mode === 'offer'}
                  onCalibrate={() => setCalibration((c) => (c ? { ...c, mode: 'open' } : null))}
                  onStart={() => startRhythm(calibration.level as RhythmLevelId)}
                  onRunning={() => undefined}
                  onChange={setLatency}
                  onClose={() => setCalibration(null)}
                />
              )}
            </>
          ) : choice === 'sight' ? (
            <>
              <SightSetup
                level={sightLevel}
                prefs={sightPrefs}
                progress={sightProgress}
                suggested={suggestedSightLevel(sightProgress)}
                latency={readLatency()}
                onLevel={(id) => {
                  setSightPicked(id);
                  keepLevel('sight', id);
                }}
                onTempo={(bpm) => changeSightPrefs(withSightTempo(sightPrefs, sightLevel, bpm))}
                onPrefs={changeSightPrefs}
                onCalibrate={() =>
                  setCalibration({ target: 'sight', mode: 'open', level: sightLevel })
                }
                onStart={(next) => requestSight(next ?? sightLevel)}
              />
              {calibration && calibration.target === 'sight' && (
                <CalibrationSheet
                  offer={calibration.mode === 'offer'}
                  onCalibrate={() => setCalibration((c) => (c ? { ...c, mode: 'open' } : null))}
                  onStart={() => startSight(calibration.level as SightLevelId)}
                  onRunning={() => undefined}
                  onChange={setLatency}
                  onClose={() => setCalibration(null)}
                />
              )}
            </>
          ) : family && theoryLevel ? (
            <TheorySetup
              family={family}
              level={theoryLevel}
              length={length}
              hint={hint}
              chordBy={prefs.chordBy}
              progress={theoryProgress}
              suggested={suggestedTheoryLevel(family, theoryProgress)}
              onLevel={(id) => {
                setTheoryPicked((p) => ({ ...p, [family]: id }));
                keepLevel(family, id);
              }}
              onLength={setLength}
              onHint={setHint}
              onChordBy={(chordBy) => changePrefs({ chordBy })}
              onStart={(next) => startTheory(next ?? theoryLevel)}
            />
          ) : (
            <ReadSetup
              level={level}
              length={length}
              hint={hint}
              progress={progress}
              suggested={suggested}
              onLevel={(id) => {
                setPicked(id);
                keepLevel('notes', id);
              }}
              onLength={setLength}
              onHint={setHint}
              onStart={(next) => start(next ?? level)}
            />
          )}
        </>
      )}
    </section>
  );
}

/**
 * What to read: single notes, a kind of theory card or a rhythm line, like the tabs of a method
 * book. The choices come in groups (the cards; what is read in time), side by side, each under a
 * small caption of its own.
 */
function ReadChooser({
  choice,
  onChoice,
}: {
  choice: ReadChoice;
  onChoice: (choice: ReadChoice) => void;
}) {
  const t = useT();
  const id = useId();
  return (
    <fieldset className="field read-what">
      <legend>{t('read.what')}</legend>
      <div className="read-what-sets">
        {READ_CHOICE_GROUPS.map((group) => (
          <div key={group.id} className="read-what-set">
            <span className="read-what-caption" aria-hidden="true">
              {t(`read.what.${group.id}`)}
            </span>
            <div
              className="segmented read-what-group"
              role="group"
              aria-label={t(`read.what.${group.id}`)}
            >
              {group.choices.map((value) => (
                <label key={value}>
                  <input
                    type="radio"
                    name={`${id}-what`}
                    value={value}
                    checked={choice === value}
                    onChange={() => onChoice(value)}
                  />
                  <span>{t(`read.what.${value}`)}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
