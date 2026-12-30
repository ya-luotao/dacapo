import { useId } from 'react';
import {
  CHORD_STYLES,
  DIRECTION_SETTINGS,
  levelsOf,
  type EarLevel,
  type EarLevelId,
} from '../../core/earItems.ts';
import {
  ANSWER_MODES,
  ECHO_SESSION_LENGTHS,
  type EarLevelProgress,
} from '../../core/earSession.ts';
import { RHYTHM_EAR_LEVEL_IDS } from '../../core/rhythmEar.ts';
import { SESSION_LENGTHS } from '../../core/session.ts';
import { isTuneId } from '../../core/tuneList.ts';
import { getTune, tuneKey } from '../../core/tunes.ts';
import { useT } from '../../i18n/index.ts';
import { PracticeMeter } from '../PracticeMeter.tsx';
import { useReadFormat } from '../read/format.ts';
import { Segmented } from '../Segmented.tsx';
import { useEarFormat } from './format.ts';
import { EAR_PAGE_FAMILIES, TUNE_KEYS, type EarPrefs } from './prefs.ts';
import { RhythmEarLevels, RhythmEarOptions, type RhythmEarSetupProps } from './RhythmEarSetup.tsx';
import { useRhythmFormat } from '../read/rhythmFormat.ts';
import { NotYet } from '../NotYet.tsx';
import { LevelRule } from '../LevelRule.tsx';
import { CopyPracticeLink } from '../CopyPracticeLink.tsx';
import { levelStartPath } from '../startParams.ts';

interface EarSetupProps {
  prefs: EarPrefs;
  level: EarLevelId;
  progress: ReadonlyMap<EarLevelId, EarLevelProgress>;
  suggested: EarLevelId;
  onPrefs: (prefs: Partial<EarPrefs>) => void;
  onLevel: (level: EarLevelId) => void;
  onStart: (level?: EarLevelId) => void;
  /** No sound to play the prompts with. */
  startDisabled?: boolean;
  /** Rhythm (dictation): its own levels and settings. */
  rhythm: RhythmEarSetupProps;
}

export function EarSetup({
  prefs,
  level,
  progress,
  suggested,
  onPrefs,
  onLevel,
  onStart,
  startDisabled = false,
  rhythm,
}: EarSetupProps) {
  const t = useT();
  const format = useEarFormat();
  const rhythmFormat = useRhythmFormat();
  const id = useId();
  const echo = prefs.family === 'echo';
  const cadence = prefs.family === 'cadence';
  const tune = prefs.family === 'tune';
  const family = prefs.family === 'rhythmEar' ? null : prefs.family;
  // The key of the tune chosen, as its lead sheet is written.
  const ownKey = isTuneId(level) ? tuneKey(getTune(level), 0) : null;
  const mastered =
    family === null
      ? {
          done: RHYTHM_EAR_LEVEL_IDS.filter((lid) => rhythm.progress.get(lid)?.mastered).length,
          total: RHYTHM_EAR_LEVEL_IDS.length,
        }
      : (() => {
          const levels = levelsOf(family);
          return {
            done: levels.filter((l) => progress.get(l.id)?.mastered).length,
            total: levels.length,
          };
        })();

  return (
    <form
      className="read-setup ear-setup"
      onSubmit={(e) => {
        e.preventDefault();
        onStart();
      }}
    >
      <div className="ear-choose">
        <Segmented
          legend={t('ear.family')}
          name={`${id}-family`}
          className="ear-family"
          options={EAR_PAGE_FAMILIES.map((family) => ({
            value: family,
            label: t(`ear.family.${family}`),
          }))}
          value={prefs.family}
          onChange={(family) => onPrefs({ family })}
        />
        <p className="muted setup-mastered-count">
          {t('setup.masteredCount', mastered)}
          <PracticeMeter {...mastered} />
        </p>

        {family === null ? (
          <RhythmEarLevels
            {...rhythm}
            onStart={rhythm.onStart ?? (() => onStart())}
            startDisabled={rhythm.startDisabled ?? startDisabled}
          />
        ) : (
          <fieldset className="field" aria-describedby={`${id}-rule`}>
            <legend>{t(tune ? 'ear.tune' : 'ear.level')}</legend>
            <div className="levels">
              {levelsOf(family).map((l) => (
                <LevelOption
                  key={l.id}
                  name={`${id}-level`}
                  level={l}
                  checked={level === l.id}
                  suggested={suggested === l.id}
                  progress={progress.get(l.id)}
                  onChange={() => onLevel(l.id)}
                  onDoubleClick={() => {
                    onLevel(l.id);
                    if (!startDisabled) onStart(l.id);
                  }}
                />
              ))}
            </div>
            <LevelRule id={`${id}-rule`}>
              {t(
                echo
                  ? 'ear.level.rule.echo'
                  : cadence
                    ? 'ear.level.rule.cadence'
                    : tune
                      ? 'ear.level.rule.tune'
                      : 'ear.level.rule',
              )}
            </LevelRule>
          </fieldset>
        )}
      </div>

      {/* The session: beside the levels on a wide screen, as a card to start from. */}
      <div className="read-options">
        <p className="read-options-level" aria-hidden="true">
          <span className="level-id">{family === null ? rhythm.level : format.levelId(level)}</span>
          <span>
            {family === null ? rhythmFormat.levelName(rhythm.level) : format.levelName(level)}
          </span>
        </p>
        {/* A melody is only ever played back, a cadence only named: no choice of how to answer. */}
        {family === null ? (
          <RhythmEarOptions prefs={prefs} onPrefs={onPrefs} {...rhythm} />
        ) : tune ? (
          <>
            <p className="help ear-echo-help">{t('ear.tune.help')}</p>
            <Segmented
              legend={t('ear.tune.key')}
              name={`${id}-key`}
              options={TUNE_KEYS.map((key) => ({ value: key, label: t(`ear.tune.key.${key}`) }))}
              value={prefs.tuneKey}
              onChange={(tuneKey) => onPrefs({ tuneKey })}
              help={
                prefs.tuneKey === 'own' && ownKey
                  ? t('ear.tune.key.own.help', { key: format.key(ownKey.tonic, ownKey.scale) })
                  : t('ear.tune.key.other.help')
              }
            />
          </>
        ) : echo || cadence ? (
          <p className="help ear-echo-help">{t(echo ? 'ear.echo.help' : 'ear.cadence.help')}</p>
        ) : (
          <Segmented
            legend={t('ear.by')}
            name={`${id}-by`}
            options={ANSWER_MODES.map((by) => ({ value: by, label: t(`ear.by.${by}`) }))}
            value={prefs.by}
            onChange={(by) => onPrefs({ by })}
            help={t(`ear.by.${prefs.by}.help`)}
          />
        )}
        {prefs.family === 'interval' && (
          <Segmented
            className="ear-direction"
            legend={t('ear.direction')}
            name={`${id}-direction`}
            options={DIRECTION_SETTINGS.map((direction) => ({
              value: direction,
              label: t(`ear.direction.${direction}`),
            }))}
            value={prefs.direction}
            onChange={(direction) => onPrefs({ direction })}
          />
        )}
        {prefs.family === 'chord' && (
          <Segmented
            legend={t('ear.chordStyle')}
            name={`${id}-style`}
            options={CHORD_STYLES.map((style) => ({
              value: style,
              label: t(`ear.chordStyle.${style}`),
            }))}
            value={prefs.chordStyle}
            onChange={(chordStyle) => onPrefs({ chordStyle })}
          />
        )}
        {family === null || tune ? null : echo ? (
          <Segmented
            legend={t('ear.echoLength')}
            name={`${id}-length`}
            options={ECHO_SESSION_LENGTHS.map((length) => ({
              value: length,
              label: String(length),
            }))}
            value={prefs.echoLength}
            onChange={(echoLength) => onPrefs({ echoLength })}
          />
        ) : (
          <Segmented
            legend={t('ear.length')}
            name={`${id}-length`}
            options={SESSION_LENGTHS.map((length) => ({ value: length, label: String(length) }))}
            value={prefs.length}
            onChange={(length) => onPrefs({ length })}
          />
        )}

        <button type="submit" className="button button-primary read-start" disabled={startDisabled}>
          {t('read.start')}
        </button>
        <CopyPracticeLink
          path={levelStartPath('ear', {
            family: prefs.family,
            level: family === null ? rhythm.level : level,
          })}
        />
      </div>
    </form>
  );
}

interface LevelOptionProps {
  name: string;
  level: EarLevel;
  checked: boolean;
  suggested: boolean;
  progress: EarLevelProgress | undefined;
  onChange: () => void;
  onDoubleClick: () => void;
}

function LevelOption({
  name,
  level,
  checked,
  suggested,
  progress,
  onChange,
  onDoubleClick,
}: LevelOptionProps) {
  const t = useT();
  const read = useReadFormat();
  const format = useEarFormat();

  return (
    <label className={checked ? 'level is-checked' : 'level'} onDoubleClick={onDoubleClick}>
      <input type="radio" name={name} value={level.id} checked={checked} onChange={onChange} />
      <span className="level-id">{format.levelId(level.id)}</span>
      <span className="level-body">
        <span className="level-name">{format.levelName(level.id)}</span>
        <span className="level-range">{format.levelSize(level.id)}</span>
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
            format.levelStats(
              progress,
              read.percent(progress.accuracy),
              read.seconds(progress.medianMs),
            )
          ) : (
            <NotYet />
          )}
        </span>
      </span>
    </label>
  );
}
