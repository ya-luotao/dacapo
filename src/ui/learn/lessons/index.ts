import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { LessonLanguage } from '../../../learn/lessons.ts';

// Each lesson's text, per language, loaded when it is opened (src/learn/lessons.ts lists them).

type Loader = () => Promise<{ default: ComponentType }>;

const LOADERS: Readonly<Record<string, Readonly<Record<LessonLanguage, Loader>>>> = {
  keyboard: {
    en: () => import('./keyboard.en.tsx'),
    'zh-CN': () => import('./keyboard.zh-CN.tsx'),
    'zh-TW': () => import('./keyboard.zh-TW.tsx'),
    ja: () => import('./keyboard.ja.tsx'),
    ko: () => import('./keyboard.ko.tsx'),
    de: () => import('./keyboard.de.tsx'),
  },
  staff: {
    en: () => import('./staff.en.tsx'),
    'zh-CN': () => import('./staff.zh-CN.tsx'),
    'zh-TW': () => import('./staff.zh-TW.tsx'),
    ja: () => import('./staff.ja.tsx'),
    ko: () => import('./staff.ko.tsx'),
    de: () => import('./staff.de.tsx'),
  },
  landmarks: {
    en: () => import('./landmarks.en.tsx'),
    'zh-CN': () => import('./landmarks.zh-CN.tsx'),
    'zh-TW': () => import('./landmarks.zh-TW.tsx'),
    ja: () => import('./landmarks.ja.tsx'),
    ko: () => import('./landmarks.ko.tsx'),
    de: () => import('./landmarks.de.tsx'),
  },
  rhythm: {
    en: () => import('./rhythm.en.tsx'),
    'zh-CN': () => import('./rhythm.zh-CN.tsx'),
    'zh-TW': () => import('./rhythm.zh-TW.tsx'),
    ja: () => import('./rhythm.ja.tsx'),
    ko: () => import('./rhythm.ko.tsx'),
    de: () => import('./rhythm.de.tsx'),
  },
  'sharps-and-flats': {
    en: () => import('./sharps-and-flats.en.tsx'),
    'zh-CN': () => import('./sharps-and-flats.zh-CN.tsx'),
    'zh-TW': () => import('./sharps-and-flats.zh-TW.tsx'),
    ja: () => import('./sharps-and-flats.ja.tsx'),
    ko: () => import('./sharps-and-flats.ko.tsx'),
    de: () => import('./sharps-and-flats.de.tsx'),
  },
  'major-scale': {
    en: () => import('./major-scale.en.tsx'),
    'zh-CN': () => import('./major-scale.zh-CN.tsx'),
    'zh-TW': () => import('./major-scale.zh-TW.tsx'),
    ja: () => import('./major-scale.ja.tsx'),
    ko: () => import('./major-scale.ko.tsx'),
    de: () => import('./major-scale.de.tsx'),
  },
  inside: {
    en: () => import('./inside.en.tsx'),
    'zh-CN': () => import('./inside.zh-CN.tsx'),
    'zh-TW': () => import('./inside.zh-TW.tsx'),
    ja: () => import('./inside.ja.tsx'),
    ko: () => import('./inside.ko.tsx'),
    de: () => import('./inside.de.tsx'),
  },
  posture: {
    en: () => import('./posture.en.tsx'),
    'zh-CN': () => import('./posture.zh-CN.tsx'),
    'zh-TW': () => import('./posture.zh-TW.tsx'),
    ja: () => import('./posture.ja.tsx'),
    ko: () => import('./posture.ko.tsx'),
    de: () => import('./posture.de.tsx'),
  },
  'rhythm-2': {
    en: () => import('./rhythm-2.en.tsx'),
    'zh-CN': () => import('./rhythm-2.zh-CN.tsx'),
    'zh-TW': () => import('./rhythm-2.zh-TW.tsx'),
    ja: () => import('./rhythm-2.ja.tsx'),
    ko: () => import('./rhythm-2.ko.tsx'),
    de: () => import('./rhythm-2.de.tsx'),
  },
  'minor-keys': {
    en: () => import('./minor-keys.en.tsx'),
    'zh-CN': () => import('./minor-keys.zh-CN.tsx'),
    'zh-TW': () => import('./minor-keys.zh-TW.tsx'),
    ja: () => import('./minor-keys.ja.tsx'),
    ko: () => import('./minor-keys.ko.tsx'),
    de: () => import('./minor-keys.de.tsx'),
  },
  dynamics: {
    en: () => import('./dynamics.en.tsx'),
    'zh-CN': () => import('./dynamics.zh-CN.tsx'),
    'zh-TW': () => import('./dynamics.zh-TW.tsx'),
    ja: () => import('./dynamics.ja.tsx'),
    ko: () => import('./dynamics.ko.tsx'),
    de: () => import('./dynamics.de.tsx'),
  },
  pedals: {
    en: () => import('./pedals.en.tsx'),
    'zh-CN': () => import('./pedals.zh-CN.tsx'),
    'zh-TW': () => import('./pedals.zh-TW.tsx'),
    ja: () => import('./pedals.ja.tsx'),
    ko: () => import('./pedals.ko.tsx'),
    de: () => import('./pedals.de.tsx'),
  },
  ornaments: {
    en: () => import('./ornaments.en.tsx'),
    'zh-CN': () => import('./ornaments.zh-CN.tsx'),
    'zh-TW': () => import('./ornaments.zh-TW.tsx'),
    ja: () => import('./ornaments.ja.tsx'),
    ko: () => import('./ornaments.ko.tsx'),
    de: () => import('./ornaments.de.tsx'),
  },
  chords: {
    en: () => import('./chords.en.tsx'),
    'zh-CN': () => import('./chords.zh-CN.tsx'),
    'zh-TW': () => import('./chords.zh-TW.tsx'),
    ja: () => import('./chords.ja.tsx'),
    ko: () => import('./chords.ko.tsx'),
    de: () => import('./chords.de.tsx'),
  },
  practising: {
    en: () => import('./practising.en.tsx'),
    'zh-CN': () => import('./practising.zh-CN.tsx'),
    'zh-TW': () => import('./practising.zh-TW.tsx'),
    ja: () => import('./practising.ja.tsx'),
    ko: () => import('./practising.ko.tsx'),
    de: () => import('./practising.de.tsx'),
  },
  styles: {
    en: () => import('./styles.en.tsx'),
    'zh-CN': () => import('./styles.zh-CN.tsx'),
    'zh-TW': () => import('./styles.zh-TW.tsx'),
    ja: () => import('./styles.ja.tsx'),
    ko: () => import('./styles.ko.tsx'),
    de: () => import('./styles.de.tsx'),
  },
};

/** The lessons' texts as components that load on first render. */
export const LESSON_TEXTS: Readonly<
  Record<string, Readonly<Record<LessonLanguage, LazyExoticComponent<ComponentType>>>>
> = Object.fromEntries(
  Object.entries(LOADERS).map(([slug, byLanguage]) => [
    slug,
    {
      en: lazy(byLanguage.en),
      'zh-CN': lazy(byLanguage['zh-CN']),
      'zh-TW': lazy(byLanguage['zh-TW']),
      ja: lazy(byLanguage.ja),
      ko: lazy(byLanguage.ko),
      de: lazy(byLanguage.de),
    },
  ]),
);
