import {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent,
} from 'react';
import { MIDDLE_C, midiToPitch, PIANO_HIGHEST, PIANO_LOWEST } from '../../core/note.ts';
import { useI18n, useT } from '../../i18n/index.ts';
import type { MidiStatus, PointerInput } from '../../input/index.ts';
import { DEFAULT_OCTAVE, NOTE_KEYS, printedKey } from '../../input/keyboard.ts';
import { InputContext } from '../input/context.ts';
import { useTouchOnly } from '../input/touchOnly.ts';
import { useNoteNames } from '../noteNames.ts';
import {
  BLACK_LENGTH,
  pianoLayout,
  velocityOpacity,
  type KeyGeometry,
  type PianoLayout,
} from './layout.ts';

// Screen-reader and keyboard activation of a key (no pointer) plays it as a short tap.
const ACTIVATION_POINTER = -1;

interface Keys {
  layout: PianoLayout;
  geometry: ReadonlyMap<number, KeyGeometry>;
}

const FULL = keysOf(PIANO_LOWEST, PIANO_HIGHEST);
const MIDDLE_C_PITCH = midiToPitch(MIDDLE_C);

function keysOf(low: number, high: number): Keys {
  const layout = pianoLayout(low, high);
  return { layout, geometry: new Map(layout.keys.map((key) => [key.midi, key])) };
}

function prefersReducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** Scrolls so that `low`–`high` is centred; with `onlyIfHidden`, only when part of it is out of view. */
function scrollToKeys(
  el: HTMLElement,
  { layout, geometry }: Keys,
  low: number,
  high: number,
  onlyIfHidden: boolean,
) {
  const first = geometry.get(low);
  const last = geometry.get(high);
  if (!first || !last) return;
  const scale = el.scrollWidth / layout.width;
  const left = first.left * scale;
  const right = (last.left + last.width) * scale;
  if (onlyIfHidden && left >= el.scrollLeft && right <= el.scrollLeft + el.clientWidth) return;
  el.scrollTo({
    left: (left + right) / 2 - el.clientWidth / 2,
    behavior: onlyIfHidden && !prefersReducedMotion() ? 'smooth' : 'instant',
  });
}

/** Scrolls `keys` into view if any of them is hidden. */
function revealKeys(el: HTMLElement | null, piano: Keys, keys: Iterable<number>) {
  const onPiano = [...keys].filter((midi) => piano.geometry.has(midi));
  if (!el || onPiano.length === 0) return;
  scrollToKeys(el, piano, Math.min(...onPiano), Math.max(...onPiano), true);
}

function keyAt(target: EventTarget): number | null {
  const el = (target as Element).closest?.('[data-midi]');
  return el instanceof HTMLElement ? Number(el.dataset.midi) : null;
}

const NO_SUB = () => () => undefined;
const NO_STATUS: MidiStatus = { state: 'unsupported' };
const getNoStatus = () => NO_STATUS;
const getNoOctave = () => DEFAULT_OCTAVE;

/**
 * Maps MIDI notes to the computer-keyboard keycaps (`A`–`K`) in the current octave when using the
 * keyboard fallback (no MIDI device connected and not touch-only), so players see where Z/X sits.
 */
function useKeyboardCaps(disabled: boolean): ReadonlyMap<number, string> {
  const { locale } = useI18n();
  const input = useContext(InputContext);
  const midi = input?.midi;
  const keyboard = input?.keyboard;
  const touch = useTouchOnly();
  const status = useSyncExternalStore(
    midi?.subscribeStatus ?? NO_SUB,
    midi?.getStatus ?? getNoStatus,
    midi?.getStatus ?? getNoStatus,
  );
  const octave = useSyncExternalStore(
    keyboard?.subscribeOctave ?? NO_SUB,
    keyboard?.getOctave ?? getNoOctave,
    keyboard?.getOctave ?? getNoOctave,
  );
  const pending = status.state === 'pending';
  const [long, setLong] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(() => setLong(true), 1500);
    return () => clearTimeout(id);
  }, [pending]);

  const show =
    !disabled &&
    midi !== undefined &&
    keyboard !== undefined &&
    !touch &&
    status.state !== 'connected' &&
    (!pending || long);
  return useMemo(() => {
    if (!show) return NO_STRINGS;
    const caps = new Map<number, string>();
    NOTE_KEYS.forEach(([, letter], offset) => {
      const note = (octave + 1) * 12 + offset;
      if (note >= PIANO_LOWEST && note <= PIANO_HIGHEST) caps.set(note, printedKey(letter, locale));
    });
    return caps;
  }, [show, octave, locale]);
}

interface PianoProps {
  held: ReadonlyMap<number, number>;
  sustained: ReadonlySet<number>;
  pointer: PointerInput;
  /** Keys to point out, e.g. the answer after a wrong press: outlined and marked with a triangle. */
  marked?: ReadonlySet<number>;
  /** Keys to point out more lightly than `marked` (an ornament's notes): a dashed outline. */
  hinted?: ReadonlySet<number>;
  /** Keys just played wrong: flashed in the error colour. */
  wrong?: ReadonlySet<number>;
  /** The finger for a marked key (1 = thumb … 5): shown on the key in place of the triangle. */
  fingers?: ReadonlyMap<number, number>;
  /** A shorter keyboard (both ends white keys); the whole 88 keys by default. */
  range?: readonly [low: number, high: number];
  /** Extra classes for some keys, e.g. a lesson's colouring of the black-key groups. */
  keyClasses?: ReadonlyMap<number, string>;
  /** Names printed on some keys, in place of middle C's mark. */
  keyNames?: ReadonlyMap<number, string>;
  /**
   * Drawn, not played: on a page without scripts (docs/SITE.md) the keys are no buttons, and the
   * keyboard is a picture with its name.
   */
  still?: boolean;
  className?: string;
}

const NONE: ReadonlySet<number> = new Set();
const NO_FINGERS: ReadonlyMap<number, number> = new Map();
const NO_STRINGS: ReadonlyMap<number, string> = new Map();

export function Piano({
  held,
  sustained,
  pointer,
  marked = NONE,
  hinted = NONE,
  wrong = NONE,
  fingers = NO_FINGERS,
  range,
  keyClasses = NO_STRINGS,
  keyNames = NO_STRINGS,
  still = false,
  className,
}: PianoProps) {
  const t = useT();
  const { midiName, letterName, naming } = useNoteNames();
  const scroller = useRef<HTMLDivElement>(null);
  const keyRefs = useRef(new Map<number, HTMLButtonElement>());
  const [low, high] = range ?? [PIANO_LOWEST, PIANO_HIGHEST];
  const piano = useMemo(() => (range ? keysOf(low, high) : FULL), [range, low, high]);
  const keyCaps = useKeyboardCaps(still || keyNames !== NO_STRINGS);
  const { layout } = piano;
  const defaultMidi = piano.geometry.has(MIDDLE_C)
    ? MIDDLE_C
    : (layout.keys[Math.floor(layout.keys.length / 2)]?.midi ?? low);
  const [activeMidi, setActiveMidi] = useState(defaultMidi);
  const tabStop = piano.geometry.has(activeMidi) ? activeMidi : defaultMidi;
  const percent = (units: number) => `${(units / layout.width) * 100}%`;

  const labels = useMemo(
    () =>
      new Map(
        layout.keys.map(({ midi, black }) => {
          const name = midiName(midi);
          if (black)
            return [midi, t('piano.key.black', { sharp: name, flat: midiName(midi, 'flat') })];
          return [midi, midi === MIDDLE_C ? t('piano.key.middleC', { name }) : name];
        }),
      ),
    [t, midiName, layout],
  );

  useLayoutEffect(() => {
    const centre = piano.geometry.has(MIDDLE_C) ? MIDDLE_C : Math.round((low + high) / 2);
    if (scroller.current) scrollToKeys(scroller.current, piano, centre, centre, false);
  }, [piano, low, high]);

  useEffect(() => revealKeys(scroller.current, piano, held.keys()), [piano, held]);
  useEffect(() => revealKeys(scroller.current, piano, marked), [piano, marked]);

  function onPointerDown(e: PointerEvent) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const midi = keyAt(e.target);
    if (midi !== null) pointer.press(e.pointerId, midi, e.timeStamp);
  }

  // Mouse glissando: sliding onto another key while the button is down plays it. Touch pointers
  // are captured by the key they started on, so on touch screens a drag scrolls instead.
  function onPointerOver(e: PointerEvent) {
    if (!pointer.isDown(e.pointerId)) return;
    const midi = keyAt(e.target);
    if (midi !== null) pointer.press(e.pointerId, midi, e.timeStamp);
  }

  function onPointerEnd(e: PointerEvent) {
    pointer.release(e.pointerId, e.timeStamp);
  }

  function onKeyActivate(midi: number, detail: number, time: number) {
    if (detail !== 0) return;
    pointer.press(ACTIVATION_POINTER, midi, time);
    pointer.release(ACTIVATION_POINTER, time);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (still || e.altKey || e.ctrlKey || e.metaKey) return;
    const current = keyAt(e.target) ?? tabStop;
    let next: number;
    switch (e.key) {
      case 'ArrowLeft':
        next = Math.max(low, current - 1);
        break;
      case 'ArrowRight':
        next = Math.min(high, current + 1);
        break;
      case 'PageDown':
        next = Math.max(low, current - 12);
        break;
      case 'PageUp':
        next = Math.min(high, current + 12);
        break;
      case 'Home':
        next = low;
        break;
      case 'End':
        next = high;
        break;
      default:
        return;
    }
    e.preventDefault();
    setActiveMidi(next);
    revealKeys(scroller.current, piano, [next]);
    keyRefs.current.get(next)?.focus();
  }

  return (
    <div className={className ? `piano-scroller ${className}` : 'piano-scroller'} ref={scroller}>
      <div
        className="piano"
        data-naming={naming}
        role={still ? 'img' : 'group'}
        aria-label={
          range
            ? t('piano.label.range', { low: midiName(low), high: midiName(high) })
            : t('piano.label')
        }
        style={{ aspectRatio: `${layout.width} / 5.6`, '--whites': layout.width } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerOver={onPointerOver}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
        onKeyDown={still ? undefined : onKeyDown}
        onContextMenu={(e) => e.preventDefault()}
      >
        {layout.keys.map(({ midi, black, left, width }) => {
          const velocity = held.get(midi);
          const finger = marked.has(midi) ? fingers.get(midi) : undefined;
          const cap = keyCaps.get(midi);
          const state =
            (velocity !== undefined ? ' is-held' : sustained.has(midi) ? ' is-sustained' : '') +
            (marked.has(midi) ? ' is-marked' : hinted.has(midi) ? ' is-hinted' : '') +
            (wrong.has(midi) ? ' is-wrong' : '') +
            (keyClasses.has(midi) ? ` ${keyClasses.get(midi)}` : '');
          const look = {
            className: `key ${black ? 'key-black' : 'key-white'}${state}`,
            style: {
              left: percent(left),
              width: percent(width),
              height: black ? `${BLACK_LENGTH * 100}%` : undefined,
            },
          };
          const mark =
            finger !== undefined ? (
              <span className="key-target" aria-hidden="true">
                <span className="key-finger">{finger}</span>
              </span>
            ) : marked.has(midi) ? (
              <span className="key-target" aria-hidden="true">
                <svg viewBox="0 0 10 8">
                  <path d="M5 0l5 8H0z" />
                </svg>
              </span>
            ) : keyNames.has(midi) ? (
              <span className="key-mark key-name" aria-hidden="true">
                {keyNames.get(midi)}
              </span>
            ) : (
              midi === MIDDLE_C &&
              keyNames === NO_STRINGS && (
                // The octave apart: where the keys are narrow, do re mi leaves it out (styles.css).
                <span className="key-mark" aria-hidden="true">
                  {letterName(MIDDLE_C_PITCH)}
                  <span className="key-mark-octave">{MIDDLE_C_PITCH.octave}</span>
                </span>
              )
            );
          const shortcut = cap !== undefined && (
            <span
              className={
                !black && (marked.has(midi) || midi === MIDDLE_C)
                  ? 'key-shortcut is-raised'
                  : 'key-shortcut'
              }
              aria-hidden="true"
            >
              {cap}
            </span>
          );
          if (still) {
            return (
              <span key={midi} {...look}>
                {mark}
              </span>
            );
          }
          return (
            <button
              key={midi}
              ref={(el) => {
                if (el) keyRefs.current.set(midi, el);
                else keyRefs.current.delete(midi);
              }}
              type="button"
              tabIndex={midi === tabStop ? 0 : -1}
              {...look}
              data-midi={midi}
              aria-label={
                finger !== undefined
                  ? t('piano.key.markedFinger', { name: labels.get(midi)!, finger })
                  : marked.has(midi)
                    ? t('piano.key.marked', { name: labels.get(midi)! })
                    : hinted.has(midi)
                      ? t('piano.key.hinted', { name: labels.get(midi)! })
                      : labels.get(midi)
              }
              aria-pressed={velocity !== undefined}
              onFocus={() => {
                setActiveMidi(midi);
                revealKeys(scroller.current, piano, [midi]);
              }}
              onClick={(e) => onKeyActivate(midi, e.detail, e.timeStamp)}
            >
              {velocity !== undefined && (
                <span className="key-fill" style={{ opacity: velocityOpacity(velocity) }} />
              )}
              {shortcut}
              {mark}
            </button>
          );
        })}
      </div>
    </div>
  );
}
