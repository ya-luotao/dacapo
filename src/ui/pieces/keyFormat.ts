import { useMemo } from 'react';
import { tonicName } from '../../core/noteNames.ts';
import { keyTonic, type KeyMode, type PieceKey } from '../../core/transpose.ts';
import { useI18n, type Locale, type Translate } from '../../i18n/index.ts';

// How the Key control names keys and transpositions (docs/HARMONY.md, "Transposing (H4)").

/** A transposition as a signed number of semitones: `+2`, `−3` (a true minus sign). */
export const shiftText = (semitones: number) =>
  semitones < 0 ? `−${-semitones}` : `+${semitones}`;

/**
 * `B minor`, `F♯ major`; `G major / E minor` where the score does not tell its mode (the two keys
 * of its signature).
 */
export function keyName(t: Translate, key: PieceKey, locale: Locale): string {
  const named = (mode: KeyMode) =>
    t(`harmony.key.${mode}`, { tonic: tonicName(keyTonic(key.fifths, mode), mode, locale) });
  const major = named('major');
  const minor = named('minor');
  if (key.mode === 'major') return major;
  if (key.mode === 'minor') return minor;
  return t('pieces.key.either', { major, minor });
}

export function useKeyName(): (key: PieceKey) => string {
  const { t, locale } = useI18n();
  return useMemo(() => (key: PieceKey) => keyName(t, key, locale), [t, locale]);
}
