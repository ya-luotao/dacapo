import { useMemo } from 'react';
import {
  keyChord,
  keyTonic,
  parseProgressionPieceId,
  progressionNumerals,
  type PatternId,
  type ProgressionId,
  type ProgressionKey,
  type ProgressionSpec,
} from '../../core/progressions.ts';
import { symbolName, tonicName } from '../../core/noteNames.ts';
import { useI18n, type Locale, type Translate } from '../../i18n/index.ts';

/**
 * `ii7–V7–Imaj7`: a progression's numerals in plain text, as a title or a sentence writes them
 * (the page's serif has no superscript figures; `NumeralsText` sets them raised).
 */
export function numeralsText(id: ProgressionId): string {
  return progressionNumerals(id)
    .map((c) => `${c.numeral}${c.figure}`)
    .join('–');
}

/** `C major`, `F♯ minor`. */
export const keyName = (t: Translate, key: ProgressionKey, locale: Locale) => {
  const { tonic, mode } = keyTonic(key);
  return t(mode === 'major' ? 'harmony.key.major' : 'harmony.key.minor', {
    tonic: tonicName(tonic, mode, locale),
  });
};

/** `I–IV–V–I in C major`, `12-bar blues in B♭ major`: the name a practised progression goes by. */
function progressionTitle(
  t: Translate,
  spec: Pick<ProgressionSpec, 'progression' | 'key'>,
  locale: Locale,
) {
  const key = keyName(t, spec.key, locale);
  return spec.progression === 'blues'
    ? t('harmony.progression.title.blues', { key })
    : t('harmony.progression.title', { progression: numeralsText(spec.progression), key });
}

/** The title of a piece id that names a progression, or null for any other piece. */
export function progressionPieceTitle(
  t: Translate,
  pieceId: string,
  locale: Locale,
): string | null {
  const spec = parseProgressionPieceId(pieceId);
  return spec
    ? t('harmony.progression.piece', {
        title: progressionTitle(t, spec, locale),
        pattern: t(`harmony.pattern.${spec.pattern}`),
      })
    : null;
}

/** The progression's chords in a key as symbols, each once: `C – F – G`, `Dm7 – G7 – Cmaj7`. */
function keySymbols(id: ProgressionId, key: ProgressionKey, locale: Locale): string {
  return progressionNumerals(id)
    .map((c) => symbolName(keyChord(key, c).text, locale))
    .join(' – ');
}

export function useProgressionFormat() {
  const { t, locale } = useI18n();
  return useMemo(
    () => ({
      key: (key: ProgressionKey) => keyName(t, key, locale),
      title: (spec: Pick<ProgressionSpec, 'progression' | 'key'>) =>
        progressionTitle(t, spec, locale),
      symbols: (id: ProgressionId, key: ProgressionKey) => keySymbols(id, key, locale),
      pattern: (pattern: PatternId) => t(`harmony.pattern.${pattern}`),
      patternDetail: (pattern: PatternId) => t(`harmony.pattern.${pattern}.detail`),
      name: (id: ProgressionId) => t(`harmony.progression.${id}`),
    }),
    [t, locale],
  );
}

/** The page of a progression: `/harmony/progressions/I-IV-V-I/F%23/alberti`. */
export const progressionPath = ({ progression, key, pattern }: ProgressionSpec) =>
  `/harmony/progressions/${progression}/${encodeURIComponent(key)}/${pattern}`;
