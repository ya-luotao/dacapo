import { useCallback, useEffect, useId, useMemo, useRef, type CSSProperties } from 'react';
import type { SessionState } from '../../core/session.ts';
import { useT } from '../../i18n/index.ts';
import { SessionTrail } from '../Coach.tsx';
import { useHubState, useInput, useKeyboardOctave } from '../input/context.ts';
import { useKeyboardFallback } from '../input/useKeyboardFallback.ts';
import { useHintWords, useNoteNames } from '../noteNames.ts';
import { Piano } from '../piano/Piano.tsx';
import { GrandStaff, type StaffState } from '../staff/GrandStaff.tsx';
import { STAFF_HEIGHT, STAFF_WIDTH } from '../staff/draw.ts';
import { useEscapeToStop } from '../useEscapeToStop.ts';
import type { ReadController } from './controller.ts';
import { useAnswerMotion } from './answerMotion.ts';
import { useReadFormat } from './format.ts';

const STAFF_STATE: Record<SessionState['card']['status'], StaffState> = {
  waiting: 'neutral',
  wrong: 'wrong',
  correct: 'correct',
};

interface ReadSessionProps {
  session: SessionState;
  controller: ReadController;
  onHint: (hint: boolean) => void;
}

export function ReadSession({ session, controller, onHint }: ReadSessionProps) {
  const t = useT();
  const format = useReadFormat();
  const { formatPitch, letterName, midiName } = useNoteNames();
  const hint = useHintWords();
  const hintId = useId();
  const region = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const { pointer } = useInput();
  const { held, sustained } = useHubState();
  const { card } = session;
  const { index, note } = card;

  // Moving focus off the Start button means Enter or Space cannot trigger a control by accident.
  useEffect(() => region.current?.focus({ preventScroll: true }), []);
  useEscapeToStop(controller.stop);

  const onPainted = useCallback(
    (time: number) => controller.painted(index, time),
    [controller, index],
  );

  const marked = useMemo(
    () => (card.status === 'wrong' ? new Set([note.midi]) : new Set<number>()),
    [card.status, note.midi],
  );

  useAnswerMotion(sheet, card.status, `${index}:${card.wrongKey ?? ''}`);

  const attempt = session.attempts.at(-1);
  const scored = attempt && card.status !== 'waiting' ? attempt : null;
  const streak = session.attempts.length - 1 - session.attempts.findLastIndex((a) => !a.correct);

  return (
    <section
      className="read-session note-read-session"
      ref={region}
      tabIndex={-1}
      aria-label={t('read.session')}
      style={{ '--staff-aspect': STAFF_WIDTH / STAFF_HEIGHT } as CSSProperties}
    >
      <div className="read-bar">
        <p className="read-level">{format.level(session.level)}</p>
        <p className="read-count">
          {t('read.card', { n: Math.min(index + 1, session.length), total: session.length })}
        </p>
        <label className="check">
          <input
            type="checkbox"
            checked={session.hint}
            onChange={(e) => onHint(e.target.checked)}
            aria-describedby={hintId}
          />
          <span>{t(hint.toggle)}</span>
        </label>
        <span id={hintId} className="visually-hidden">
          {t('read.hint.help')}
        </span>
        <button
          type="button"
          className="button"
          aria-keyshortcuts="Escape"
          onClick={controller.stop}
        >
          {t('read.stop')}
        </button>
      </div>
      <SessionTrail index={index} total={session.length} mood={card.status} />

      <div className={`read-card is-${card.status}`} ref={sheet}>
        <GrandStaff
          pitch={note.pitch}
          clef={note.clef}
          state={STAFF_STATE[card.status]}
          onPainted={onPainted}
        />
        <p className="read-hint">
          {session.hint && (
            <>
              <span aria-hidden="true">{letterName(note.pitch)}</span>
              <span className="visually-hidden">
                {t(hint.one, { name: letterName(note.pitch) })}
              </span>
            </>
          )}
        </p>
      </div>

      <div className={`read-feedback is-${card.status}`} role="status">
        {card.status === 'waiting' && (
          <p className="read-prompt">
            {streak >= 3 && (
              <strong className="coach-streak">{t('coach.streak', { n: streak })}</strong>
            )}
            {t('read.prompt')}
          </p>
        )}
        {card.status === 'correct' && (
          <p className="read-result">
            <svg className="read-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
            {scored?.correct
              ? t('read.correct.time', { time: format.seconds(scored.ms) })
              : t('read.correct.after')}
          </p>
        )}
        {card.status === 'wrong' && card.wrongKey !== null && (
          <>
            <p className="read-result">
              {t(card.wrongKey < note.midi ? 'coach.higher' : 'coach.lower', {
                played: midiName(card.wrongKey),
              })}
            </p>
            <p className="read-target">
              {t('read.wrong.target', { target: formatPitch(note.pitch) })}
            </p>
          </>
        )}
      </div>

      <Piano held={held} sustained={sustained} pointer={pointer} marked={marked} />
      <KeyboardLine />
    </section>
  );
}

/** Without a MIDI keyboard the octave of the computer keyboard decides the answer. */
function KeyboardLine() {
  const t = useT();
  const octave = useKeyboardOctave();
  if (!useKeyboardFallback()) return null;
  return <p className="help read-keyboard">{t('read.keyboard', { octave })}</p>;
}
