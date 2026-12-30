import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { LOCALES, type Locale } from '../../../i18n/locale.ts';
import { TERMS, type TermGroup, type TermInfo } from '../../../learn/terms.ts';

// The glossary's texts, one module per group and language, loaded when one of its terms is opened
// (src/learn/terms.ts lists them). Each module is a record of the group's terms by slug.

export type TermTexts = Readonly<Record<string, ComponentType>>;

type Loader = () => Promise<{ default: TermTexts }>;

const LOADERS: Readonly<Record<TermGroup, Readonly<Record<Locale, Loader>>>> = {
  intervals: {
    en: () => import('./intervals.en.tsx'),
    'zh-CN': () => import('./intervals.zh-CN.tsx'),
    'zh-TW': () => import('./intervals.zh-TW.tsx'),
    ja: () => import('./intervals.ja.tsx'),
    ko: () => import('./intervals.ko.tsx'),
    de: () => import('./intervals.de.tsx'),
  },
  keys: {
    en: () => import('./keys.en.tsx'),
    'zh-CN': () => import('./keys.zh-CN.tsx'),
    'zh-TW': () => import('./keys.zh-TW.tsx'),
    ja: () => import('./keys.ja.tsx'),
    ko: () => import('./keys.ko.tsx'),
    de: () => import('./keys.de.tsx'),
  },
  roadmap: {
    en: () => import('./roadmap.en.tsx'),
    'zh-CN': () => import('./roadmap.zh-CN.tsx'),
    'zh-TW': () => import('./roadmap.zh-TW.tsx'),
    ja: () => import('./roadmap.ja.tsx'),
    ko: () => import('./roadmap.ko.tsx'),
    de: () => import('./roadmap.de.tsx'),
  },
  tempo: {
    en: () => import('./tempo.en.tsx'),
    'zh-CN': () => import('./tempo.zh-CN.tsx'),
    'zh-TW': () => import('./tempo.zh-TW.tsx'),
    ja: () => import('./tempo.ja.tsx'),
    ko: () => import('./tempo.ko.tsx'),
    de: () => import('./tempo.de.tsx'),
  },
};

const NOTHING: ComponentType = () => null;

/** A term's text in a language, as a component that loads its group on first render. */
const textOf = (term: TermInfo, language: Locale) =>
  lazy(() =>
    LOADERS[term.group][language]().then((m) => ({ default: m.default[term.slug] ?? NOTHING })),
  );

/** Every term's text, by slug and language; nothing for a term not yet written. */
export const TERM_TEXTS: Readonly<
  Record<string, Readonly<Record<Locale, LazyExoticComponent<ComponentType>>>>
> = Object.fromEntries(
  TERMS.map((term) => [
    term.slug,
    Object.fromEntries(LOCALES.map((locale) => [locale, textOf(term, locale)])) as Readonly<
      Record<Locale, LazyExoticComponent<ComponentType>>
    >,
  ]),
);
