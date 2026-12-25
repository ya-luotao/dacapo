import type { AdviceAction } from '../../core/advice.ts';
import type { analyzeExpression, Melody } from '../../core/expression.ts';
import type { PracticeMode } from '../../core/pieceRecords.ts';
import type { TakeState } from '../../core/takes.ts';
import { ExpressionPanel } from './ExpressionPanel.tsx';
import type { ExpressionAspect } from './expressionPrefs.ts';
import type { PieceFormat } from './format.ts';
import { givenNotes } from './record.ts';
import { CalibrationSheet } from './RhythmParts.tsx';
import { RhythmSummary } from './RhythmSummary.tsx';
import { RunSummary } from './RunSummary.tsx';
import { SaveTake } from './SaveTake.tsx';
import type { PlaybackSource, RunSettings } from './sessionScore.ts';
import type { PieceFeedbackState } from './usePieceFeedback.ts';
import type { PiecePlanState } from './usePiecePlan.ts';
import type { PieceScoreState } from './usePieceScore.ts';
import type { RhythmSessionState } from './useRhythmSession.ts';
import type { WaitSessionState } from './useWaitSession.ts';
import { WeakBarsTable } from './WeakBars.tsx';
import { YourRuns } from './YourRuns.tsx';

/**
 * Sheets laid over the score stage: Weak bars table, Wait/Memory run summary, Rhythm run summary,
 * Your runs history, and Latency calibration sheet.
 */
export function PieceSheets({
  pieceId,
  pieceTitle,
  scoreState,
  planState,
  waitState,
  rhythmState,
  feedback,
  format,
  tempo,
  playbackOpen,
  runsOpen,
  onCloseRuns,
  melody,
  aspects,
  onMelody,
  hasOutput,
  onRestart,
  onLoopWaitBar,
  onStartRhythm,
  onLoopRhythmBars,
  onHideRhythm,
  onLoopBars,
  onStartPlayback,
  onSaveRun,
  onAdvice,
  onCloseTable,
  onCloseCalibration,
}: {
  pieceId: string;
  pieceTitle: string;
  scoreState: PieceScoreState;
  planState: PiecePlanState;
  waitState: WaitSessionState;
  rhythmState: RhythmSessionState;
  feedback: PieceFeedbackState;
  format: PieceFormat;
  tempo: number;
  playbackOpen: boolean;
  runsOpen: boolean;
  onCloseRuns: () => void;
  melody: Melody;
  aspects: readonly ExpressionAspect[];
  onMelody: (next: Melody) => void;
  hasOutput: boolean;
  onRestart: () => void;
  onLoopWaitBar: (bar: number) => void;
  onStartRhythm: () => void;
  onLoopRhythmBars: (from: number, to: number) => void;
  onHideRhythm: () => void;
  onLoopBars: (from: number, to: number) => void;
  onStartPlayback: (source: PlaybackSource) => void;
  onSaveRun: (source: PlaybackSource, startedAt: number, sameNotes?: boolean) => boolean;
  onAdvice: (action: AdviceAction) => void;
  onCloseTable: () => void;
  onCloseCalibration: () => void;
}) {
  const { checksum, leftHand, hands, repeats, loop, transpose, keyboard, scoreIn, scoreTerms } =
    scoreState;
  const { keysOfPast, barFormat, heat, weakBars, table } = planState;
  const { run, summary, prompts } = waitState;
  const {
    rhythm,
    rhythmSummary,
    rhythmSettings,
    calibration,
    setCalibration,
    setCalibrating,
    setLatency,
  } = rhythmState;
  const { waitExpression, rhythmExpression, touchCalibrated, advice, played } = feedback;
  const reviewLine = played?.after.review;

  const expressionPanel = (
    analysis: ReturnType<typeof analyzeExpression> | null,
    settings: RunSettings,
    take: TakeState | null,
    mode: PracticeMode,
  ) =>
    analysis &&
    aspects.length > 0 && (
      <ExpressionPanel
        analysis={analysis}
        format={format}
        hands={settings.hands}
        melody={melody}
        aspects={aspects}
        touchCalibrated={touchCalibrated}
        onMelody={onMelody}
        onLoopBars={onLoopBars}
        footer={
          import.meta.env.DEV &&
          take && (
            <SaveTake
              run={{
                pieceId,
                checksum,
                title: pieceTitle,
                mode,
                hands: settings.hands,
                repeats: settings.repeats,
                loop: settings.loop,
                tempo: settings.tempo,
                latency: settings.latency,
                ...(leftHand !== 'written' && { leftHand }),
                ...(settings.transpose !== 0 && { transpose: settings.transpose }),
                startedAt: take.startedAt,
                events: take.events.map((e) => [...e]),
              }}
            />
          )
        }
      />
    );

  return (
    <>
      {table && weakBars && !summary && !rhythmSummary && !runsOpen && (
        <WeakBarsTable cells={heat.cells} format={barFormat} onClose={onCloseTable} />
      )}
      <div className="piece-sheets" hidden={playbackOpen}>
        {summary && !runsOpen && (
          <RunSummary
            summary={summary}
            given={givenNotes(run.records)}
            prompts={prompts}
            looped={run.ended}
            format={format}
            onAgain={onRestart}
            onLoopBar={onLoopWaitBar}
            advice={advice}
            review={reviewLine}
            onAdvice={onAdvice}
            markings={scoreTerms}
            expression={expressionPanel(
              waitExpression,
              { hands, repeats, loop, tempo, latency: 0, transpose, keys: keyboard },
              run.take,
              'wait',
            )}
            onPlayBack={
              run.take && hasOutput
                ? () =>
                    onStartPlayback({
                      events: run.take!.events,
                      mode: 'wait',
                      settings: {
                        hands,
                        repeats,
                        loop,
                        tempo,
                        latency: 0,
                        transpose,
                        keys: keyboard,
                      },
                      startedAt: null,
                    })
                : undefined
            }
            onSaveMidi={
              run.take
                ? () =>
                    onSaveRun(
                      {
                        events: run.take!.events,
                        mode: 'wait',
                        settings: {
                          hands,
                          repeats,
                          loop,
                          tempo,
                          latency: 0,
                          transpose,
                          keys: keyboard,
                        },
                        startedAt: null,
                      },
                      run.take!.startedAt,
                    )
                : undefined
            }
          />
        )}
        {rhythmSummary && !calibration && !runsOpen && (
          <RhythmSummary
            summary={rhythmSummary}
            given={givenNotes(rhythm.records)}
            done={rhythm.end === 'done'}
            looped={loop !== null}
            format={format}
            onAgain={onStartRhythm}
            onLoopBars={onLoopRhythmBars}
            onClose={onHideRhythm}
            advice={advice}
            review={reviewLine}
            onAdvice={onAdvice}
            markings={scoreTerms}
            expression={
              rhythmSettings &&
              expressionPanel(rhythmExpression, rhythmSettings, rhythm.take, 'rhythm')
            }
            onPlayBack={
              rhythm.take && rhythmSettings && hasOutput
                ? () =>
                    onStartPlayback({
                      events: rhythm.take!.events,
                      mode: 'rhythm',
                      settings: rhythmSettings,
                      startedAt: null,
                    })
                : undefined
            }
            onSaveMidi={
              rhythm.take && rhythmSettings
                ? () =>
                    onSaveRun(
                      {
                        events: rhythm.take!.events,
                        mode: 'rhythm',
                        settings: rhythmSettings,
                        startedAt: null,
                      },
                      rhythm.take!.startedAt,
                    )
                : undefined
            }
          />
        )}
        {runsOpen && (
          <YourRuns
            pieceId={pieceId}
            checksum={checksum}
            leftHand={leftHand}
            scoreIn={scoreIn}
            keysOf={keysOfPast}
            format={format}
            melody={melody}
            aspects={aspects}
            onMelody={onMelody}
            onLoopBars={onLoopBars}
            onPlayBack={
              hasOutput
                ? (session, take) =>
                    onStartPlayback({
                      events: take.events,
                      mode: session.mode === 'rhythm' ? 'rhythm' : 'wait',
                      settings: {
                        hands: session.hands,
                        repeats: session.repeats,
                        loop: session.loop,
                        tempo: session.tempo,
                        latency: take.latency,
                        transpose: session.transpose ?? 0,
                        keys: keysOfPast(session, take.events),
                      },
                      startedAt: session.startedAt,
                    })
                : undefined
            }
            onSaveMidi={(session, take) =>
              onSaveRun(
                {
                  events: take.events,
                  mode: session.mode === 'rhythm' ? 'rhythm' : 'wait',
                  settings: {
                    hands: session.hands,
                    repeats: session.repeats,
                    loop: session.loop,
                    tempo: session.tempo,
                    latency: take.latency,
                    transpose: session.transpose ?? 0,
                    keys: null,
                  },
                  startedAt: session.startedAt,
                },
                take.startedAt,
                take.sameNotes,
              )
            }
            onClose={onCloseRuns}
          />
        )}
      </div>
      {calibration && (
        <CalibrationSheet
          offer={calibration === 'offer'}
          onCalibrate={() => setCalibration('open')}
          onStart={onStartRhythm}
          onRunning={setCalibrating}
          onChange={setLatency}
          onClose={onCloseCalibration}
        />
      )}
    </>
  );
}
