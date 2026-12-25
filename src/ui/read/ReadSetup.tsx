import { useId } from 'react';
import { canDraw, FEW_NOTES, notesOnKeys } from '../../core/instrument.ts';
import { LEVELS, type Level, type LevelId } from '../../core/levels.ts';
import { MASTERY_WINDOW, type LevelProgress } from '../../core/mastery.ts';
import { SESSION_LENGTHS, type SessionLength } from '../../core/session.ts';
import { useT } from '../../i18n/index.ts';
import { useInstrumentKeys } from '../instrument.ts';
import { useHintWords, useNoteNames } from '../noteNames.ts';
import { useReadFormat } from './format.ts';
import { NotYet } from '../NotYet.tsx';
import { LevelRule } from '../LevelRule.tsx';
import { CopyPracticeLink } from '../CopyPracticeLink.tsx';
import { levelStartPath } from '../startParams.ts';

interface ReadSetupProps {
  level: LevelId;
  length: SessionLength;
  hint: boolean;
  progress: ReadonlyMap<LevelId, LevelProgress>;
  suggested: LevelId;
  onLevel: (level: LevelId) => void;
  onLength: (length: SessionLength) => void;
  onHint: (hint: boolean) => void;
  onStart: (level?: LevelId) => void;
}

export function ReadSetup(props: ReadSetupProps) {
  const t = useT();
  const hint = useHintWords();
  const id = useId();
  // The cards the player's keyboard has (docs/PERSONAL.md, "The instrument's keys"): with none
  // of the level's notes on it there is no card to draw.
  const keys = useInstrumentKeys();
  const playable = canDraw(notesOnKeys(LEVELS.find((l) => l.id === props.level)!.notes, keys));

  return (
    <form
      className="read-setup"
      onSubmit={(e) => {
        e.preventDefault();
        props.onStart();
      }}
    >
      <fieldset className="field" aria-describedby={`${id}-rule`}>
        <legend>{t('read.level')}</legend>
        <div className="levels">
          {LEVELS.map((level) => (
            <LevelOption
              key={level.id}
              name={`${id}-level`}
              level={level}
              onKeys={notesOnKeys(level.notes, keys).length}
              checked={props.level === level.id}
              suggested={props.suggested === level.id}
              progress={props.progress.get(level.id)}
              onChange={() => props.onLevel(level.id)}
              onDoubleClick={() => {
                props.onLevel(level.id);
                if (canDraw(notesOnKeys(level.notes, keys))) props.onStart(level.id);
              }}
            />
          ))}
        </div>
        <LevelRule id={`${id}-rule`}>{t('read.level.rule')}</LevelRule>
      </fieldset>

      {/* The session: beside the levels on a wide screen, as a card to start from. */}
      <div className="read-options">
        <p className="read-options-level" aria-hidden="true">
          <span className="level-id">{props.level}</span>
          <span>{t(`read.level.${props.level}`)}</span>
        </p>
        <fieldset className="field">
          <legend>{t('read.length')}</legend>
          <div className="segmented">
            {SESSION_LENGTHS.map((length) => (
              <label key={length}>
                <input
                  type="radio"
                  name={`${id}-length`}
                  value={length}
                  checked={props.length === length}
                  onChange={() => props.onLength(length)}
                />
                <span>{length}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label className="check">
            <input
              type="checkbox"
              checked={props.hint}
              onChange={(e) => props.onHint(e.target.checked)}
              aria-describedby={`${id}-hint`}
            />
            <span>{t(hint.toggle)}</span>
          </label>
          <p id={`${id}-hint`} className="help">
            {t('read.hint.help')}
          </p>
        </div>

        <button type="submit" className="button button-primary read-start" disabled={!playable}>
          {t('read.start')}
        </button>
        <CopyPracticeLink path={levelStartPath('read', { family: 'notes', level: props.level })} />
      </div>
    </form>
  );
}

interface LevelOptionProps {
  name: string;
  level: Level;
  /** How many of its notes the player's keyboard has. */
  onKeys: number;
  checked: boolean;
  suggested: boolean;
  progress: LevelProgress | undefined;
  onChange: () => void;
  onDoubleClick: () => void;
}

function LevelOption({
  name,
  level,
  onKeys,
  checked,
  suggested,
  progress,
  onChange,
  onDoubleClick,
}: LevelOptionProps) {
  const t = useT();
  const format = useReadFormat();
  const { formatPitch } = useNoteNames();
  const staves =
    level.clefs.length === 2 ? t('read.level.both') : t(`read.level.${level.clefs[0]!}`);

  return (
    <label className={checked ? 'level is-checked' : 'level'} onDoubleClick={onDoubleClick}>
      <input type="radio" name={name} value={level.id} checked={checked} onChange={onChange} />
      <span className="level-id">{level.id}</span>
      <span className="level-body">
        <span className="level-name">{t(`read.level.${level.id}`)}</span>
        <span className="level-range">
          {t('read.level.range', { low: formatPitch(level.low), high: formatPitch(level.high) })} ·{' '}
          {staves}
        </span>
        {/* A level left with fewer than five notes on the player's keyboard says so. */}
        {onKeys < level.notes.length && onKeys < FEW_NOTES && (
          <span className="level-keys">
            {onKeys === 0
              ? t('read.level.keys.none')
              : onKeys === 1
                ? t('read.level.keys.one')
                : t('read.level.keys.other', { n: onKeys })}
          </span>
        )}
      </span>
      <span className="level-status">
        {progress?.mastered ? (
          <span className="badge is-mastered">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
            {t('read.level.mastered')}
          </span>
        ) : suggested ? (
          <span className="badge is-suggested">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5l4.5 4.5L6 12.5" />
            </svg>
            {t('read.level.suggested')}
          </span>
        ) : null}
        <span className="level-stats">
          {progress && progress.total > 0 ? (
            t('read.level.stats', {
              cards: progress.cards,
              window: MASTERY_WINDOW,
              accuracy: format.percent(progress.accuracy),
              median: format.seconds(progress.medianMs),
            })
          ) : (
            <NotYet />
          )}
        </span>
      </span>
    </label>
  );
}
