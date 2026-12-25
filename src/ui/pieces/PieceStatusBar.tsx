import { useId } from 'react';
import { Link } from 'wouter';
import type { Step } from '../../core/score.ts';
import { transposedKey } from '../../core/transpose.ts';
import type { WaitState } from '../../core/wait.ts';
import { useT } from '../../i18n/index.ts';
import type { DemoState } from '../../output/demo.ts';
import { Coach } from '../Coach.tsx';
import { useKeyboardOctave } from '../input/context.ts';
import { InputNotice } from '../input/InputNotice.tsx';
import { useKeyboardFallback } from '../input/useKeyboardFallback.ts';
import type { ScoreStatus } from '../notation/ScoreView.tsx';
import { useNoteNames } from '../noteNames.ts';
import { useLogFormat } from '../progress/format.ts';
import { useBeyondWords } from './beyond.ts';
import type { PieceFormat } from './format.ts';
import { shiftText, useKeyName } from './keyFormat.ts';
import { PlaybackBar } from './PlaybackBar.tsx';
import { RhythmStatus } from './RhythmParts.tsx';
import { NO_KEYS, ownSteps } from './sessionScore.ts';
import type { PiecePlaybackState } from './usePiecePlayback.ts';
import type { PieceScoreState } from './usePieceScore.ts';
import type { RhythmSessionState } from './useRhythmSession.ts';
import type { WaitSessionState } from './useWaitSession.ts';

/**
 * The status bar below the score: either the take PlaybackBar, or the active mode status line
 * (wait/memory/rhythm), session notes, and transport/practice action buttons.
 */
export function PieceStatusBar({
  playbackState,
  scoreState,
  waitState,
  rhythmState,
  format,
  rhythmMode,
  memoryMode,
  hasOutput,
  bpm,
  step,
  showKeys,
  scoreStatus,
  onClosePlayback,
  onListen,
  onStopDemo,
  onStartRhythm,
  onFinishLoop,
  onStartAnywhere,
  onRestart,
}: {
  playbackState: PiecePlaybackState;
  scoreState: PieceScoreState;
  waitState: WaitSessionState;
  rhythmState: RhythmSessionState;
  format: PieceFormat;
  rhythmMode: boolean;
  memoryMode: boolean;
  hasOutput: boolean;
  bpm: number;
  step: Step | null;
  showKeys: boolean;
  scoreStatus: ScoreStatus;
  onClosePlayback: () => void;
  onListen: () => void;
  onStopDemo: () => void;
  onStartRhythm: () => void;
  onFinishLoop: () => void;
  onStartAnywhere: () => void;
  onRestart: () => void;
}) {
  const t = useT();
  const id = useId();
  const log = useLogFormat();
  const keyName = useKeyName();
  const beyondWords = useBeyondWords();

  const {
    playback,
    playbackView,
    demo,
    listening,
    plan,
    togglePlayback,
    playbackFrom,
    comparePlaybackBy,
  } = playbackState;
  const {
    steps,
    range,
    loop,
    allGiven,
    transpose,
    writtenKey,
    beyond,
    patterns,
    leftHand,
    playable,
  } = scoreState;
  const { wait, waitStep, run, done, peeking, peek } = waitState;
  const { inTime, beat, rhythm, timed, calibrating, clickMode } = rhythmState;

  if (playback) {
    return (
      <div className="piece-status">
        <PlaybackBar
          playback={playback.data}
          compare={playback.compare}
          state={demo}
          title={
            playback.source.startedAt === null
              ? t('pieces.playback.this')
              : t('pieces.playback.run', { when: log.dateTime(playback.source.startedAt) })
          }
          part={playbackView?.part ?? null}
          bar={step ? format.barStatus(step.measure, step.pass) : ''}
          wrong={playbackView?.wrong ?? NO_KEYS}
          format={format}
          onToggle={togglePlayback}
          onFrom={playbackFrom}
          onCompare={comparePlaybackBy}
          onClose={onClosePlayback}
        />
      </div>
    );
  }

  return (
    <div className="piece-status">
      {rhythmMode ? (
        <RhythmStatus
          beat={beat}
          ended={rhythm.status === 'ended' && rhythm.timings.length === 0}
          last={rhythm.last}
          nothing={!range || !timed}
          allGiven={allGiven}
          click={clickMode}
          bpm={bpm}
          bar={step ? format.barStatus(step.measure, step.pass) : ''}
          beatLabel={step ? format.beat(step.beat) : ''}
        />
      ) : (
        <StatusLine
          demo={demo}
          bpm={bpm}
          wait={wait}
          step={step}
          started={run.startedAt !== null}
          nothing={!range}
          allGiven={allGiven}
          showKeys={showKeys && !memoryMode}
          prompts={run.memory ? run.prompts : null}
          position={wait ? ownSteps(steps, wait.first, wait.current) : 0}
          total={range ? ownSteps(steps, range.first, range.last) : 0}
          bar={step ? format.barStatus(step.measure, step.pass) : ''}
          beat={step ? format.beat(step.beat) : ''}
        />
      )}
      <div className="piece-notes">
        {scoreStatus.state === 'ready' && scoreStatus.unplaced > 0 && (
          <p className="muted">{t('pieces.unplaced', { n: scoreStatus.unplaced })}</p>
        )}
        {transpose !== 0 && (
          <p className="muted">
            {t('pieces.key.note', {
              key: keyName(transposedKey(writtenKey, transpose)),
              shift: shiftText(transpose),
              written: keyName(writtenKey),
            })}
          </p>
        )}
        {beyond && (
          <p className="muted">
            {beyondWords.page({
              below: beyond.below?.lowest ?? null,
              above: beyond.above?.highest ?? null,
            })}
          </p>
        )}
        {patterns.length > 0 && leftHand === 'written' && !playable.left && (
          <p className="muted">{t('pieces.leftHand.none')}</p>
        )}
        <InputNotice />
        <KeyboardLine />
        {!hasOutput && (
          <p className="muted">
            <Link href="/settings">{t('pieces.output.needed')}</Link>
          </p>
        )}
      </div>
      <div className="piece-actions">
        <button
          type="button"
          className="button is-compact piece-listen"
          disabled={!hasOutput || !plan || inTime}
          aria-describedby={`${id}-listen`}
          aria-keyshortcuts="Space"
          onClick={onListen}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {demo === 'playing' ? (
              <path d="M5 3.5v9M11 3.5v9" />
            ) : (
              <path d="M5 3l8 5-8 5z" className="is-filled" />
            )}
          </svg>
          <span>
            {demo === 'playing'
              ? t('pieces.demo.pause')
              : demo === 'paused'
                ? t('pieces.demo.resume')
                : t('pieces.demo')}
          </span>
        </button>
        <span id={`${id}-listen`} className="visually-hidden">
          {t('pieces.demo.help')}
        </span>
        {listening && (
          <button
            type="button"
            className="button-icon"
            aria-label={t('pieces.demo.stop')}
            title={t('pieces.demo.stop')}
            onClick={onStopDemo}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <rect x="4" y="4" width="8" height="8" rx="1" className="is-filled" />
            </svg>
          </button>
        )}
        {rhythmMode ? (
          <button
            type="button"
            className={
              inTime ? 'button is-compact piece-go' : 'button button-primary is-compact piece-go'
            }
            disabled={!timed || calibrating || allGiven}
            aria-describedby={`${id}-go`}
            aria-keyshortcuts="Space"
            onClick={onStartRhythm}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {inTime ? (
                <rect x="4" y="4" width="8" height="8" rx="1" className="is-filled" />
              ) : (
                <circle cx="8" cy="8" r="4.5" className="is-filled" />
              )}
            </svg>
            <span>{inTime ? t('pieces.rhythm.stop') : t('pieces.rhythm.start')}</span>
          </button>
        ) : (
          <>
            {loop && run.startedAt !== null && !done && (
              <button type="button" className="button is-compact" onClick={onFinishLoop}>
                {t('pieces.finish')}
              </button>
            )}
            {memoryMode && (
              <>
                <button
                  type="button"
                  className={
                    peeking
                      ? 'button is-compact memory-peek is-held'
                      : 'button is-compact memory-peek'
                  }
                  aria-pressed={peeking}
                  aria-describedby={`${id}-peek`}
                  disabled={!waitStep}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    peek(true);
                  }}
                  onPointerUp={() => peek(false)}
                  onPointerCancel={() => peek(false)}
                  onKeyDown={(e) => {
                    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                      e.preventDefault();
                      peek(true);
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') peek(false);
                  }}
                >
                  {t('pieces.memory.peek')}
                </button>
                <span id={`${id}-peek`} className="visually-hidden">
                  {t('pieces.memory.peek.help')}
                </span>
                <button type="button" className="button is-compact" onClick={onStartAnywhere}>
                  {t('pieces.memory.anywhere')}
                </button>
              </>
            )}
            <button
              type="button"
              className="button is-compact"
              aria-keyshortcuts="R"
              onClick={onRestart}
            >
              {t('pieces.restart')}
            </button>
          </>
        )}
        {rhythmMode && (
          <span id={`${id}-go`} className="visually-hidden">
            {t('pieces.rhythm.help')}
          </span>
        )}
      </div>
    </div>
  );
}

function StatusLine({
  demo,
  bpm,
  wait,
  step,
  started,
  nothing,
  allGiven,
  showKeys,
  prompts,
  position,
  total,
  bar,
  beat,
}: {
  demo: DemoState;
  bpm: number;
  wait: WaitState | null;
  step: { pass: number; midis: number[] } | null;
  started: boolean;
  nothing: boolean;
  /** Every note of the bars is beyond the player's keyboard. */
  allGiven: boolean;
  showKeys: boolean;
  /** Memory mode: the prompts on the step so far; null in wait mode. */
  prompts: number | null;
  /** The step the run is on, and how many there are: of the steps the player has a key of. */
  position: number;
  total: number;
  bar: string;
  beat: string;
}) {
  const t = useT();
  const { midiName } = useNoteNames();
  if (nothing) return <p className="piece-status-main">{t('pieces.nothing')}</p>;
  if (allGiven) return <p className="piece-status-main">{t('pieces.beyond.all')}</p>;
  if (demo !== 'stopped') {
    const parts = [t(demo === 'paused' ? 'pieces.status.demoPaused' : 'pieces.status.demo')];
    if (step) {
      parts.push(bar, t('pieces.status.beat', { beat }));
    }
    parts.push(t('pieces.tempo.bpm', { bpm }));
    return (
      <p className="piece-status-main">
        <span>{parts.join(' · ')}</span>
      </p>
    );
  }
  if (!wait || !step) return <p className="piece-status-main" />;
  const parts = [
    bar,
    t('pieces.status.beat', { beat }),
    t('pieces.status.step', { n: position, total }),
  ];
  if (wait.wrong > 0) parts.push(t('pieces.status.wrong', { n: wait.wrong }));
  if (prompts) parts.push(t('pieces.status.prompts', { n: prompts }));
  if (wait.laps > 0) parts.push(t('pieces.status.lap', { n: wait.laps + 1 }));
  return (
    <p className="piece-status-main">
      <Coach
        key={wait.current}
        mood={wait.finished ? 'done' : wait.wrong ? 'wrong' : started ? 'correct' : 'waiting'}
      />
      <span>{parts.join(' · ')}</span>
      {showKeys && (
        <strong className="piece-status-keys">
          {t('pieces.status.keys', { notes: step.midis.map((m) => midiName(m)).join(' ') })}
        </strong>
      )}
      {!started && <span className="muted piece-status-ready">{t('pieces.status.ready')}</span>}
    </p>
  );
}

/** Without a MIDI keyboard the octave of the computer keyboard decides the key. */
function KeyboardLine() {
  const t = useT();
  const octave = useKeyboardOctave();
  if (!useKeyboardFallback()) return null;
  return <p className="muted">{t('read.keyboard', { octave })}</p>;
}
