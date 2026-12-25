import { useEffect, useState, type PointerEvent } from 'react';
import { Link } from 'wouter';
import { midiToPitch, MIDDLE_C } from '../../core/note.ts';
import { useT } from '../../i18n/index.ts';
import { audioContext } from '../../output/audio.ts';
import { hasOpenDialog } from '../dialog.ts';
import { EngravedStaff } from '../engraving/EngravedStaff.tsx';
import { useHubState, useInput } from '../input/context.ts';
import { useNoteNames } from '../noteNames.ts';
import { BLACK_LENGTH, pianoLayout } from '../piano/layout.ts';

const LOW = 48; // C3
const HIGH = 84; // C6
const KEYS = pianoLayout(LOW, HIGH);
const TOUCH_KEYS = pianoLayout(53, 77); // F3–F5 leaves wider keys for fingertips.
/** SVG units per white key, and a white key's length. */
const WHITE_W = 20;
const WHITE_H = 92;

// E4, G4, C4: all reachable on the computer's home row. A taste, never a recorded session.
const QUIZ = [64, 67, MIDDLE_C] as const;
const CHORD: number[] = [...QUIZ].sort((a, b) => a - b);

interface Preview {
  step: number | null;
  last: number | null;
  strike: number;
}

function keyAt(target: EventTarget): number | null {
  const el = (target as Element).closest?.('[data-midi]');
  if (!(el instanceof Element)) return null;
  const raw = el.getAttribute('data-midi');
  return raw !== null ? Number(raw) : null;
}

export function Specimen({ still = false, touch = false }: { still?: boolean; touch?: boolean }) {
  const t = useT();
  const { pointer, hub, output } = useInput();
  const { held } = useHubState();
  const { midiName } = useNoteNames();
  const keys = touch ? TOUCH_KEYS : KEYS;
  const [{ step, last, strike }, setPreview] = useState<Preview>({
    step: null,
    last: null,
    strike: 0,
  });
  const target = step === null ? undefined : QUIZ[step];
  const done = step === QUIZ.length;
  const miss = target !== undefined && last !== null;
  const direction = miss ? (last < target ? 'higher' : 'lower') : undefined;
  const midi = target ?? last ?? QUIZ[0];
  const lit = done ? CHORD : [step === null ? midi : last];
  const name = midiName(midi);
  // A match advances the staff immediately. Let the key that earned it finish its own beat.
  const match = step && !miss ? QUIZ[step - 1] : undefined;
  const hit = last ?? match;
  const played = hit !== undefined && held.has(hit);
  const hitKey = keys.keys.find((k) => k.midi === hit);

  useEffect(
    () =>
      hub.onEvent((event) => {
        if (event.type !== 'on' || event.midi < LOW || event.midi > HIGH) return;
        if (hasOpenDialog()) return;
        setPreview(({ step, strike }) => {
          if (step !== null && event.midi === QUIZ[step]) {
            return { step: step + 1, last: null, strike: strike + 1 };
          }
          return { step: step === QUIZ.length ? null : step, last: event.midi, strike: strike + 1 };
        });
      }),
    [hub],
  );

  useEffect(() => {
    if (!done || !output.getState().selected) return;
    // Leave a beat for the player's last C. Only cut our own voices if they play on.
    const on = performance.now() + 260;
    const notes = output.scheduler.playAll(
      CHORD.map((midi) => ({ midi, velocity: 64, on, off: on + 1000 })),
    );
    return () => {
      for (const id of notes) output.scheduler.cut(id);
    };
  }, [done, output]);

  let hint = t(touch ? 'home.specimen.touch' : 'home.specimen.caption');
  if (done) hint = t('home.quiz.done');
  else if (miss)
    hint = t(direction === 'higher' ? 'home.quiz.higher' : 'home.quiz.lower', {
      name: midiName(last),
    });
  else if (target !== undefined) hint = t('home.quiz.find');

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    audioContext();
    const hit = keyAt(e.target);
    if (hit !== null) pointer.press(e.pointerId, hit, e.timeStamp);
  }

  function onPointerOver(e: PointerEvent<SVGSVGElement>) {
    if (!pointer.isDown(e.pointerId)) return;
    const hit = keyAt(e.target);
    if (hit !== null) pointer.press(e.pointerId, hit, e.timeStamp);
  }

  function onPointerEnd(e: PointerEvent<SVGSVGElement>) {
    pointer.release(e.pointerId, e.timeStamp);
  }

  return (
    <figure
      className={still ? 'specimen is-still' : 'specimen'}
      data-played={played || undefined}
      data-done={done || undefined}
      data-direction={direction}
    >
      {still ? (
        <figcaption className="specimen-caption">
          <strong>
            <span className="ruby" aria-hidden="true" />
            {t('home.try')}
          </strong>
          <span>{t('site.specimen.note')}</span>
          <Link className="button specimen-link" href="/read">
            <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1" />
            </svg>
            {t('site.specimen.try')}
          </Link>
        </figcaption>
      ) : (
        <figcaption className="specimen-caption">
          <strong>
            {step === null ? (
              <span className="ruby" aria-hidden="true" />
            ) : (
              <span className="quiz-beats" aria-hidden="true">
                {QUIZ.map((pitch, i) => (
                  <svg
                    key={pitch}
                    viewBox="0 0 16 22"
                    className={i < step ? 'is-found' : undefined}
                  >
                    <path d="M10 17V2q1 4 5 5" fill="none" />
                    <ellipse cx="6" cy="17" rx="4.5" ry="3" transform="rotate(-24 6 17)" />
                  </svg>
                ))}
              </span>
            )}
            {step === null ? t('home.try') : `${step} / ${QUIZ.length}`}
          </strong>
          <span role="status">{hint}</span>
          <button
            className="button"
            type="button"
            onClick={() => {
              setPreview({ step: step === null ? 0 : null, last: null, strike: 0 });
            }}
          >
            <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
              {step === null ? (
                <>
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1" />
                </>
              ) : (
                <path d="m6 6 12 12M6 18 18 6" />
              )}
            </svg>
            {step === null ? t('home.quiz') : t('home.quiz.exit')}
          </button>
        </figcaption>
      )}
      <div className="specimen-sheet">
        <EngravedStaff
          system="grand"
          width={296}
          className="specimen-staff"
          label={
            done
              ? `${hint} ${CHORD.map((pitch) => midiName(pitch)).join(', ')}`
              : `${t('home.specimen.label')}: ${name}`
          }
          notes={(done ? CHORD : [midi]).map((pitch, i) => ({
            id: String(i),
            pitch: midiToPitch(pitch, 'sharp'),
            clef: pitch >= MIDDLE_C ? 'treble' : 'bass',
            x: 176,
            tone: done ? 'good' : 'accent',
          }))}
        />
      </div>
      <p className="specimen-name" key={`${step}:${strike}`} aria-hidden="true">
        {done ? (
          <svg viewBox="0 0 24 24" className="nav-icon">
            <path d="m4 12 5 5L20 6" />
          </svg>
        ) : miss ? (
          <svg viewBox="0 0 24 24" className="nav-icon">
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        ) : target === undefined ? (
          name
        ) : (
          '?'
        )}
      </p>
      <svg
        className="specimen-keys"
        viewBox={`0 0 ${keys.width * WHITE_W} ${WHITE_H}`}
        aria-hidden="true"
        focusable="false"
        onPointerDown={still ? undefined : onPointerDown}
        onPointerOver={still ? undefined : onPointerOver}
        onPointerUp={still ? undefined : onPointerEnd}
        onPointerCancel={still ? undefined : onPointerEnd}
        onPointerLeave={still ? undefined : onPointerEnd}
        onContextMenu={still ? undefined : (e) => e.preventDefault()}
      >
        {[false, true].flatMap((black) =>
          keys.keys
            .filter((k) => k.black === black)
            .map((k) => (
              <rect
                key={k.midi}
                data-midi={still ? undefined : k.midi}
                className={
                  (black ? 'is-black' : '') +
                    (lit.includes(k.midi) ? ' is-lit' : '') +
                    (!done && k.midi === match ? ' is-match' : '') || undefined
                }
                x={k.left * WHITE_W + (black ? 0 : 0.5)}
                y={0}
                width={k.width * WHITE_W - (black ? 0 : 1)}
                height={black ? WHITE_H * BLACK_LENGTH : WHITE_H}
                rx={black ? 1.5 : 2}
              />
            )),
        )}
        {keys.keys
          .filter((k) => k.midi % 12 === 0 || (done && lit.includes(k.midi)))
          .map((k) => (
            <text
              key={k.midi}
              className={lit.includes(k.midi) ? 'is-lit' : undefined}
              x={(k.left + 0.5) * WHITE_W}
              y={WHITE_H - 8}
              textAnchor="middle"
            >
              {midiName(k.midi)}
            </text>
          ))}
        {hitKey && !miss && (
          <g key={strike} transform={`translate(${(hitKey.left + hitKey.width / 2) * WHITE_W} 0)`}>
            <path
              className="key-spark"
              d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10M10 1q.5 4 4 5q-3.5 1-4 5q-.5-4-4-5q3.5-1 4-5"
            />
          </g>
        )}
      </svg>
    </figure>
  );
}
