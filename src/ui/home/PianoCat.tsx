import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MIDDLE_C } from '../../core/note.ts';
import { useT } from '../../i18n/index.ts';
import { useInput } from '../input/context.ts';
import { Accessory, type Look } from './Accessory.tsx';
import { startPurr } from './purr.ts';
import { useRubyIdle } from './rubyIdle.ts';

const HEART = 'M0-3C-12-33-42-7 0 18C43-6 13-32 0-3';

/** A jointed version of Ruby. Each attack, even a repeated key, gets a beat. */
export function PianoCat({
  look = 'bow',
  hearts = 0,
  dressing = false,
}: {
  look?: Look;
  hearts?: number;
  dressing?: boolean;
}) {
  const t = useT();
  const { hub, output } = useInput();
  const [beat, setBeat] = useState({ count: 0, tilt: 0, face: 'idle' });
  const [petting, setPetting] = useState(false);
  const { pose, greeting, wake, befriend } = useRubyIdle(petting || beat.face !== 'idle', dressing);
  const face = petting ? 'purr' : beat.face !== 'idle' ? beat.face : pose;
  const sleeping = face === 'sleep';
  const hello =
    hearts >= 5 ? 'ruby.bestie' : hearts >= 1 ? 'home.friend' : (greeting ?? 'home.pet');
  const caption = petting ? 'home.purr' : greeting ? hello : 'home.pet';
  const neck = look === 'scarf' ? 'scarf' : 'bow';
  const release = useRef<number | undefined>(undefined);
  const stopSound = useRef<(() => void) | undefined>(undefined);

  function settle() {
    window.clearTimeout(release.current);
    stopSound.current?.();
    stopSound.current = undefined;
    setPetting(false);
  }

  function pet() {
    window.clearTimeout(release.current);
    befriend();
    setPetting(true);
    if (output.getState().choice.kind !== 'none') stopSound.current ??= startPurr();
  }

  function letGo() {
    release.current = window.setTimeout(settle, 2000);
  }

  useEffect(() => {
    let rest: number;
    const off = hub.onEvent((event) => {
      if (event.type !== 'on') return;
      settle();
      wake();
      const pitch = event.midi - MIDDLE_C;
      const tilt = Math.max(-32, Math.min(18, pitch * 2 - 12));
      const face = pitch < 0 ? 'surprised' : pitch >= 7 ? 'wink' : 'curious';
      setBeat(({ count }) => ({ count: count + 1, tilt, face }));
      window.clearTimeout(rest);
      rest = window.setTimeout(() => setBeat((b) => ({ ...b, face: 'idle' })), 780);
    });
    const unsubscribe = output.onInterrupt(settle);
    return () => {
      off();
      unsubscribe();
      window.clearTimeout(rest);
      settle();
    };
  }, [hub, output, wake]);

  return (
    <button
      type="button"
      className="piano-cat"
      aria-label={t('home.pet')}
      data-face={face}
      style={{ '--tilt': `${beat.tilt}deg` } as CSSProperties}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pet();
      }}
      onPointerMove={(e) => {
        const button = e.currentTarget;
        if (!button.hasPointerCapture(e.pointerId)) return;
        const { left, width } = button.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((e.clientX - left) / width - 0.5) * 2));
        button.style.setProperty('--lean', `${x * 24}deg`);
      }}
      onLostPointerCapture={(e) => {
        e.currentTarget.style.removeProperty('--lean');
        letGo();
      }}
      onClick={(e) => {
        if (e.detail !== 0) return;
        pet();
        letGo();
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 220 240"
        fill="#fffefa"
        stroke="#211c19"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g key={`${beat.count}:${look}`} className={beat.face !== 'idle' ? 'cat-beat' : undefined}>
          {sleeping ? (
            <g>
              <path d="M48 210C38 120 166 89 188 173Q205 229 146 229H69Z" />
              <path d="M165 173C193 223 82 202 90 222Q91 233 149 229Q206 227 186 178" />
              <path d="M33 226C31 209 54 207 56 216C64 205 83 212 81 227Q57 232 33 226Z" />
              <path d="M56 216v12m-15-1v-6m7 7v-6m16 7v-7m8 6v-6" strokeWidth="2" />
              <g transform="translate(112 198) rotate(-10) scale(.66)">
                <Accessory look={neck} />
              </g>
            </g>
          ) : (
            <g className="cat-seat">
              <path
                className="cat-tail"
                d="M126 214C178 195 118 140 164 119C190 108 201 147 178 147Q169 147 171 138C183 148 185 123 168 129C134 144 190 197 137 222Z"
              />
              <path d="M69 85C75 113 40 131 40 170Q37 228 87 227Q142 232 141 190C139 138 103 142 105 89Z" />
              <path d="M65 168Q74 181 79 218M102 168Q93 181 88 218" fill="none" />
              <g className={petting && hearts >= 3 ? 'cat-knead' : undefined}>
                {[0, 22].map((x) => (
                  <g key={x} transform={`translate(${x} 0)`}>
                    <path d="M62 229C59 211 85 211 83 228Q81 232 62 229" />
                    <path d="M68 230v-5m8 5v-5" strokeWidth="2.4" />
                  </g>
                ))}
              </g>
              <g
                transform={
                  neck === 'scarf'
                    ? 'translate(86 115) rotate(5)'
                    : 'translate(84 117) rotate(6) scale(.53)'
                }
              >
                <Accessory look={neck} />
              </g>
              {(greeting || face === 'chase') && (
                <g className="cat-paw">
                  <path d="M108 132Q130 120 131 99C117 77 149 69 157 89Q165 124 127 155" />
                  <g fill="#fa9e9d" stroke="none">
                    <path d="M134 100q8-18 16-4q3 9-6 7q-13 5-10-3" />
                    <circle cx="133" cy="91" r="3" />
                    <circle cx="141" cy="86" r="3" />
                    <circle cx="150" cy="87" r="3" />
                  </g>
                </g>
              )}
            </g>
          )}
          <g className="cat-head">
            <path d="M70 95C57 86 50 71 56 53L69 19Q70 16 73 20L87 37Q102 39 115 47L138 42Q142 41 140 46L128 72Q118 113 70 95Z" />
            <path d="M66 42L72 27L81 38ZM119 52L133 48L127 61Z" fill="#ffa99d" stroke="none" />
            <path
              d="M66 60Q49 47 34 45M65 65Q43 55 26 56M64 70Q45 65 25 69M109 76Q134 76 152 87M107 81Q127 84 145 97M105 85Q121 92 132 106"
              fill="none"
              strokeWidth="2"
            />
            <g transform="rotate(21 91 61)">
              {sleeping || face === 'yawn' ? (
                <g>
                  <path d="M67 57q9 11 18 0m12 0q9 11 18 0" fill="none" strokeWidth="4" />
                  <path d="M66 68h10m30 0h10" stroke="#ffaba5" strokeWidth="7" />
                  {face === 'yawn' && (
                    <g className="cat-mouth">
                      <ellipse cx="91" cy="81" rx="10" ry="12" fill="#502c2e" />
                      <path d="M83 85q8-8 16 0q-8 14-16 0" fill="#ff9299" stroke="none" />
                    </g>
                  )}
                </g>
              ) : (
                <g className="cat-eyes">
                  {[78, 104].map((x) => (
                    <g key={x} transform={`translate(${x} 59)`}>
                      <circle r="10" />
                      <g className="cat-pupil" stroke="none">
                        <circle r="6.5" fill="#211c19" />
                        <circle cx="2" cy="-2" r="2.4" fill="white" />
                      </g>
                    </g>
                  ))}
                  <path className="cat-wink" d="M95 60q9-14 19 0" strokeWidth="5" fill="none" />
                  <ellipse className="cat-gasp" cx="91" cy="82" rx="4" ry="5" fill="#211c19" />
                </g>
              )}
              <path d="M86 70Q91 68 96 70L91 76Z" fill="#ed6472" stroke="none" />
              <g className="cat-smile">
                <path d="M69 61q9-13 18 0m8 0q9-13 18 0" fill="none" strokeWidth="4" />
                <ellipse cx="72" cy="70" rx="8" ry="5" fill="#ffaba5" stroke="none" />
                <ellipse cx="110" cy="70" rx="8" ry="5" fill="#ffaba5" stroke="none" />
                <path d="M79 78q5 8 12-2q7 10 12 2" fill="none" />
              </g>
              {look === 'glasses' && (
                <g transform="translate(91 59) scale(.77)">
                  <Accessory look={look} />
                </g>
              )}
              {look === 'daisy' && (
                <g transform="translate(63 39) rotate(-24) scale(.51)">
                  <Accessory look={look} />
                </g>
              )}
              {(look === 'crown' || look === 'beret') && (
                <g
                  transform={
                    look === 'crown'
                      ? 'translate(91 20) scale(.84)'
                      : 'translate(87 22) rotate(-14) scale(.92)'
                  }
                >
                  <Accessory look={look} />
                </g>
              )}
            </g>
          </g>
        </g>
        {face === 'chase' && (
          <g className="cat-note" fill="#ffd057" strokeWidth="4">
            <path d="M-4 0v-41q20 1 22 22q-6-8-15-8V2C3 18-28 22-28 9Q-29-4-4 0Z" />
          </g>
        )}
        {sleeping && (
          <g stroke="#211c19" strokeWidth="4" fill="#fffefa">
            <path className="cat-dream" d="M123 101h31v7l-19 19h19v8h-32v-7l19-19h-18Z" />
            <path className="cat-dream" d="M123 101h31v7l-19 19h19v8h-32v-7l19-19h-18Z" />
          </g>
        )}
        <path className="cat-heart" stroke="none" d={HEART} />
        {(petting || greeting || (hearts >= 4 && beat.face !== 'idle')) && (
          <g transform="translate(177 37)" strokeWidth="4" stroke="#fffefa" fill="#d61538">
            <path className="cat-float" d={HEART} />
            <path className="cat-float" d={HEART} />
            {hearts >= 2 && (
              <g transform="translate(-145 0) scale(.86)">
                <path className="cat-float" d={HEART} />
              </g>
            )}
            {hearts >= 5 && (
              <g transform="translate(-124 42) scale(.55)">
                <path className="cat-float" d={HEART} />
              </g>
            )}
          </g>
        )}
      </svg>
      <span key={caption} aria-hidden="true">
        {t(caption)}
      </span>
    </button>
  );
}
