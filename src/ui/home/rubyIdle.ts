import { useCallback, useEffect, useState } from 'react';
import { readPref, writePref } from '../../lib/localPrefs.ts';
import { useHubState } from '../input/context.ts';
import { useReducedMotion } from '../metronome/useBeatFrame.ts';
import { readReturning } from '../today/prefs.ts';

const MEMORY = 'dacapo.ruby';
// Remember the encounter on this device, but keep time away only for this open app.
let leftAt = 0;

type Mood = 'away' | 'welcome' | 'friend' | 'idle' | 'chase' | 'rest' | 'yawn' | 'sleep';

function arrival(): Mood {
  if (globalThis.document?.hidden) return 'away';
  if (Date.now() - leftAt < 5 * 60_000) return 'idle';
  const memory = readPref(MEMORY);
  if (memory === 'friend') return 'friend';
  return memory === 'met' || readReturning() ? 'welcome' : 'idle';
}

export function useRubyIdle(busy: boolean, dressing: boolean) {
  const [mood, setMood] = useState<Mood>(() => (dressing ? 'idle' : arrival()));
  const { held, sustained } = useHubState();
  const quiet = !busy && !held.size && !sustained.size;
  const reduced = useReducedMotion();

  useEffect(() => {
    // Trying on a hat is part of the current visit. Keep Ruby awake in the mirror.
    if (dressing) return;
    function remember() {
      if (readPref(MEMORY) === null) writePref(MEMORY, 'met');
    }
    function visibility() {
      if (document.hidden) leftAt = Date.now();
      setMood(arrival());
      if (!document.hidden) remember();
    }
    if (!document.hidden) remember();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      leftAt = Date.now();
    };
  }, [dressing]);

  useEffect(() => {
    if (dressing || !quiet || mood === 'away') return;
    const after = (ms: number, next: Mood) => {
      const timer = window.setTimeout(() => setMood(next), ms);
      return () => window.clearTimeout(timer);
    };
    if (mood === 'welcome' || mood === 'friend') return after(3200, 'idle');
    if (reduced) return;
    if (mood === 'idle') return after(6000, 'chase');
    if (mood === 'chase') return after(3200, 'rest');
    if (mood === 'rest') return after(5500, 'yawn');
    if (mood === 'yawn') return after(2400, 'sleep');
  }, [quiet, mood, reduced, dressing]);

  const wake = useCallback(() => {
    setMood(document.hidden ? 'away' : 'idle');
  }, []);

  function befriend() {
    wake();
    if (readPref(MEMORY) !== 'friend') writePref(MEMORY, 'friend');
  }

  const greeting = mood === 'welcome' || mood === 'friend' ? (`home.${mood}` as const) : null;
  const pose = greeting ? 'welcome' : reduced ? 'idle' : mood;
  return { pose, greeting, wake, befriend };
}
