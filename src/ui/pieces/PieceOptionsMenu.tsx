import { useEffect, useId, type RefObject } from 'react';
import type { LeftHandChoice } from '../../core/leadSheet.ts';
import type { MemoryStage } from '../../core/memory.ts';
import type { TrillStart } from '../../core/ornaments.ts';
import type { RepeatMode } from '../../core/repeats.ts';
import { transposedKey, TRANSPOSITIONS } from '../../core/transpose.ts';
import { useT } from '../../i18n/index.ts';
import { TermStrip } from '../learn/TermLinks.tsx';
import { EXPRESSION_ASPECTS, type ExpressionAspect } from './expressionPrefs.ts';
import type { PieceFormat } from './format.ts';
import { shiftText, useKeyName } from './keyFormat.ts';
import { MemoryStageSelect } from './MemoryParts.tsx';
import type { usePieceReview } from './review.ts';
import { CLICK_MODES } from './rhythmPrefs.ts';
import type { PiecePlanState } from './usePiecePlan.ts';
import type { PieceScoreState } from './usePieceScore.ts';
import type { RhythmSessionState } from './useRhythmSession.ts';

/**
 * The Options popover inside the piece controls bar: Score, Sound, and History settings groups.
 */
export function PieceOptionsMenu({
  optionsRef,
  scoreState,
  planState,
  rhythmState,
  format,
  memoryMode,
  stage,
  onStage,
  onTranspose,
  onLeftHand,
  onRepeats,
  trillStart,
  onTrillStart,
  showKeys,
  onShowKeys,
  aspects,
  onAspect,
  rhythmMode,
  accompany,
  hasOutput,
  onAccompany,
  reviewOut,
  review,
  onReviewToggle,
  onOpenRuns,
}: {
  optionsRef: RefObject<HTMLDetailsElement | null>;
  scoreState: PieceScoreState;
  planState: PiecePlanState;
  rhythmState: RhythmSessionState;
  format: PieceFormat;
  memoryMode: boolean;
  stage: MemoryStage;
  onStage: (stage: MemoryStage) => void;
  onTranspose: (semitones: number) => void;
  onLeftHand: (choice: LeftHandChoice) => void;
  onRepeats: (choice: RepeatMode) => void;
  trillStart: TrillStart;
  onTrillStart: (choice: TrillStart) => void;
  showKeys: boolean;
  onShowKeys: (next: boolean) => void;
  aspects: readonly ExpressionAspect[];
  onAspect: (aspect: ExpressionAspect, on: boolean) => void;
  rhythmMode: boolean;
  accompany: boolean;
  hasOutput: boolean;
  onAccompany: (next: boolean) => void;
  reviewOut: boolean;
  review: ReturnType<typeof usePieceReview>;
  onReviewToggle: (inReview: boolean) => void;
  onOpenRuns: () => void;
}) {
  const t = useT();
  const keyName = useKeyName();
  const id = useId();
  const {
    canTranspose,
    transpose,
    writtenKey,
    patterns,
    leftHand,
    startBar,
    setStartBar,
    playedBars,
    hasRepeats,
    repeats,
    hasTrill,
    hands,
    scoreTerms,
  } = scoreState;
  const { weakBars, setWeakBars, planShown, setPlanShown } = planState;
  const { clickMode, setClickMode, volume, setVolume, latency, inTime, setCalibration } =
    rhythmState;
  const showSoundGroup = hands !== 'both' || rhythmMode;

  // The options panel closes on Escape and on a click elsewhere.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = optionsRef.current;
      if (el?.open && !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [optionsRef]);

  return (
    <details
      className="piece-options"
      ref={optionsRef}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && optionsRef.current?.open) {
          e.preventDefault();
          optionsRef.current.open = false;
          optionsRef.current.querySelector('summary')?.focus();
        }
      }}
    >
      <summary className="button is-compact">{t('pieces.options')}</summary>
      <div className="piece-options-panel">
        <div className="piece-options-group">
          <p className="piece-options-heading">{t('pieces.options.group.score')}</p>
          {memoryMode && <MemoryStageSelect stage={stage} onChange={onStage} />}

          {canTranspose && (
            <label className="piece-option">
              <span className="piece-control-label">{t('pieces.key')}</span>
              <select
                className="is-compact"
                aria-describedby={`${id}-key`}
                value={transpose}
                onChange={(e) => onTranspose(Number(e.target.value))}
              >
                {[...TRANSPOSITIONS].reverse().map((n) => {
                  const key = keyName(transposedKey(writtenKey, n));
                  return (
                    <option key={n} value={n}>
                      {n === 0
                        ? t('pieces.key.written', { key })
                        : t('pieces.key.moved', { key, shift: shiftText(n) })}
                    </option>
                  );
                })}
              </select>
              <span id={`${id}-key`} className="visually-hidden">
                {t('pieces.key.help')}
              </span>
            </label>
          )}

          {patterns.length > 0 && (
            <label className="piece-option">
              <span className="piece-control-label">{t('pieces.leftHand')}</span>
              <select
                className="is-compact"
                aria-describedby={`${id}-lefthand`}
                value={leftHand}
                onChange={(e) => onLeftHand(e.target.value as LeftHandChoice)}
              >
                <option value="written">{t('pieces.leftHand.written')}</option>
                <optgroup label={t('pieces.leftHand.symbols')}>
                  {patterns.map((pattern) => (
                    <option key={pattern} value={pattern}>
                      {t(`harmony.pattern.${pattern}`)}
                    </option>
                  ))}
                </optgroup>
              </select>
              <span id={`${id}-lefthand`} className="visually-hidden">
                {t('pieces.leftHand.help')}
              </span>
            </label>
          )}

          <label className="piece-option">
            <span className="piece-control-label">{t('pieces.start')}</span>
            <select
              className="is-compact"
              aria-label={t('pieces.start.label')}
              value={startBar}
              onChange={(e) => setStartBar(Number(e.target.value))}
            >
              {playedBars.map((index) => (
                <option key={index} value={index}>
                  {format.barNumber(index)}
                </option>
              ))}
            </select>
          </label>

          {hasRepeats && (
            <fieldset className="piece-option">
              <legend className="visually-hidden">{t('pieces.repeats')}</legend>
              <span className="piece-control-label" aria-hidden="true">
                {t('pieces.repeats')}
              </span>
              <div className="segmented is-compact">
                {(['play', 'skip'] as const).map((choice) => (
                  <label key={choice}>
                    <input
                      type="radio"
                      name={`${id}-repeats`}
                      value={choice}
                      checked={repeats === choice}
                      onChange={() => onRepeats(choice)}
                    />
                    <span>{t(`pieces.repeats.${choice}`)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {hasTrill && (
            <fieldset className="piece-option">
              <legend className="visually-hidden">{t('pieces.trillStart')}</legend>
              <span className="piece-control-label" aria-hidden="true">
                {t('pieces.trillStart')}
              </span>
              <div className="segmented is-compact">
                {(['principal', 'upper'] as const).map((choice) => (
                  <label key={choice}>
                    <input
                      type="radio"
                      name={`${id}-trill`}
                      value={choice}
                      checked={trillStart === choice}
                      onChange={() => onTrillStart(choice)}
                    />
                    <span>{t(`pieces.trillStart.${choice}`)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="piece-option-checks">
            <label className="check">
              <input
                type="checkbox"
                checked={showKeys}
                onChange={(e) => onShowKeys(e.target.checked)}
                aria-describedby={`${id}-keys`}
              />
              <span>{t('pieces.showKeys')}</span>
            </label>
            <span id={`${id}-keys`} className="visually-hidden">
              {t('pieces.showKeys.help')}
            </span>
            <label className="check">
              <input
                type="checkbox"
                checked={weakBars}
                onChange={(e) => setWeakBars(e.target.checked)}
                aria-describedby={`${id}-weak`}
              />
              <span>{t('pieces.weak')}</span>
            </label>
            <span id={`${id}-weak`} className="visually-hidden">
              {t('pieces.weak.help')}
            </span>
            <label className="check">
              <input
                type="checkbox"
                checked={planShown}
                onChange={(e) => setPlanShown(e.target.checked)}
                aria-describedby={`${id}-plan`}
              />
              <span>{t('pieces.plan')}</span>
            </label>
            <span id={`${id}-plan`} className="visually-hidden">
              {t('pieces.plan.help')}
            </span>
            {EXPRESSION_ASPECTS.map((aspect) => (
              <label key={aspect} className="check">
                <input
                  type="checkbox"
                  checked={aspects.includes(aspect)}
                  onChange={(e) => onAspect(aspect, e.target.checked)}
                  aria-describedby={`${id}-judge`}
                />
                <span>{t(`pieces.expression.judge.${aspect}`)}</span>
              </label>
            ))}
            <span id={`${id}-judge`} className="visually-hidden">
              {t('pieces.expression.judge.help')}
            </span>
          </div>
          <TermStrip slugs={scoreTerms} className="piece-options-terms" />
        </div>

        {showSoundGroup && (
          <div className="piece-options-group">
            <p className="piece-options-heading">{t('pieces.options.group.sound')}</p>
            {hands !== 'both' && (
              <div className="piece-option-checks">
                <label className="check">
                  <input
                    type="checkbox"
                    checked={accompany && hasOutput}
                    disabled={!hasOutput}
                    onChange={(e) => onAccompany(e.target.checked)}
                    aria-describedby={`${id}-accompany`}
                  />
                  <span>{t('pieces.accompany')}</span>
                </label>
                <span id={`${id}-accompany`} className="visually-hidden">
                  {t('pieces.accompany.help')}
                </span>
              </div>
            )}

            {rhythmMode && (
              <fieldset className="piece-option">
                <legend className="visually-hidden">{t('pieces.click')}</legend>
                <span className="piece-control-label" aria-hidden="true">
                  {t('pieces.click')}
                </span>
                <div className="segmented is-compact">
                  {CLICK_MODES.map((choice) => (
                    <label key={choice}>
                      <input
                        type="radio"
                        name={`${id}-click`}
                        value={choice}
                        checked={clickMode === choice}
                        onChange={() => setClickMode(choice)}
                      />
                      <span>{t(`pieces.click.${choice}`)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {rhythmMode && (
              <label className="piece-option">
                <span className="piece-control-label">{t('pieces.click.volume')}</span>
                <input
                  type="range"
                  className="piece-volume"
                  min={0}
                  max={100}
                  step={5}
                  value={volume}
                  disabled={clickMode === 'off'}
                  onChange={(e) => setVolume(Number(e.target.value))}
                />
              </label>
            )}

            {rhythmMode && (
              <p className="piece-option piece-latency">
                <span>
                  {latency ? t('pieces.latency', { ms: latency.offset }) : t('pieces.latency.none')}
                </span>
                <button
                  type="button"
                  className="button is-compact"
                  disabled={inTime}
                  onClick={() => {
                    if (optionsRef.current) optionsRef.current.open = false;
                    setCalibration('open');
                  }}
                >
                  {t('pieces.latency.calibrate')}
                </button>
              </p>
            )}
          </div>
        )}

        <div className="piece-options-group">
          <p className="piece-options-heading">{t('pieces.options.group.history')}</p>
          <p className="piece-option piece-review-option">
            <label className="check">
              <input
                type="checkbox"
                checked={!reviewOut}
                onChange={(e) => onReviewToggle(e.target.checked)}
                aria-describedby={`${id}-review`}
              />
              <span>{t('pieces.review.option')}</span>
            </label>
            <span id={`${id}-review`} className="muted">
              {reviewOut
                ? t('pieces.review.out.help')
                : !review
                  ? t('pieces.review.none')
                  : review.status.isDue
                    ? t('pieces.review.due.help')
                    : t('pieces.review.next.date', {
                        date: format.date(Date.parse(`${review.schedule.due}T12:00:00`)),
                      })}
            </span>
          </p>

          <p className="piece-option">
            <button
              type="button"
              className="button is-compact"
              disabled={inTime}
              onClick={() => {
                if (optionsRef.current) optionsRef.current.open = false;
                onOpenRuns();
              }}
            >
              {t('pieces.runs')}
            </button>
          </p>
        </div>
      </div>
    </details>
  );
}
