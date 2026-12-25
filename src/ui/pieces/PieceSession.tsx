import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'wouter';
import type { AdviceAction } from '../../core/advice.ts';
import type { Melody } from '../../core/expression.ts';
import type { LeftHandChoice } from '../../core/leadSheet.ts';
import type { MemoryStage } from '../../core/memory.ts';
import { parseMeter, tempoForMeter } from '../../core/metronomeSettings.ts';
import type { TrillStart } from '../../core/ornaments.ts';
import type { StageStart } from '../../core/piecePlan.ts';
import type { PracticeMode } from '../../core/pieceRecords.ts';
import { baseTempo } from '../../core/playback.ts';
import type { PedalPositions } from '../../core/takes.ts';
import { useT } from '../../i18n/index.ts';
import { readPref, writePref } from '../../lib/localPrefs.ts';
import { CopyPracticeLink } from '../CopyPracticeLink.tsx';
import { FocusBar, FocusEnter } from '../focus/FocusBar.tsx';
import { useFocusState } from '../focus/focus.ts';
import { useRouteSearch } from '../hashRoute.ts';
import { useHubState, useInput } from '../input/context.ts';
import { useMetronome, useOfferTempo } from '../metronome/context.ts';
import { MetronomeChip } from '../metronome/MetronomeChip.tsx';
import type { ScoreStatus } from '../notation/ScoreView.tsx';
import { useOutputState } from '../output/context.ts';
import { Piano } from '../piano/Piano.tsx';
import {
  isTodayOrigin,
  parseAssignmentOrigin,
  pieceStartPath,
  type PieceStart,
} from '../startParams.ts';
import { KEEP_AWAKE_IDLE_MS, useKeepAwake } from '../useKeepAwake.ts';
import { useActiveTouchCalibration } from '../touchCalibration.ts';
import {
  EXPRESSION_ASPECTS,
  readExpressionAspects,
  writeExpressionAspects,
  type ExpressionAspect,
} from './expressionPrefs.ts';
import { usePieceFormat } from './format.ts';
import { PieceOptionsMenu } from './PieceOptionsMenu.tsx';
import { PieceSheets } from './PieceSheets.tsx';
import { PieceStage } from './PieceStage.tsx';
import { PieceStatusBar } from './PieceStatusBar.tsx';
import { PieceToolbar } from './PieceToolbar.tsx';
import { PlanPanel } from './PlanPanel.tsx';
import { readPiecePrefs, withStart, writePiecePrefs } from './prefs.ts';
import { usePieceReview, useReviewOut } from './review.ts';
import {
  metricOf,
  NO_WRONG,
  SHOW_KEYS_PREF,
  type PieceBack,
  type PlaybackSource,
} from './sessionScore.ts';
import { usePianoHighlight } from './usePianoHighlight.ts';
import type { OpenPiece } from './usePiece.ts';
import { usePieceFeedback } from './usePieceFeedback.ts';
import { usePieceMidiInput, usePieceShortcuts, type LivePedals } from './usePieceInput.ts';
import { usePiecePlan } from './usePiecePlan.ts';
import { usePiecePlayback } from './usePiecePlayback.ts';
import { usePieceScore } from './usePieceScore.ts';
import { useRhythmSession } from './useRhythmSession.ts';
import { useWaitSession } from './useWaitSession.ts';
import { WeakBarsBar } from './WeakBars.tsx';

export type { PieceBack };

export function PieceSession({
  piece,
  back,
  start,
}: {
  piece: OpenPiece;
  back?: PieceBack;
  /** What to open with in place of the piece's own settings (a task of an assignment). */
  start?: PieceStart | null;
}) {
  const t = useT();
  const routeSearch = useRouteSearch();
  const fromToday = isTodayOrigin(routeSearch);
  const assignmentId = fromToday ? null : parseAssignmentOrigin(routeSearch);
  const backTo =
    back ??
    (fromToday
      ? { href: '/', label: t('today.flow.back') }
      : assignmentId
        ? {
            href: `/assignments/${encodeURIComponent(assignmentId)}`,
            label: t('assignment.flow.back'),
          }
        : { href: '/pieces', label: t('pieces.back') });

  const [prefs] = useState(() => withStart(readPiecePrefs(piece.id), start));
  const [mode, setModeState] = useState<PracticeMode>(prefs.mode);
  const [tempo, setTempo] = useState(prefs.tempo);
  const [showKeys, setShowKeysState] = useState(() => readPref(SHOW_KEYS_PREF) === '1');
  const [scoreStatus, setScoreStatus] = useState<ScoreStatus>({ state: 'loading' });
  const [melody, setMelodyState] = useState<Melody>(prefs.melody);
  /** Where the piece's trills start: its setting, for the demo, the other hand and rhythm mode. */
  const [trillStart, setTrillStartState] = useState<TrillStart>(prefs.trillStart);
  /** The aspects of expression judged, per browser. */
  const [aspects, setAspectsState] = useState<ExpressionAspect[]>(readExpressionAspects);
  /** "Your runs", laid over the score. */
  const [runsOpen, setRunsOpen] = useState(false);

  const { hub, pointer, output, lastMidiSustain } = useInput();
  const touchCalibration = useActiveTouchCalibration();
  const hasOutput = useOutputState().selected !== null;
  const { held, sustained } = useHubState();
  const region = useRef<HTMLElement>(null);
  const options = useRef<HTMLDetailsElement>(null);
  const takeOpenRef = useRef(false);
  const pedalsRef = useRef<LivePedals>({ 64: null, 66: 0, 67: 0 });
  useEffect(() => {
    pedalsRef.current = { ...pedalsRef.current, 64: null };
  }, [touchCalibration?.device]);
  const readPedals = (): PedalPositions => ({
    64:
      pedalsRef.current[64] ??
      lastMidiSustain(touchCalibration?.device) ??
      touchCalibration?.pedal?.rest ??
      0,
    66: pedalsRef.current[66],
    67: pedalsRef.current[67],
  });
  const id = useId();
  const focus = useFocusState();
  // In focus mode the controls fold away until asked for.
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Folded again for the next time focus mode is entered.
  if (!focus.on && settingsOpen) setSettingsOpen(false);

  const metronome = useMetronome();
  const review = usePieceReview(piece.id, piece.facts);
  const reviewOut = useReviewOut(piece.id);
  const rhythmMode = mode === 'rhythm';
  const memoryMode = mode === 'memory';
  const scale = tempo / 100;

  const scoreState = usePieceScore({ piece, prefs, start });
  const { score, loop, startBar, steps, range, setLoop, setStartBar } = scoreState;
  const format = usePieceFormat(score.measures);

  const playbackState = usePiecePlayback({
    pieceTitle: piece.title,
    scoreState,
    tempo,
    trillStart,
    output,
  });
  const waitState = useWaitSession({
    pieceId: piece.id,
    scoreState,
    scale,
    trillStart,
    rhythmMode,
    memoryMode,
    initialStage: prefs.memoryStage,
    hasOutput,
    listening: playbackState.listening,
    scheduler: output.scheduler,
  });
  const rhythmState = useRhythmSession({
    rhythmMode,
    scoreState,
    tempo,
    scale,
    trillStart,
    forPlayer: waitState.forPlayer,
    hasOutput,
    output,
    blockMetronome: () => metronome.block('rhythm'),
    takeOpenRef,
    readPedals,
    pedalCalibration: touchCalibration?.pedal ?? null,
  });
  const planState = usePiecePlan({
    pieceId: piece.id,
    pieceTitle: piece.title,
    scoreState,
    tempo,
    rhythmMode,
    memoryMode,
    format,
    run: waitState.run,
    rhythm: rhythmState.rhythm,
    initialMetric: metricOf(prefs.mode),
  });
  const feedback = usePieceFeedback({
    pieceId: piece.id,
    scoreState,
    melody,
    rhythmMode,
    waitState,
    rhythmState,
    planState,
    reviewOut,
  });

  // Selects take keyboard input; after a choice, the keys play notes again.
  const settle = () => region.current?.focus({ preventScroll: true });

  /** Stops whatever the instrument is playing for us: the demo, the other hand, a rhythm run. */
  function silence() {
    if (rhythmState.rhythmPlayer.getSnapshot().state !== 'stopped') {
      rhythmState.rhythmPlayer.stop();
      // Not a result to look at: the settings changed under it.
      rhythmState.hideRhythm();
    }
    if (playbackState.player.getState() !== 'stopped') playbackState.player.stop();
    else output.scheduler.panic();
    waitState.accompanist.reset();
    playbackState.clearPlayback();
  }

  const restart = () => {
    silence();
    waitState.restartRun();
    settle();
  };

  // A new run (other hands, bars, repeats, mode or tempo) or a finished loop: silence. Not on mount.
  const runKey = useRef({ steps, range, ended: waitState.run.ended, timed: rhythmState.timed });
  useEffect(() => {
    const previous = runKey.current;
    if (
      previous.steps === steps &&
      previous.range === range &&
      previous.ended === waitState.run.ended &&
      previous.timed === rhythmState.timed
    )
      return;
    runKey.current = { steps, range, ended: waitState.run.ended, timed: rhythmState.timed };
    silence();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- silence only uses stable objects
  }, [steps, range, waitState.run.ended, rhythmState.timed]);

  usePieceMidiInput({
    hub,
    player: playbackState.player,
    rhythmPlayer: rhythmState.rhythmPlayer,
    rhythmMode,
    calibrating: rhythmState.calibrating,
    playingBack: playbackState.playback !== null,
    run: waitState.run,
    rhythm: rhythmState.rhythm,
    dispatch: waitState.dispatch,
    dispatchRhythm: rhythmState.dispatchRhythm,
    takeOpenRef,
    pedalsRef,
    readPedals,
    pedalCalibration: touchCalibration?.pedal ?? null,
  });

  const beforeStartRhythm = () => {
    if (playbackState.player.getState() !== 'stopped') playbackState.player.stop();
    waitState.accompanist.reset();
  };
  const startRhythm = () => rhythmState.startRhythm(beforeStartRhythm, settle);
  const onStart = () => rhythmState.toggleRhythm(beforeStartRhythm, settle);

  // An advice's button sets the page up and starts the run (docs/ADVICE.md): as Start would, once
  // the page has rendered with the new settings and the silence a new run brings is over.
  const startNext = useRef(false);
  useEffect(() => {
    if (!startNext.current) return;
    startNext.current = false;
    onStart();
  });

  function onListen() {
    playbackState.toggleDemo(() => {
      waitState.accompanist.reset();
      if (rhythmState.rhythmPlayer.getSnapshot().state !== 'stopped') {
        rhythmState.rhythmPlayer.stop();
        rhythmState.hideRhythm();
      }
      // Listening is not hesitation: the step's clock starts again at the next key.
      waitState.dispatch({ type: 'pauseClock' });
    });
  }

  function setAccompany(next: boolean) {
    waitState.setAccompany(next);
    silence();
  }

  function setMode(next: PracticeMode) {
    // The run's last steps are recorded before the mode (and the recorded run) changes.
    if (rhythmState.rhythmPlayer.getSnapshot().state !== 'stopped') flushSync(silence);
    else silence();
    setModeState(next);
    planState.setMetric(metricOf(next));
    writePiecePrefs(piece.id, { mode: next });
    // The memory of the new mode is set as the page renders again: a restart follows there.
    waitState.restartRun();
    rhythmState.resetRhythm();
  }

  function changeTempo(next: number) {
    setTempo(next);
    writePiecePrefs(piece.id, { tempo: next });
    playbackState.retimeDemo(next);
  }

  function startAnywhere() {
    waitState.startAnywhere((next) => {
      silence();
      setStartBar(next);
      settle();
    });
  }

  function setStage(next: MemoryStage) {
    waitState.setStage(next);
    settle();
  }

  function setLeftHand(next: LeftHandChoice) {
    scoreState.setLeftHand(next);
    rhythmState.resetRhythm();
    settle();
  }

  function setTranspose(next: number) {
    scoreState.setTranspose(next);
    // A result in the old key is not read against the new one.
    rhythmState.resetRhythm();
    settle();
  }

  function loopWeakest() {
    if (!planState.weakest) return;
    setLoop(planState.weakest);
    setStartBar(planState.weakest.from);
    settle();
  }

  /** Clicking a bar jumps the start there; Shift+click creates, extends, or clears a loop. */
  function clickBar(measure: number, shift: boolean) {
    if (playbackState.playback) {
      if (!shift) playbackState.playbackFrom(measure);
      return;
    }
    if (rhythmState.inTime) return;
    if (shift) {
      if (!loop) {
        setLoop({ from: measure, to: measure });
        setStartBar(measure);
      } else if (loop.from === measure && loop.to === measure) {
        setLoop(null);
      } else {
        const from = Math.min(loop.from, measure);
        const to = Math.max(loop.to, measure);
        setLoop({ from, to });
        setStartBar(from);
      }
    } else {
      if (loop && (measure < loop.from || measure > loop.to)) setLoop(null);
      setStartBar(measure);
    }
    settle();
  }

  function setAspect(aspect: ExpressionAspect, on: boolean) {
    const next = EXPRESSION_ASPECTS.filter((a) => (a === aspect ? on : aspects.includes(a)));
    setAspectsState(next);
    writeExpressionAspects(next);
  }

  function setMelody(next: Melody) {
    setMelodyState(next);
    writePiecePrefs(piece.id, { melody: next });
  }

  function setTrillStart(next: TrillStart) {
    setTrillStartState(next);
    writePiecePrefs(piece.id, { trillStart: next });
  }

  function setShowKeys(next: boolean) {
    setShowKeysState(next);
    writePref(SHOW_KEYS_PREF, next ? '1' : null);
  }

  /** Starts at a clicked bar from the score, clearing an incompatible loop. */
  function pickStartBar(measure: number) {
    if (loop && (measure < loop.from || measure > loop.to)) setLoop(null);
    setStartBar(measure);
    rhythmState.resetRhythm();
    settle();
  }

  /** Clears the active bar loop from the score or loop control. */
  function clearLoop() {
    setLoop(null);
    rhythmState.resetRhythm();
    settle();
  }

  /** Loops written bars from an Expression panel: the next run plays them. */
  function loopBars(from: number, to: number) {
    setRunsOpen(false);
    setLoop({ from, to });
    setStartBar(from);
    rhythmState.resetRhythm();
    settle();
  }

  /**
   * The page is set up: in rhythm mode the run starts as Start would, once the page has rendered
   * with the new settings; in wait and memory mode it begins at the first key.
   */
  function begin(startInTime: boolean) {
    if (startInTime) {
      rhythmState.resetRhythm();
      startNext.current = true;
    }
    settle();
  }

  /** An advice's button: the page is set up as it says, and the run starts (docs/ADVICE.md). */
  function takeAdvice(action: AdviceAction) {
    switch (action.kind) {
      // Wait and memory mode start at the first key: other hands or another stage is a new run.
      case 'hands':
        scoreState.setHands(action.hands);
        break;
      case 'stage':
        setStage(action.stage);
        break;
      case 'calibrate':
        rhythmState.setCalibration('open');
        return;
      case 'loop':
        setLoop({ from: action.from, to: action.to });
        setStartBar(action.from);
        break;
      case 'rhythm':
        setMode('rhythm');
        changeTempo(action.tempo);
        break;
      case 'tempo':
        changeTempo(action.tempo);
        break;
    }
    begin(action.kind === 'rhythm' || rhythmMode);
  }

  /**
   * A stage of the piece's plan (docs/PIECES.md, "A piece's plan"): its bars, hands, mode and
   * tempo are set at once, and the run starts as after an advice's button. The plan is of the
   * piece as written, so the piece is put back in its written key, as a task's button opens it,
   * and a stage that plays a written left hand has it as written: a run counts for nothing
   * otherwise. A lead sheet keeps the left hand made from its symbols under its melody.
   */
  function startStage(target: StageStart) {
    if (scoreState.transpose !== 0) setTranspose(0);
    if (
      scoreState.leftHand !== 'written' &&
      target.hands !== 'right' &&
      scoreState.writtenFacts.bars.left > 0
    )
      setLeftHand('written');
    scoreState.setHands(target.hands);
    setLoop(target.bars && { from: target.bars.from, to: target.bars.to });
    setStartBar(target.bars?.from ?? 0);
    if (mode !== target.mode) setMode(target.mode);
    if (target.tempo !== null) changeTempo(target.tempo);
    // The whole piece again in wait mode, with nothing to change: a new run all the same.
    if (target.mode === 'wait' && mode === 'wait' && target.bars === null && loop === null)
      restart();
    begin(target.mode === 'rhythm');
  }

  function startPlayback(source: PlaybackSource) {
    playbackState.startPlayback(source, () => {
      silence();
      waitState.dispatch({ type: 'pauseClock' });
    });
  }

  function closePlayback() {
    playbackState.closePlayback();
    settle();
  }

  const step = playbackState.playback
    ? playbackState.playbackStep
    : rhythmState.inTime
      ? rhythmState.beat.step === null
        ? null
        : (steps[rhythmState.beat.step] ?? null)
      : playbackState.listening
        ? playbackState.demoStep === null
          ? null
          : (steps[playbackState.demoStep] ?? null)
        : waitState.waitStep;

  // The screen stays on while the instrument plays (a demo, a rhythm run) and during a wait-mode
  // run, which waits for the player. A paused demo lets it sleep.
  useKeepAwake(playbackState.demo === 'playing' || rhythmState.inTime);
  useKeepAwake(
    !rhythmMode && waitState.run.startedAt !== null && !waitState.done,
    KEEP_AWAKE_IDLE_MS,
  );

  const bpm = Math.round(baseTempo(score) * scale);
  // In wait mode the metronome can take the piece's tempo, in the start bar's meter (one it can
  // count; otherwise in quarter notes, keeping its own).
  const startMeasure = score.measures[startBar] ?? score.measures[0];
  const meter = startMeasure ? parseMeter(`${startMeasure.beats}/${startMeasure.beatType}`) : null;
  useOfferTempo(
    rhythmMode
      ? null
      : {
          bpm: tempoForMeter(baseTempo(score) * scale, meter ?? { numerator: 4, denominator: 4 }),
          meter,
        },
  );

  const { marked, playbackWrong, lighter, fingers } = usePianoHighlight({
    playback: playbackState.playback,
    playbackView: playbackState.playbackView,
    listening: playbackState.listening,
    rhythmMode,
    memoryMode,
    showKeys,
    step,
    waitPressed: waitState.wait?.pressed,
    promptMidis: waitState.prompt?.midis,
    notesById: scoreState.notesById,
  });

  usePieceShortcuts({
    optionsRef: options,
    blocked:
      rhythmState.calibration !== null || rhythmState.calibrating || runsOpen || planState.table,
    hasSummary: waitState.summary !== null || rhythmState.rhythmSummary !== null,
    hasPlayback: playbackState.playback !== null,
    rhythmMode,
    canStartRhythm: Boolean(rhythmState.timed && !rhythmState.calibrating && !scoreState.allGiven),
    canListen: Boolean(hasOutput && playbackState.plan && !rhythmState.inTime),
    inTime: rhythmState.inTime,
    loop,
    weakest: planState.weakest,
    currentBar: step?.measure ?? startBar,
    onTogglePlayback: playbackState.togglePlayback,
    onStartRhythm: onStart,
    onListen,
    onRestart: restart,
    onStopRhythm: () => rhythmState.rhythmPlayer.stop(),
    onClearLoop: () => setLoop(null),
    onLoopWeakest: loopWeakest,
    onLoopBar: (bar) => {
      setLoop({ from: bar, to: bar });
      setStartBar(bar);
    },
    onSettle: settle,
  });

  return (
    <section
      className={focus.on ? 'piece-session is-focus' : 'piece-session'}
      ref={region}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
    >
      {focus.on ? (
        <FocusBar
          heading={
            <h1 id={`${id}-title`} className="focus-title">
              {piece.title}
              {piece.composer && <span className="piece-composer">{piece.composer}</span>}
            </h1>
          }
          back={backTo}
          settings={{
            open: settingsOpen,
            onToggle: () => setSettingsOpen((open) => !open),
            controls: `${id}-controls`,
          }}
        />
      ) : (
        <header className="piece-head">
          <Link href={backTo.href} className="piece-back-link">
            {backTo.label}
          </Link>
          <h1 id={`${id}-title`} className="piece-title">
            {piece.title}
            {piece.composer && <span className="piece-composer">{piece.composer}</span>}
          </h1>
          <div className="piece-head-tools">
            {piece.builtIn && (
              <CopyPracticeLink
                compact
                path={pieceStartPath(piece.id, {
                  bars: scoreState.loop,
                  hands: scoreState.hands,
                  mode,
                  tempo,
                })}
              />
            )}
            <MetronomeChip />
            <FocusEnter />
          </div>
        </header>
      )}

      <PieceToolbar
        controlsId={`${id}-controls`}
        hidden={focus.on && !settingsOpen}
        mode={mode}
        onMode={setMode}
        scoreState={scoreState}
        planState={planState}
        format={format}
        tempo={tempo}
        reached={feedback.reached}
        bpm={bpm}
        onTempo={changeTempo}
        showKeys={showKeys}
        onShowKeys={setShowKeys}
        onClearLoop={clearLoop}
        onSettle={settle}
        options={
          <PieceOptionsMenu
            optionsRef={options}
            scoreState={scoreState}
            planState={planState}
            rhythmState={rhythmState}
            format={format}
            memoryMode={memoryMode}
            stage={waitState.stage}
            onStage={setStage}
            onTranspose={setTranspose}
            onLeftHand={setLeftHand}
            onRepeats={(choice) => {
              scoreState.setRepeats(choice);
              setLoop(null);
            }}
            trillStart={trillStart}
            onTrillStart={setTrillStart}
            showKeys={showKeys}
            onShowKeys={setShowKeys}
            aspects={aspects}
            onAspect={setAspect}
            rhythmMode={rhythmMode}
            accompany={waitState.accompany}
            hasOutput={hasOutput}
            onAccompany={setAccompany}
            reviewOut={reviewOut}
            review={review}
            onReviewToggle={(inReview) => planState.store.setPieceReview(piece.id, inReview)}
            onOpenRuns={() => setRunsOpen(true)}
          />
        }
      />

      {planState.weakBars && (
        <WeakBarsBar
          format={planState.barFormat}
          loading={planState.records === null}
          staleRuns={planState.heat.staleRuns}
          keys={
            planState.otherKeyRuns
              ? {
                  all: planState.allKeys,
                  transposed: scoreState.transpose !== 0,
                  onAll: planState.setAllKeys,
                }
              : null
          }
          loopLabel={
            planState.weakest && format.barRange(planState.weakest.from, planState.weakest.to)
          }
          onLoop={loopWeakest}
          onTable={() => planState.setTable(true)}
          onMetric={planState.setMetric}
        />
      )}

      {/* In focus mode the plan folds away with the controls. */}
      {planState.planShown && !(focus.on && !settingsOpen) && (
        <PlanPanel plan={planState.learning} format={format} onStart={startStage} />
      )}

      <PieceStage
        title={piece.title}
        scoreState={scoreState}
        playbackState={playbackState}
        waitState={waitState}
        rhythmState={rhythmState}
        planState={planState}
        format={format}
        step={step}
        rhythmMode={rhythmMode}
        zoom={focus.on ? focus.zoom : 1}
        scoreStatus={scoreStatus}
        onStatus={setScoreStatus}
        onClickBar={clickBar}
        onPickStartBar={pickStartBar}
        onLoopBar={(measure) => loopBars(measure, measure)}
        sheets={
          <PieceSheets
            pieceId={piece.id}
            pieceTitle={piece.title}
            scoreState={scoreState}
            planState={planState}
            waitState={waitState}
            rhythmState={rhythmState}
            feedback={feedback}
            format={format}
            tempo={tempo}
            playbackOpen={playbackState.playback !== null}
            runsOpen={runsOpen}
            onCloseRuns={() => {
              setRunsOpen(false);
              settle();
            }}
            melody={melody}
            aspects={aspects}
            onMelody={setMelody}
            hasOutput={hasOutput}
            onRestart={restart}
            onLoopWaitBar={(bar) => {
              setLoop({ from: bar, to: bar });
              settle();
            }}
            onStartRhythm={startRhythm}
            onLoopRhythmBars={(from, to) => {
              setLoop({ from, to });
              setStartBar(from);
              rhythmState.resetRhythm();
              settle();
            }}
            onHideRhythm={() => {
              rhythmState.hideRhythm();
              settle();
            }}
            onLoopBars={loopBars}
            onStartPlayback={startPlayback}
            onSaveRun={playbackState.saveRun}
            onAdvice={takeAdvice}
            onCloseTable={() => {
              planState.setTable(false);
              settle();
            }}
            onCloseCalibration={() => {
              rhythmState.setCalibration(null);
              settle();
            }}
          />
        }
      />

      <PieceStatusBar
        playbackState={playbackState}
        scoreState={scoreState}
        waitState={waitState}
        rhythmState={rhythmState}
        format={format}
        rhythmMode={rhythmMode}
        memoryMode={memoryMode}
        hasOutput={hasOutput}
        bpm={bpm}
        step={step}
        showKeys={showKeys}
        scoreStatus={scoreStatus}
        onClosePlayback={closePlayback}
        onListen={onListen}
        onStopDemo={() => {
          playbackState.player.stop();
          settle();
        }}
        onStartRhythm={onStart}
        onFinishLoop={() => waitState.dispatch({ type: 'end' })}
        onStartAnywhere={startAnywhere}
        onRestart={restart}
      />

      {(!focus.on || focus.keyboard) && (
        <div
          className="piece-keys"
          style={{ '--piece-whites': scoreState.whites } as CSSProperties}
        >
          <Piano
            held={held}
            sustained={sustained}
            pointer={pointer}
            marked={marked}
            hinted={lighter}
            wrong={playbackState.playback ? playbackWrong : rhythmMode ? NO_WRONG : waitState.wrong}
            fingers={fingers}
            range={scoreState.keys}
            className="piece-piano"
          />
        </div>
      )}
    </section>
  );
}
