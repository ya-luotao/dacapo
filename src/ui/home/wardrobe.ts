import { useMemo, useState } from 'react';
import { readPref, writePref } from '../../lib/localPrefs.ts';
import { usePractice } from '../practice/context.ts';

export const WARDROBE = [
  { look: 'bow', minutes: 0 },
  { look: 'daisy', minutes: 1 },
  { look: 'scarf', minutes: 5 },
  { look: 'beret', minutes: 15 },
  { look: 'glasses', minutes: 45 },
  { look: 'crown', minutes: 120 },
] as const;
export type Item = (typeof WARDROBE)[number];
const WEARING = 'dacapo.ruby.look';

/** Recheck the outfit against recorded time, including after a restore. */
export function useWardrobe() {
  const { sessions } = usePractice();
  const [chosen, setChosen] = useState(() => readPref(WEARING));
  const ms = useMemo(
    () => sessions.reduce((sum, session) => sum + session.activeMs, 0),
    [sessions],
  );
  const hearts = WARDROBE.findLastIndex((item) => ms >= item.minutes * 60_000);
  const wearing =
    WARDROBE.find((item) => item.look === chosen && item.minutes * 60_000 <= ms) ?? WARDROBE[0];

  function wear(item: Item) {
    setChosen(item.look);
    writePref(WEARING, item.look);
  }

  return { ms, hearts, wearing, wear };
}
