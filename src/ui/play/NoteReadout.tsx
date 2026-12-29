import { useMemo, useState } from 'react';
import { identifyChord, touchVelocity, velocityDynamic } from '../../core/chordDetect.ts';
import { formatSymbol } from '../../core/chordSymbols.ts';
import { symbolName } from '../../core/noteNames.ts';
import { useI18n } from '../../i18n/index.ts';
import type { HubState } from '../../input/index.ts';
import { SymbolText } from '../harmony/SymbolText.tsx';
import { useNoteNames } from '../noteNames.ts';

/** Held notes low to high, with live chord identification and touch velocity meter. */
export function NoteReadout({ held, lastChord }: Pick<HubState, 'held' | 'lastChord'>) {
  const { t, locale } = useI18n();
  const { midiName } = useNoteNames();
  const live = held.size > 0;
  const notes = useMemo(
    () => (live ? [...held.keys()].sort((a, b) => a - b) : lastChord),
    [held, lastChord, live],
  );
  const chord = useMemo(() => identifyChord(notes), [notes]);
  const liveVelocity = touchVelocity(held);
  const [lastVelocity, setLastVelocity] = useState<number | null>(null);
  if (liveVelocity !== null && liveVelocity !== lastVelocity) {
    setLastVelocity(liveVelocity);
  }
  const velocity = live ? liveVelocity : lastVelocity;
  const dynamic = velocity === null ? null : velocityDynamic(velocity);

  return (
    <div className="readout">
      <div className="readout-head">
        <span className="readout-label">
          {live || notes.length === 0 ? t('play.readout.label') : t('play.readout.last')}
        </span>
        {velocity !== null && dynamic !== null && (
          <span className={live ? 'readout-velocity is-live' : 'readout-velocity'}>
            <span className="readout-velocity-label">{t('play.readout.velocity')}</span>
            <span
              className="readout-velocity-meter"
              role="meter"
              aria-label={t('play.readout.velocity')}
              aria-valuemin={0}
              aria-valuemax={127}
              aria-valuenow={velocity}
              aria-valuetext={`${velocity} (${dynamic})`}
            >
              <span
                className="readout-velocity-fill"
                style={{ inlineSize: `${Math.round((velocity / 127) * 100)}%` }}
              />
            </span>
            <span className="readout-velocity-value" aria-hidden="true">
              {velocity}
            </span>
            <span className="readout-velocity-dyn" aria-hidden="true">
              {dynamic}
            </span>
          </span>
        )}
      </div>
      <div className="readout-main">
        <output className={live ? 'readout-notes is-live' : 'readout-notes'} aria-live="polite">
          {notes.length > 0
            ? notes.map((midi) => midiName(midi)).join(' ')
            : t('play.readout.empty')}
        </output>
        {chord && (
          <span
            className={live ? 'readout-chord is-live' : 'readout-chord'}
            aria-label={t('play.readout.chord', { chord: symbolName(formatSymbol(chord), locale) })}
          >
            <SymbolText symbol={chord} />
          </span>
        )}
      </div>
    </div>
  );
}
