import type { ReactNode } from 'react';
import type { Step } from '../../core/score.ts';
import { useT } from '../../i18n/index.ts';
import { ScoreView, type ScoreStatus } from '../notation/ScoreView.tsx';
import type { PieceFormat } from './format.ts';
import { HiddenBarNumbers } from './MemoryParts.tsx';
import { NO_KEYS, NO_NOTES, shownHidden } from './sessionScore.ts';
import type { PiecePlanState } from './usePiecePlan.ts';
import type { PiecePlaybackState } from './usePiecePlayback.ts';
import type { PieceScoreState } from './usePieceScore.ts';
import type { RhythmSessionState } from './useRhythmSession.ts';
import type { WaitSessionState } from './useWaitSession.ts';
import { BarTargets, BarTints, LoopBand, ScoreBarTargets } from './WeakBars.tsx';

/**
 * The score stage: ScoreView with its loop, weak-bars, hidden-bar, and bar-target overlays,
 * loading/error status overlay, and the sheets slot laid over the score.
 */
export function PieceStage({
  title,
  scoreState,
  playbackState,
  waitState,
  rhythmState,
  planState,
  format,
  step,
  rhythmMode,
  zoom,
  scoreStatus,
  onStatus,
  onClickBar,
  onPickStartBar,
  onLoopBar,
  sheets,
}: {
  title: string;
  scoreState: PieceScoreState;
  playbackState: PiecePlaybackState;
  waitState: WaitSessionState;
  rhythmState: RhythmSessionState;
  planState: PiecePlanState;
  format: PieceFormat;
  step: Step | null;
  rhythmMode: boolean;
  zoom: number;
  scoreStatus: ScoreStatus;
  onStatus: (status: ScoreStatus) => void;
  onClickBar: (measure: number, shift: boolean) => void;
  onPickStartBar: (measure: number) => void;
  onLoopBar: (measure: number) => void;
  sheets: ReactNode;
}) {
  const t = useT();
  const { shown, score, hands, loop, playedBars } = scoreState;
  const { playback, playbackView, listening, playbackMeasures, playbackFrom } = playbackState;
  const { wait, run, revealedBars, promptNotes } = waitState;
  const { inTime } = rhythmState;
  const { weakBars, heat, barFormat } = planState;

  return (
    <div className="piece-stage">
      <ScoreView
        xml={shown.xml}
        score={score}
        title={title}
        step={step}
        pressed={
          playback
            ? (playbackView?.pressed ?? NO_KEYS)
            : listening || rhythmMode
              ? NO_KEYS
              : (wait?.pressed ?? NO_KEYS)
        }
        cursorWrong={(playbackView?.wrong.length ?? 0) > 0}
        hiddenBars={playback ? undefined : run.memory?.hidden}
        revealedBars={revealedBars}
        revealedNotes={promptNotes ?? NO_NOTES}
        hands={playback ? playback.source.settings.hands : hands}
        onStatus={onStatus}
        zoom={zoom}
        behind={
          playback
            ? playback.source.settings.loop
              ? (boxes) => <LoopBand loop={playback.source.settings.loop!} boxes={boxes} />
              : undefined
            : loop || weakBars
              ? (boxes) => (
                  <>
                    {loop && <LoopBand loop={loop} boxes={boxes} />}
                    {weakBars && <BarTints cells={heat.cells} boxes={boxes} format={barFormat} />}
                  </>
                )
              : undefined
        }
        above={
          playback
            ? (boxes) => (
                <ScoreBarTargets
                  measures={playbackMeasures}
                  boxes={boxes}
                  label={(m) => t('pieces.bar.playFrom', { bar: format.barNumber(m) })}
                  onBarClick={(m) => playbackFrom(m)}
                />
              )
            : weakBars || run.memory || !inTime
              ? (boxes) => (
                  <>
                    {run.memory && (
                      <HiddenBarNumbers
                        hidden={shownHidden(run.memory.hidden, revealedBars)}
                        boxes={boxes}
                        format={format}
                      />
                    )}
                    {weakBars ? (
                      <BarTargets
                        cells={heat.cells}
                        boxes={boxes}
                        format={barFormat}
                        onBarClick={inTime ? undefined : onClickBar}
                        onStartBar={inTime ? undefined : onPickStartBar}
                        onLoopBar={inTime ? undefined : onLoopBar}
                      />
                    ) : (
                      !inTime && (
                        <ScoreBarTargets
                          measures={playedBars}
                          boxes={boxes}
                          label={(m) => t('pieces.bar.startFrom', { bar: format.barNumber(m) })}
                          hint={t('pieces.bar.hint')}
                          onBarClick={onClickBar}
                        />
                      )
                    )}
                  </>
                )
              : undefined
        }
      />
      {scoreStatus.state !== 'ready' && (
        <div className="piece-overlay" role="status">
          <p className={scoreStatus.state === 'failed' ? 'piece-error' : 'muted'}>
            {scoreStatus.state === 'loading'
              ? t('pieces.preparing')
              : scoreStatus.reason === 'engine'
                ? t('pieces.engineFailed')
                : t('pieces.renderFailed')}
          </p>
        </div>
      )}
      {sheets}
    </div>
  );
}
