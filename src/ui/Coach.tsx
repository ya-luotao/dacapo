import { memo, useLayoutEffect } from 'react';
import { Accessory } from './home/Accessory.tsx';
import { useWardrobe } from './home/wardrobe.ts';

export type Mood = 'waiting' | 'listening' | 'wrong' | 'correct' | 'done';

/** A close-up for the music stand. Only the exercise judges a note: no second input
 * listener, idle timer or purr competing with what the player is trying to hear. */
export const Coach = memo(function Coach({ mood = 'waiting' }: { mood?: Mood }) {
  const {
    wearing: { look },
  } = useWardrobe();
  const happy = mood === 'correct' || mood === 'done';
  return (
    <svg
      className="coach"
      data-mood={mood}
      aria-hidden="true"
      viewBox="0 0 128 118"
      fill="#fffefa"
      stroke="#281f1b"
      strokeWidth="3.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g className="coach-face">
        <path d="M20 55Q17 6 26 13L49 30Q64 26 79 30L103 13Q110 10 108 57C126 115 2 115 20 55Z" />
        <path fill="#ffaba4" stroke="none" d="M27 42L26 23L41 34ZM87 34L102 23L101 42Z" />
        <path
          fill="none"
          d="M30 63L6 58M29 70L4 73M31 76L12 85M99 63L122 58M99 70L124 73M97 76L116 85"
          strokeWidth="2.5"
        />
        <path d="M33 73h10m42 0h10" stroke="#ffaca7" strokeWidth="7" />
        {happy ? (
          <path fill="none" d="M34 61q10-16 20 0m20 0q10-16 20 0" strokeWidth="4.5" />
        ) : (
          [44, 84].map((x) => (
            <g key={x} transform={`translate(${x} 57)`}>
              <circle r="12" />
              <g className="coach-gaze" stroke="none">
                <circle r="8.5" fill="#281f1b" />
                <circle cx="2.5" cy="-3" r="3" />
              </g>
            </g>
          ))
        )}
        <path d="M59 68Q64 66 69 68L64 73Z" fill="#ed6472" strokeWidth="2" />
        <path d="M54 76q5 6 10-3q5 9 10 3" fill="none" strokeWidth="2.5" />
        {look === 'glasses' && (
          <g transform="translate(64 57) scale(1.05)">
            <Accessory look={look} />
          </g>
        )}
        {look === 'daisy' && (
          <g transform="translate(31 32) rotate(-18) scale(.6)">
            <Accessory look={look} />
          </g>
        )}
        {(look === 'crown' || look === 'beret') && (
          <g transform="translate(65 22) rotate(7) scale(.85)">
            <Accessory look={look} />
          </g>
        )}
      </g>
      <g transform="translate(64 98) scale(.77)">
        <Accessory look={look === 'scarf' ? 'scarf' : 'bow'} />
      </g>
      <path d="M12 104c-3-22 28-23 26-1q-12 6-26 1ZM90 103c-2-22 29-21 26 1q-14 5-26-1Z" />
      <path d="M21 105v-6m8 6v-6m70 6v-6m8 6v-6" strokeWidth="2.5" />
      {happy && (
        <g className="coach-sparks" fill="#ffcb42" strokeWidth="2.5">
          <path d="M9 12Q10 25 20 27Q10 29 9 42Q7 30-2 27Q7 25 9 12Z" />
          <path d="M119 0Q120 11 129 13Q120 15 119 26Q117 15 109 13Q117 11 119 0Z" />
        </g>
      )}
    </svg>
  );
});

/** The counter above already announces progress. Ruby travels only on a solved card
 * or when advancing, never for a correction still in progress. */
export function SessionTrail({
  index,
  total,
  mood = 'waiting',
}: {
  index: number;
  total: number;
  mood?: Mood;
}) {
  // Start can be far down the setup page. Bring the counter and Stop back into view.
  useLayoutEffect(() => {
    if (window.scrollY) window.scrollTo(0, 0);
  }, []);
  const done = Math.min(total, index + Number(mood === 'correct'));
  return (
    <div className="read-progress" aria-hidden="true">
      <div className="coach-track">
        <div className="coach-path" style={{ width: `${(100 * done) / total}%` }}>
          <Coach mood={done === total ? 'done' : mood} />
        </div>
        <svg className="coach-goal" viewBox="0 0 24 24">
          <path d="M12 1l3.4 7.1 7.6 1.1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6L1 9.2l7.6-1.1z" />
        </svg>
      </div>
    </div>
  );
}
