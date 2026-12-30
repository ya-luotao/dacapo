import { describe, expect, it } from 'vitest';
import { LESSONS } from '../learn/lessons.ts';
import { TERM_GROUPS, TERMS } from '../learn/terms.ts';
import { LESSON_WORDS } from '../ui/learn/lesson.ts';
import { de } from './de.ts';
import { en, type MessageKey } from './en.ts';

// What tsc cannot see in the German texts (docs/TRANSLATING.md, "German"): a new string left in
// English, a note named the English way, a word the rest of the app does not use. The pages
// themselves, with their figures, are read in src/site/render.test.ts.

const LESSON_AND_TERM_FILES = import.meta.glob<string>(
  ['../ui/learn/lessons/*.de.tsx', '../ui/learn/terms/*.de.tsx'],
  { query: '?raw', import: 'default', eager: true },
);

/** Every German text, by where it is written. */
const TEXTS: readonly (readonly [string, string])[] = [
  ...Object.entries(de),
  ...Object.entries(LESSON_WORDS.de).map(([key, text]) => [`lessonWords.${key}`, text] as const),
  ...LESSONS.flatMap((l) => [
    [`lessons.ts ${l.slug}`, l.title.de] as const,
    [`lessons.ts ${l.slug}`, l.summary.de] as const,
  ]),
  ...TERM_GROUPS.map((g) => [`terms.ts ${g.id}`, g.title.de] as const),
  ...TERMS.flatMap((t) =>
    [t.title.de, t.summary.de, ...(t.also?.de ?? [])].map(
      (s) => [`terms.ts ${t.slug}`, s] as const,
    ),
  ),
  // Without the comments, which are in English.
  ...Object.entries(LESSON_AND_TERM_FILES).map(
    ([path, source]) => [path, source.replace(/^\s*(?:\/\/|\/?\*).*$/gm, '')] as const,
  ),
];

/** What German does not write, and what it writes instead. */
const NOT_GERMAN: readonly (readonly [string, RegExp])[] = [
  // Notes, keys and chords.
  ['a note is Fis4 or Es4, never F♯4 or E♭4', /(?<![\p{L}\d])[A-G][♯♭]\d(?!\d*[♯♭])/u],
  ['a key is C-Dur, a-Moll or Es-Dur', /(?<!\p{L})[A-H][♯♭]? (?:major|minor|sharp|flat)\b/u],
  ['a key is Fis-Dur, never F♯-Dur', /(?<!\p{L})[A-H][♯♭]-(?:Dur|Moll)/u],
  ['the tonic of a minor key is small: a-Moll', /(?<!\p{L})[A-H](?:is|es|s)?-Moll/u],
  ['the tonic of a major key is a capital: C-Dur', /(?<!\p{L})[a-h](?:is|es|s)?-Dur/u],
  ['a chord on B natural is H: H7, Hm', /(?<!\p{L})B(?:7|m(?!\p{L})|m7|dim|maj7|sus)/u],
  [
    'a chord over B natural is G/H',
    /(?<!\p{L})[A-H](?:[♯♭]|m|maj|min|dim|aug|sus|add|[°+\d])*\/B(?![\p{L}♭𝄫])/u,
  ],
  // The words of the glossary in docs/TRANSLATING.md.
  ['the learner is du', /(?<=[\p{Ll},] )(?:Sie|Ihnen)(?!\p{L})/u],
  ['what is played wrong is a falscher Ton', /(?<!\p{L})falschen? Noten/u],
  ['the plural is Arpeggien', /Arpeggios/u],
  ['a fragment to sight-read is an Übungsstück', /(?<!\p{L})Fragmente?n?(?!\p{L})/u],
  ['the word is Anschlagstärke', /Velocity-(?!Stufen)/u],
  ['the spelling is Tschaikowsky', /Tschaikowski/u],
  // Typography.
  ['write 3 Mal', /\d-mal/u],
  ['a space goes before …', /(?<=\p{Ll}{3})(?<!Schnurr)…/u],
  ['write … as one character', /\p{L}\.\.\./u],
  ['a space goes before %', /[\d}]%/u],
];

describe('the German texts', () => {
  it.each(NOT_GERMAN)('keep the rule: %s', (_rule, wrong) => {
    const found = TEXTS.flatMap(([where, text]) => {
      const at = text.search(wrong);
      return at < 0 ? [] : [`${where}: ${text.slice(Math.max(0, at - 20), at + 30)}`];
    });
    expect(found).toEqual([]);
  });

  it('leave no sentence in English', () => {
    // A title, a name or a licence may be the same in both; three words in a row are otherwise a
    // string that was copied and not translated.
    const same = (Object.keys(en) as MessageKey[]).filter(
      (key) =>
        de[key] === en[key] &&
        !/^library\..*\.(?:title|composer)$|^about\.|^settings\.noteNames\.solfege$/.test(key) &&
        (en[key].replace(/\{\w+\}/g, '').match(/\p{L}{2,}/gu) ?? []).length > 2,
    );
    expect(same).toEqual([]);
  });
});

describe('a name on the screen', () => {
  const SOURCES = import.meta.glob<string>(['../ui/**/*.{ts,tsx}', '../site/**/*.{ts,tsx}'], {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  const shown = Object.entries(SOURCES).filter(([path]) => !path.includes('.test.'));

  it('of a note comes from useNoteNames or createNoteNames, not from core/note.ts', () => {
    // Those of core/note.ts are the English ones, for ids and files. The one module that takes
    // them builds chord symbols, which go through symbolName (below).
    const found = shown
      .filter(([path]) => path !== '../ui/learn/harmony.ts')
      .flatMap(([path, source]) =>
        [...source.matchAll(/import \{([^}]*)\} from '[./]*core\/note\.ts'/g)]
          .flatMap((m) => m[1]!.match(/\b(?:formatPitch|letterName|midiName)\b/g) ?? [])
          .map((name) => `${path}: ${name}`),
      );
    expect(found).toEqual([]);
  });

  it('of a chord goes through symbolName, which makes B an H', () => {
    const found = shown.flatMap(([path, source]) =>
      [...source.matchAll(/(.{0,40})\b(?<!function )(?:formatSymbol|noteLetter|chordSymbol)\(/g)]
        .filter((m) => !m[1]!.endsWith('symbolName('))
        .map((m) => `${path}: ${m[0]}`),
    );
    expect(found).toEqual([]);
  });
});
