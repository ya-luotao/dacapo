import { useId, type ReactNode } from 'react';
import type { PracticeMode } from '../../core/pieceRecords.ts';
import { useT } from '../../i18n/index.ts';
import type { PieceFormat } from './format.ts';
import { TEMPOS } from './prefs.ts';
import { HAND_CHOICES, MODES } from './sessionScore.ts';
import type { PiecePlanState } from './usePiecePlan.ts';
import type { PieceScoreState } from './usePieceScore.ts';

/**
 * The primary controls toolbar above the score: practice mode, hands, bar loop, tempo,
 * quick toggles (Plan, Weak bars, Keys), and the Options popover slot.
 */
export function PieceToolbar({
  controlsId,
  hidden,
  mode,
  onMode,
  scoreState,
  planState,
  format,
  tempo,
  reached,
  bpm,
  onTempo,
  showKeys,
  onShowKeys,
  onClearLoop,
  onSettle,
  options,
}: {
  controlsId: string;
  hidden: boolean;
  mode: PracticeMode;
  onMode: (next: PracticeMode) => void;
  scoreState: PieceScoreState;
  planState: PiecePlanState;
  format: PieceFormat;
  tempo: number;
  reached: number | null;
  bpm: number;
  onTempo: (next: number) => void;
  showKeys: boolean;
  onShowKeys: (next: boolean) => void;
  onClearLoop: () => void;
  onSettle: () => void;
  options: ReactNode;
}) {
  const t = useT();
  const id = useId();
  const { hands, playable, setHands, loop, setLoop, playedBars } = scoreState;
  const { planAvailable, planShown, setPlanShown, weakAvailable, weakBars, setWeakBars } =
    planState;

  return (
    <div
      className="piece-controls"
      id={controlsId}
      role="group"
      aria-label={t('pieces.controls')}
      hidden={hidden}
    >
      <fieldset className="piece-control piece-mode" aria-describedby={`${id}-mode`}>
        <legend className="visually-hidden">{t('pieces.mode')}</legend>
        <div className="segmented is-compact">
          {MODES.map((choice) => (
            <label key={choice}>
              <input
                type="radio"
                name={`${id}-mode`}
                value={choice}
                checked={mode === choice}
                onChange={() => onMode(choice)}
              />
              <span>{t(`pieces.mode.${choice}`)}</span>
            </label>
          ))}
        </div>
        <span id={`${id}-mode`} className="visually-hidden">
          {t('pieces.mode.help')}
        </span>
      </fieldset>

      <fieldset className="piece-control">
        <legend className="visually-hidden">{t('pieces.hand')}</legend>
        <div className="segmented is-compact">
          {HAND_CHOICES.map((choice) => (
            <label key={choice} title={playable[choice] ? undefined : t('pieces.hand.none')}>
              <input
                type="radio"
                name={`${id}-hands`}
                value={choice}
                checked={hands === choice}
                disabled={!playable[choice]}
                onChange={() => setHands(choice)}
              />
              <span>{t(`pieces.hand.${choice}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="piece-control">
        <span className="piece-control-label" aria-hidden="true">
          {t('pieces.loop')}
        </span>
        <select
          className="is-compact"
          aria-label={t('pieces.loop.from')}
          value={loop?.from ?? ''}
          onChange={(e) => {
            const from = e.target.value === '' ? null : Number(e.target.value);
            setLoop(from === null ? null : { from, to: Math.max(from, loop?.to ?? from) });
            onSettle();
          }}
        >
          <option value="">{t('pieces.loop.off')}</option>
          {playedBars.map((index) => (
            <option key={index} value={index}>
              {format.barNumber(index)}
            </option>
          ))}
        </select>
        <span aria-hidden="true">–</span>
        <select
          className="is-compact"
          aria-label={t('pieces.loop.to')}
          value={loop?.to ?? ''}
          disabled={!loop}
          onChange={(e) => {
            if (loop) setLoop({ from: loop.from, to: Number(e.target.value) });
            onSettle();
          }}
        >
          {!loop && <option value="">–</option>}
          {playedBars
            .filter((index) => !loop || index >= loop.from)
            .map((index) => (
              <option key={index} value={index}>
                {format.barNumber(index)}
              </option>
            ))}
        </select>
        {loop && (
          <button
            type="button"
            className="button-icon"
            aria-label={t('pieces.loop.clear')}
            title={t('pieces.loop.clear')}
            onClick={onClearLoop}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        )}
      </div>

      <label className="piece-control">
        <span className="piece-control-label">{t('pieces.tempo')}</span>
        <select
          className="is-compact"
          aria-label={t('pieces.tempo.label')}
          aria-describedby={`${id}-bpm`}
          value={tempo}
          onChange={(e) => {
            onTempo(Number(e.target.value));
            onSettle();
          }}
        >
          {TEMPOS.map((percent) => (
            <option key={percent} value={percent}>
              {percent === reached
                ? t('pieces.tempo.reached', { tempo: t('pieces.tempo.percent', { percent }) })
                : t('pieces.tempo.percent', { percent })}
            </option>
          ))}
        </select>
        <span id={`${id}-bpm`} className="piece-bpm">
          {t('pieces.tempo.bpm', { bpm })}
        </span>
      </label>

      <div className="piece-quick-toggles">
        {planAvailable && (
          <button
            type="button"
            className="button is-compact piece-quick-toggle"
            aria-pressed={planShown}
            onClick={() => {
              setPlanShown(!planShown);
              onSettle();
            }}
          >
            {t('pieces.plan')}
          </button>
        )}
        {weakAvailable && (
          <button
            type="button"
            className="button is-compact piece-quick-toggle"
            aria-pressed={weakBars}
            onClick={() => {
              setWeakBars(!weakBars);
              onSettle();
            }}
          >
            {t('pieces.weak')}
          </button>
        )}
        <button
          type="button"
          className="button is-compact piece-quick-toggle"
          aria-pressed={showKeys}
          onClick={() => {
            onShowKeys(!showKeys);
            onSettle();
          }}
        >
          {t('pieces.keys.short')}
        </button>
      </div>

      {options}
    </div>
  );
}
