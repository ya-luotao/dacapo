// The site's pages, drawn once (docs/SITE.md): the lessons' own texts and figures, the Learn page
// and the home page as the app has them, and the library's entries, rendered to HTML inside
// stand-ins for what a page without scripts has no use for (the input, the practice store, the
// router). So what a page says cannot drift from what the app says.

import type { ComponentType, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Router, type BaseLocationHook } from 'wouter';
import type { PieceKey } from '../core/transpose.ts';
import { I18nContext, type Translate } from '../i18n/context.ts';
import { LOCALE_NAMES, type Locale } from '../i18n/locale.ts';
import { createInputSystem } from '../input/index.ts';
import {
  isExtra,
  lessonBySlug,
  lessonLanguage,
  LESSONS,
  neighbours,
  type LessonInfo,
  type LessonLanguage,
} from '../learn/lessons.ts';
import {
  BUILT_IN,
  builtInPiece,
  type BuiltInId,
  type BuiltInPiece,
} from '../pieces/library/index.ts';
import { BrandMark } from '../ui/BrandMark.tsx';
import { Footer } from '../ui/Footer.tsx';
import { KeeptimeRecommendation } from '../ui/KeeptimeRecommendation.tsx';
import { CONTENTS, Landing } from './Landing.tsx';
import { InputContext } from '../ui/input/context.ts';
import { LearnPage } from '../ui/learn/LearnPage.tsx';
import { LessonProvider } from '../ui/learn/kit.tsx';
import { TermEntry, TermsList } from '../ui/learn/TermEntry.tsx';
import type { TermTexts } from '../ui/learn/terms/index.ts';
import { termBySlug, TERMS, type TermInfo } from '../learn/terms.ts';
import { createPieceFormat } from '../ui/pieces/format.ts';
import { keyName } from '../ui/pieces/keyFormat.ts';
import { PracticeContext } from '../ui/practice/context.ts';
import { createPracticeStore, type PracticeStore } from '../ui/practice/store.ts';
import {
  appPath,
  homePath,
  lessonPath,
  lessonsPath,
  piecePath,
  piecesPath,
  scorePath,
  termPath,
  termsPath,
} from './addresses.ts';
import {
  absolute,
  documentOf,
  hasAddress,
  href,
  partOfSite,
  structuredData,
  type Crumb,
  type Site,
  type Thing,
} from './document.ts';
import {
  homeAlternates,
  pageForRoute,
  siteLessons,
  type Alternate,
  type SitePage,
} from './pages.ts';
import { pageI18n, translator } from './words.ts';

// --- Stand-ins --------------------------------------------------------------------------------

/** The app's input, never started: no key is held, nothing sounds and nothing listens. */
const INPUT = createInputSystem();

/**
 * The practice store of someone who has never practised here, its records read: the Learn page
 * says which lesson comes first, and the home page is the first visit's.
 */
const STORE: PracticeStore = (() => {
  const store = createPracticeStore();
  const status = { state: 'saved', loaded: true, read: true, persisted: null } as const;
  return { ...store, getStatus: () => status };
})();

/**
 * A link as a page writes it: to the page that stands for the route in this language, when there
 * is one, else into the app at that route.
 */
function linkTo(site: Site, locale: Locale, route: string): string {
  return href(site, pageForRoute(locale, route) ?? appPath(locale, route));
}

const nowhere = () => undefined;

/** What the app's own components need around them, for one page in one language. */
function Around({
  site,
  locale,
  route,
  children,
}: {
  site: Site;
  locale: Locale;
  /** The app's route this page stands for. */
  route: string;
  children: ReactNode;
}) {
  // No address bar to follow: the route is given, and a link is written out, never followed.
  const hook: BaseLocationHook = Object.assign((): [string, () => void] => [route, nowhere], {
    searchHook: () => '',
  });
  return (
    <Router hook={hook} hrefs={(to: string) => linkTo(site, locale, to)}>
      <I18nContext value={pageI18n(locale)}>
        <InputContext value={INPUT}>
          <PracticeContext value={STORE}>{children}</PracticeContext>
        </InputContext>
      </I18nContext>
    </Router>
  );
}

// --- The frame of every page ------------------------------------------------------------------

function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 16 10" aria-hidden="true" focusable="false">
      <path d="M1 5h13M10 1l4 4-4 4" />
    </svg>
  );
}

/** The trail's names: the site, the list, the page. */
function crumbsOf(page: SitePage, t: Translate, name: string): Crumb[] {
  const home: Crumb = { name: t('app.name'), path: homePath(page.locale) };
  const lessons: Crumb = { name: t('site.lessons'), path: lessonsPath(page.locale) };
  const pieces: Crumb = { name: t('pieces.title'), path: piecesPath(page.locale) };
  const terms: Crumb = { name: t('terms.title'), path: termsPath(page.locale) };
  const here: Crumb = { name, path: page.path };
  switch (page.kind) {
    case 'home':
      return [here];
    case 'lessons':
    case 'pieces':
      return [home, here];
    case 'lesson':
    case 'terms':
      return [home, lessons, here];
    case 'term':
      return [home, lessons, terms, here];
    case 'piece':
      return [home, pieces, here];
  }
}

/** The page in every language it exists in, by the languages' own names. */
function Languages({
  site,
  locale,
  alternates,
}: {
  site: Site;
  locale: Locale;
  alternates: readonly Alternate[];
}) {
  const t = translator(locale);
  return (
    <nav className="site-languages" aria-label={t('site.languages')}>
      <ul>
        {alternates
          .filter((alternate) => alternate.hreflang !== 'x-default')
          .map((alternate) => {
            const language = alternate.hreflang as Locale;
            return (
              <li key={language}>
                {language === locale ? (
                  <span lang={language} aria-current="page">
                    {LOCALE_NAMES[language]}
                  </span>
                ) : (
                  <a
                    // The app's own page follows the visitor's language: asked for by name
                    // here, English is said.
                    href={href(site, alternate.path === '' ? '?lang=en' : alternate.path)}
                    hrefLang={language}
                    lang={language}
                  >
                    {LOCALE_NAMES[language]}
                  </a>
                )}
              </li>
            );
          })}
      </ul>
    </nav>
  );
}

/**
 * The page around its content: the brand as the way home, the lessons and the pieces, the trail,
 * the page in its other languages, and the app's own footer.
 */
function Frame({
  page,
  site,
  crumbs,
  children,
}: {
  page: SitePage;
  site: Site;
  crumbs: readonly Crumb[];
  children: ReactNode;
}) {
  const t = translator(page.locale);
  const nav: readonly { path: string; label: string; active: boolean }[] = [
    {
      path: lessonsPath(page.locale),
      label: t('site.lessons'),
      active: page.kind === 'lesson' || page.kind === 'lessons',
    },
    {
      path: termsPath(page.locale),
      label: t('terms.title'),
      active: page.kind === 'terms' || page.kind === 'term',
    },
    {
      path: piecesPath(page.locale),
      label: t('pieces.title'),
      active: page.kind === 'piece' || page.kind === 'pieces',
    },
  ];
  return (
    <div id="root">
      <a href="#main" className="skip-link">
        {t('nav.skip')}
      </a>
      <header className="header">
        <div className="header-inner">
          <a href={linkTo(site, page.locale, '/')} className="brand">
            <BrandMark className="brand-mark" />
            <span className="visually-hidden">{t('app.name')}</span>
          </a>
          <nav aria-label={t('nav.label')}>
            <ul className="nav">
              {nav.map((item) => (
                <li key={item.path}>
                  <a
                    href={href(site, item.path)}
                    className={item.active ? 'nav-link is-active' : 'nav-link'}
                    aria-current={page.path === item.path ? 'page' : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="main" id="main">
        {crumbs.length > 1 && (
          <nav className="site-crumbs" aria-label={t('site.breadcrumb')}>
            <ol>
              {crumbs.map((crumb, i) => (
                <li key={crumb.path} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
                  {i === crumbs.length - 1 ? (
                    crumb.name
                  ) : (
                    <a href={href(site, crumb.path)}>{crumb.name}</a>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
        <Languages site={site} locale={page.locale} alternates={page.alternates} />
      </main>
      <Footer />
    </div>
  );
}

/** The whole document of a page: its frame and content drawn, its head written. */
function finish(
  page: SitePage,
  site: Site,
  route: string,
  crumbs: readonly Crumb[],
  thing: (site: Site & { origin: string }) => Thing | readonly Thing[],
  content: ReactNode,
): string {
  const body = renderToStaticMarkup(
    <Around site={site} locale={page.locale} route={route}>
      <Frame page={page} site={site} crumbs={crumbs}>
        {content}
      </Frame>
    </Around>,
  );
  const data = hasAddress(site) ? structuredData(site, thing(site), crumbs) : null;
  return documentOf(page, site, body, data, translator(page.locale)('site.card.alt'));
}

/** High-intent rhythm/tempo pages that carry a quiet Keeptime companion link. */
const KEEPTIME_LESSONS: ReadonlySet<string> = new Set(['rhythm', 'rhythm-2']);
const KEEPTIME_TERMS: ReadonlySet<string> = new Set([
  'tempo',
  'metronome-mark',
  'grave',
  'largo',
  'larghetto',
  'adagio',
  'andante',
  'moderato',
  'allegro',
  'presto',
  'prestissimo',
  'ritardando',
  'accelerando',
  'a-tempo',
  'rubato',
]);

/** Built-in pieces paired with each lesson for bidirectional lesson ↔ piece navigation. */
const LESSON_PIECES: Readonly<Record<string, readonly BuiltInId[]>> = {
  keyboard: ['turk-aller-anfang', 'beethoven-ode-to-joy', 'trad-twinkle-twinkle'],
  staff: ['turk-aller-anfang', 'beethoven-ode-to-joy', 'beyer-kinderlied'],
  landmarks: ['turk-muntere-knabe', 'czerny-op599-no11', 'turk-hans-ohne-sorgen'],
  rhythm: ['beethoven-ode-to-joy', 'turk-matt-und-krank', 'petzold-minuet-in-g'],
  'sharps-and-flats': ['turk-hans-ohne-sorgen', 'turk-bey-der-wiege', 'petzold-minuet-in-g'],
  'major-scale': ['petzold-minuet-in-g', 'bach-musette-in-d', 'turk-bey-der-wiege'],
  posture: ['turk-aller-anfang', 'czerny-op599-no11', 'schumann-melodie'],
  'rhythm-2': ['beyer-op101-no66', 'lyte-row-your-boat', 'beethoven-fur-elise'],
  'minor-keys': [
    'petzold-minuet-in-g-minor',
    'tchaikovsky-old-french-song',
    'beethoven-fur-elise',
    'chopin-prelude-in-c-minor',
    'chopin-prelude-in-e-minor',
    'bach-invention-in-d-minor',
    'trad-god-rest-ye-merry',
    'trad-greensleeves',
  ],
  dynamics: [
    'schumann-soldiers-march',
    'burgmuller-arabesque',
    'burgmuller-candeur',
    'burgmuller-la-pastorale',
    'schumann-melodie',
    'grieg-arietta',
  ],
  pedals: [
    'beethoven-fur-elise',
    'tchaikovsky-morning-prayer',
    'chopin-prelude-in-a',
    'grieg-arietta',
    'chopin-prelude-in-c-minor',
    'chopin-prelude-in-e-minor',
    'mendelssohn-venetian-boat-song',
  ],
  ornaments: [
    'petzold-minuet-in-g',
    'petzold-minuet-in-g-minor',
    'burgmuller-la-pastorale',
    'chopin-prelude-in-e-minor',
    'bach-invention-in-d-minor',
    'mendelssohn-venetian-boat-song',
  ],
  chords: [
    'trad-twinkle-twinkle',
    'trad-amazing-grace',
    'pierpont-jingle-bells',
    'trad-greensleeves',
    'trad-all-through-the-night',
    'bach-prelude-in-c',
  ],
  practising: ['schumann-melodie', 'burgmuller-candeur', 'bach-prelude-in-c'],
  styles: [
    'petzold-minuet-in-g',
    'beethoven-ode-to-joy',
    'beethoven-fur-elise',
    'tchaikovsky-old-french-song',
    'satie-gymnopedie-1',
  ],
  inside: ['chopin-prelude-in-c-minor', 'satie-gymnopedie-1', 'beethoven-fur-elise'],
};

function relatedPieces(slug: string): BuiltInPiece[] {
  return (LESSON_PIECES[slug] ?? [])
    .map((id) => builtInPiece(id))
    .filter((piece): piece is BuiltInPiece => piece !== undefined);
}

function relatedLessons(piece: BuiltInPiece, sheet: PieceSheet): LessonInfo[] {
  const slugs: string[] = [];
  const add = (slug: string) => {
    if (!slugs.includes(slug)) slugs.push(slug);
  };
  for (const [slug, ids] of Object.entries(LESSON_PIECES)) {
    if (ids.includes(piece.id)) add(slug);
  }
  if (piece.leadSheet) {
    add('chords');
    add('major-scale');
    add('rhythm');
  }
  if (sheet.key.mode === 'minor') add('minor-keys');
  if (sheet.times.some((time) => time === '6/8' || time === '3/8')) add('rhythm-2');
  if (sheet.fingering) add('posture');
  if (piece.level === 0) add('staff');
  if (slugs.length < 2) {
    add(piece.level <= 1 ? 'landmarks' : 'practising');
    add('dynamics');
  }
  return slugs
    .slice(0, 4)
    .map((slug) => lessonBySlug(slug))
    .filter((lesson): lesson is LessonInfo => lesson !== undefined && lesson.ready);
}

// --- The home page and the lessons ------------------------------------------------------------

function renderHome(page: SitePage, site: Site): string {
  const t = translator(page.locale);
  return finish(
    page,
    site,
    '/',
    crumbsOf(page, t, t('app.name')),
    (at) => {
      const url = absolute(at, page.path);
      const websiteId = `${url}#website`;
      const card = absolute(at, 'social-card.png');
      return [
        {
          '@type': 'WebSite',
          '@id': websiteId,
          name: t('app.name'),
          url,
          description: page.description,
          inLanguage: page.locale,
        },
        {
          '@type': 'WebApplication',
          name: t('app.name'),
          url,
          isPartOf: { '@id': websiteId },
          description: page.description,
          applicationCategory: 'EducationalApplication',
          applicationSubCategory: 'Music education',
          operatingSystem: 'Web',
          inLanguage: page.locale,
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          license: 'https://opensource.org/licenses/MIT',
          image: card,
          screenshot: card,
          featureList: CONTENTS.map((item) => `${t(item.title)}: ${t(item.text)}`),
          sameAs: ['https://github.com/ya-luotao/dacapo'],
        },
      ];
    },
    <Landing />,
  );
}

function renderLessons(page: SitePage, site: Site): string {
  const language = page.locale;
  const t = translator(language);
  const lessons = siteLessons();
  return finish(
    page,
    site,
    '/learn',
    crumbsOf(page, t, t('site.lessons')),
    (at) => ({
      '@type': 'CollectionPage',
      name: t('learn.title'),
      url: absolute(at, page.path),
      description: page.description,
      inLanguage: language,
      isPartOf: partOfSite(at),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: lessons.length,
        itemListElement: lessons.map((lesson, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: lesson.title[language],
          url: absolute(at, lessonPath(language, lesson.slug)),
        })),
      },
    }),
    <LearnPage />,
  );
}

/** Each lesson's text, per language: the modules the app loads when a lesson is opened. */
const TEXTS = import.meta.glob<{ default: ComponentType }>('../ui/learn/lessons/*.tsx', {
  eager: true,
});

/** The component of a lesson's text; a lesson in the list without one is a mistake in the build. */
export function lessonText(slug: string, language: LessonLanguage): ComponentType {
  const text = TEXTS[`../ui/learn/lessons/${slug}.${language}.tsx`]?.default;
  if (!text) throw new Error(`The lesson ${slug} has no text in ${language}.`);
  return text;
}

const ENTITIES: Readonly<Record<string, string>> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
};

/** The sections of a lesson as drawn: the `h2` of each `Section`, its id and its words. */
export function headingsOf(html: string): { id: string; title: string }[] {
  return [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((match) => ({
    id: match[1]!,
    title: match[2]!
      .replace(/<[^>]+>/g, '')
      .replace(/&(?:amp|lt|gt|quot|#x27);/g, (entity) => ENTITIES[entity]!),
  }));
}

/**
 * A lesson as the app shows it when it opens: its text and its figures, drawn once without their
 * controls, a line in place of each exercise.
 */
export function lessonBody(site: Site, slug: string, language: LessonLanguage): string {
  const Text = lessonText(slug, language);
  let exercise = 0;
  const staticExerciseHref = () =>
    href(site, appPath(language, `/learn/${slug}?exercise=${++exercise}`));
  return renderToStaticMarkup(
    <Around site={site} locale={language} route={`/learn/${slug}`}>
      <LessonProvider
        slug={slug}
        language={language}
        staticPage
        staticExerciseHref={staticExerciseHref}
      >
        <Text />
      </LessonProvider>
    </Around>,
  );
}

function OpenInApp({
  site,
  locale,
  route,
  label,
  note,
  large = false,
}: {
  site: Site;
  locale: Locale;
  route: string;
  label: string;
  note?: string;
  large?: boolean;
}) {
  return (
    <div className="site-open">
      <a
        href={href(site, appPath(locale, route))}
        className={large ? 'button button-primary button-large' : 'button button-primary'}
      >
        {label}
        <Arrow />
      </a>
      {note && <p className="help">{note}</p>}
    </div>
  );
}

function renderLesson(page: SitePage, site: Site, lesson: LessonInfo): string {
  const language = page.locale;
  const t = translator(language);
  const body = lessonBody(site, lesson.slug, language);
  const headings = headingsOf(body);
  const number = LESSONS.indexOf(lesson) + 1;
  const { previous, next } = neighbours(lesson.slug);
  const lessonTerms = TERMS.filter((term) => term.lessons.includes(lesson.slug));
  const lessonPieces = relatedPieces(lesson.slug);
  const title = lesson.title[language];
  const lessonLink = (to: LessonInfo) => href(site, lessonPath(language, to.slug));
  const open = (
    <OpenInApp
      site={site}
      locale={language}
      route={`/learn/${lesson.slug}`}
      label={t('site.lesson.open')}
    />
  );
  return finish(
    page,
    site,
    `/learn/${lesson.slug}`,
    crumbsOf(page, t, title),
    (at) => ({
      '@type': 'LearningResource',
      name: title,
      description: lesson.summary[language],
      url: absolute(at, page.path),
      inLanguage: language,
      learningResourceType: 'lesson',
      educationalLevel: 'beginner',
      timeRequired: `PT${lesson.minutes}M`,
      isAccessibleForFree: true,
      isPartOf: partOfSite(at),
    }),
    <article className="lesson" lang={language}>
      <aside className="lesson-rail">
        <a href={href(site, lessonsPath(language))} className="lesson-back">
          <svg viewBox="0 0 6 10" aria-hidden="true">
            <path d="M5 1L1 5l4 4" />
          </svg>
          {t('learn.all')}
        </a>
        {headings.length > 0 && (
          <nav className="lesson-toc" aria-label={t('learn.contents')}>
            <p className="eyebrow">{t('learn.contents')}</p>
            <ol>
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`}>{heading.title}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </aside>

      <div className="lesson-main">
        <header className="lesson-head">
          <p className="eyebrow">
            {isExtra(lesson.slug) ? t('learn.extra') : t('learn.lesson', { n: number })} ·{' '}
            {t('learn.minutes', { n: lesson.minutes })}
          </p>
          <h1>{title}</h1>
          <p className="lesson-lede">{lesson.summary[language]}</p>
          <OpenInApp
            site={site}
            locale={language}
            route={`/learn/${lesson.slug}`}
            label={t('site.lesson.open')}
            note={t('site.lesson.note')}
          />
        </header>

        <div className="lesson-body" dangerouslySetInnerHTML={{ __html: body }} />

        <footer className="lesson-end">
          {open}
          {lessonTerms.length > 0 && (
            <section className="lesson-terms" aria-labelledby="site-lesson-terms">
              <h2 id="site-lesson-terms">{t('site.lesson.terms')}</h2>
              <ul>
                {lessonTerms.map((term) => (
                  <li key={term.slug}>
                    <a href={href(site, termPath(language, term.slug))}>{term.title[language]}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {lessonPieces.length > 0 && (
            <section className="lesson-terms" aria-labelledby="site-lesson-pieces">
              <h2 id="site-lesson-pieces">{t('site.lesson.pieces')}</h2>
              <ul>
                {lessonPieces.map((piece) => (
                  <li key={piece.id}>
                    <a href={href(site, piecePath(language, piece.id))}>
                      {t(`library.${piece.id}.title`)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {KEEPTIME_LESSONS.has(lesson.slug) && <KeeptimeRecommendation />}
          <nav className="lesson-pager" aria-label={t('learn.all')}>
            {previous ? (
              <a href={lessonLink(previous)} className="lesson-pager-link">
                <span className="eyebrow">{t('learn.previous')}</span>
                <span className="lesson-pager-title">{previous.title[language]}</span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a href={lessonLink(next)} className="lesson-pager-link is-next">
                <span className="eyebrow">{t('learn.next')}</span>
                <span className="lesson-pager-title">{next.title[language]}</span>
              </a>
            )}
          </nav>
        </footer>
      </div>
    </article>,
  );
}

// --- The pieces -------------------------------------------------------------------------------

/** What a piece's page says of its score, read from the file when the site is built. */
export interface PieceSheet {
  /** Written bars. */
  bars: number;
  key: PieceKey;
  /** Its time signatures in the order they first appear: `3/4`. */
  times: readonly string[];
  /** Whether the file carries a public-domain edition's fingering, our arrangement's, or none. */
  fingering: 'edition' | 'arrangement' | 'none';
  /** The engraved score's size in CSS pixels, and the languages with an image of their own. */
  image: { width: number; height: number; own: readonly Locale[] };
}

export type PieceSheets = ReadonlyMap<BuiltInId, PieceSheet>;

function sheetOf(sheets: PieceSheets, id: BuiltInId): PieceSheet {
  const sheet = sheets.get(id);
  if (!sheet) throw new Error(`The piece ${id} has no score to show.`);
  return sheet;
}

/** Built-in pieces in the order the Pieces page lists them: graded pieces, then lead sheets. */
function orderedPieces(): BuiltInPiece[] {
  const pieces = BUILT_IN.filter((piece) => !piece.leadSheet);
  const leadSheets = BUILT_IN.filter((piece) => piece.leadSheet).sort((a, b) => a.level - b.level);
  const levels = [...new Set(pieces.map((piece) => piece.level))].sort((a, b) => a - b);
  return [...levels.flatMap((n) => pieces.filter((piece) => piece.level === n)), ...leadSheets];
}

function pieceNeighbours(id: BuiltInId): { previous?: BuiltInPiece; next?: BuiltInPiece } {
  const ordered = orderedPieces();
  const at = ordered.findIndex((piece) => piece.id === id);
  if (at < 0) return {};
  return { previous: ordered[at - 1], next: ordered[at + 1] };
}

function renderPieces(page: SitePage, site: Site): string {
  const t = translator(page.locale);
  const level = createPieceFormat(t, page.locale, []).level;
  const pieces = BUILT_IN.filter((piece) => !piece.leadSheet);
  const leadSheets = BUILT_IN.filter((piece) => piece.leadSheet).sort((a, b) => a.level - b.level);
  const levels = [...new Set(pieces.map((piece) => piece.level))].sort((a, b) => a - b);
  const ordered = orderedPieces();
  // The library's own list (ui/pieces/Library.tsx), each piece leading to its page.
  const group = (
    id: string,
    label: string,
    list: readonly BuiltInPiece[],
    help: string | null,
    eachLevel: boolean,
  ) => (
    <section key={id} className="library-level" aria-labelledby={id}>
      <h2 id={id} className="library-level-name">
        {label}
      </h2>
      <div>
        {help && <p className="library-level-help">{help}</p>}
        <ul className="library-list">
          {list.map((piece) => (
            <li key={piece.id}>
              <a href={href(site, piecePath(page.locale, piece.id))} className="library-piece">
                <span className="library-piece-title">{t(`library.${piece.id}.title`)}</span>{' '}
                <span className="library-piece-composer">{t(`library.${piece.id}.composer`)}</span>{' '}
                <span className="library-piece-style">
                  {eachLevel && `${level(piece.level)} · `}
                  {t(`library.${piece.id}.style`)}
                </span>{' '}
                <span className="library-piece-note">{t(`library.${piece.id}.note`)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
  return finish(
    page,
    site,
    '/pieces',
    crumbsOf(page, t, t('pieces.title')),
    (at) => ({
      '@type': 'CollectionPage',
      name: t('pieces.title'),
      url: absolute(at, page.path),
      description: page.description,
      inLanguage: page.locale,
      isPartOf: partOfSite(at),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: ordered.length,
        itemListElement: ordered.map((piece, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t(`library.${piece.id}.title`),
          url: absolute(at, piecePath(page.locale, piece.id)),
        })),
      },
    }),
    <section className="site-pieces">
      <h1>{t('pieces.title')}</h1>
      <p className="learn-lede">{page.description}</p>
      <div className="library">
        {levels.map((n) =>
          group(
            `level-${n}`,
            level(n),
            pieces.filter((piece) => piece.level === n),
            null,
            false,
          ),
        )}
        {leadSheets.length > 0 &&
          group(
            'lead-sheets',
            t('pieces.leadSheets'),
            leadSheets,
            t('pieces.leadSheets.help'),
            true,
          )}
        <p className="help library-help">{t('pieces.levels.help')}</p>
      </div>
    </section>,
  );
}

function renderPiece(page: SitePage, site: Site, piece: BuiltInPiece, sheet: PieceSheet): string {
  const t = translator(page.locale);
  const title = t(`library.${piece.id}.title`);
  const composer = t(`library.${piece.id}.composer`);
  const style = t(`library.${piece.id}.style`);
  const level = createPieceFormat(t, page.locale, []).level(piece.level);
  const key = keyName(t, sheet.key, page.locale);
  const time = sheet.times.join(t('app.listSeparator'));
  const scoreImage = scorePath(
    piece.id,
    sheet.image.own.includes(page.locale) ? page.locale : undefined,
  );
  const image = href(site, scoreImage);
  const route = `/pieces/${piece.id}`;
  const { previous, next } = pieceNeighbours(piece.id);
  const pieceLink = (to: BuiltInPiece) => href(site, piecePath(page.locale, to.id));
  const pieceLessons = relatedLessons(piece, sheet);
  const lessonLang = lessonLanguage(page.locale);
  // A fact of the piece: its name, and what it is. `lang` where the words are the edition's own.
  const fact = (name: string, value: ReactNode, lang?: string) => (
    <div>
      <dt>{name}</dt>
      <dd lang={lang}>{value}</dd>
    </div>
  );
  return finish(
    page,
    site,
    route,
    crumbsOf(page, t, title),
    (at) => ({
      '@type': 'MusicComposition',
      name: title,
      ...(piece.work !== title ? { alternateName: piece.work } : {}),
      description: page.description,
      url: absolute(at, page.path),
      inLanguage: page.locale,
      // A tune handed down has no composer to name.
      ...(piece.composer.startsWith('Traditional')
        ? {}
        : { composer: { '@type': 'Person', name: composer } }),
      musicalKey: key,
      musicCompositionForm: style,
      image: absolute(at, scoreImage),
      isAccessibleForFree: true,
      isPartOf: partOfSite(at),
    }),
    <article className="site-piece">
      <header>
        <p className="eyebrow">{level}</p>
        <h1>{title}</h1>
        <p className="site-piece-composer">{composer}</p>
        <p className="lesson-lede">{t(`library.${piece.id}.note`)}</p>
        {piece.leadSheet && <p className="site-piece-lead">{t('site.piece.leadSheet')}</p>}
        <OpenInApp
          site={site}
          locale={page.locale}
          route={route}
          label={t('site.piece.practise')}
          note={t('site.piece.note')}
          large
        />
      </header>

      <section aria-labelledby="score">
        <h2 id="score">{t('site.piece.score')}</h2>
        <figure className="site-score">
          <div className="site-score-sheet">
            <img
              src={image}
              alt={t('site.piece.score.alt', { title, bars: sheet.bars, key, time })}
              width={sheet.image.width}
              height={sheet.image.height}
              decoding="async"
              fetchPriority="high"
            />
          </div>
          <figcaption>
            <a href={image}>{t('site.piece.score.open')}</a>
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="origin">
        <h2 id="origin">{t('site.piece.origin')}</h2>
        <dl className="site-facts">
          {fact(t('site.piece.composer'), composer)}
          {fact(t('site.piece.work'), piece.work, 'en')}
          {fact(t('site.piece.grade'), level)}
          {fact(t('site.piece.style'), style)}
          {fact(t('site.piece.bars'), sheet.bars)}
          {fact(t('pieces.key'), key)}
          {fact(t('metronome.meter'), time)}
          {fact(
            t('site.piece.fingering'),
            sheet.fingering === 'edition'
              ? t('site.piece.fingering.printed')
              : sheet.fingering === 'arrangement'
                ? t('site.piece.fingering.arrangement')
                : t('site.piece.fingering.none'),
          )}
          {fact(t('site.piece.source'), <a href={piece.sourceUrl}>{piece.source}</a>, 'en')}
          {fact(t('site.piece.encoder'), piece.encoder, 'en')}
          {fact(t('site.piece.licence'), piece.licence, 'en')}
        </dl>
      </section>

      <footer className="lesson-end">
        <OpenInApp
          site={site}
          locale={page.locale}
          route={route}
          label={t('site.piece.practise')}
        />
        {pieceLessons.length > 0 && (
          <section className="lesson-terms" aria-labelledby="site-piece-lessons">
            <h2 id="site-piece-lessons">{t('site.piece.lessons')}</h2>
            <ul>
              {pieceLessons.map((lesson) => (
                <li key={lesson.slug}>
                  <a
                    href={href(site, lessonPath(page.locale, lesson.slug))}
                    lang={lessonLang === page.locale ? undefined : lessonLang}
                  >
                    {lesson.title[lessonLang]}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <nav className="lesson-pager" aria-label={t('pieces.title')}>
          {previous ? (
            <a href={pieceLink(previous)} className="lesson-pager-link">
              <span className="eyebrow">{t('site.piece.previous')}</span>
              <span className="lesson-pager-title">{t(`library.${previous.id}.title`)}</span>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={pieceLink(next)} className="lesson-pager-link is-next">
              <span className="eyebrow">{t('site.piece.next')}</span>
              <span className="lesson-pager-title">{t(`library.${next.id}.title`)}</span>
            </a>
          )}
        </nav>
      </footer>
    </article>,
  );
}

// --- The glossary -----------------------------------------------------------------------------

function renderTerms(page: SitePage, site: Site): string {
  const language = page.locale;
  const t = translator(language);
  return finish(
    page,
    site,
    '/learn/terms',
    crumbsOf(page, t, t('terms.title')),
    (at) => ({
      '@type': 'DefinedTermSet',
      name: t('terms.title'),
      url: absolute(at, page.path),
      description: page.description,
      inLanguage: language,
      isPartOf: partOfSite(at),
      hasDefinedTerm: TERMS.map((term) => ({
        '@type': 'DefinedTerm',
        name: term.title[language],
        url: absolute(at, termPath(language, term.slug)),
      })),
    }),
    <section className="terms">
      <h1>{t('terms.title')}</h1>
      <p className="learn-lede">{page.description}</p>
      <TermsList language={language} />
    </section>,
  );
}

/** Each group's texts, per language: the modules the app loads when a term is opened. */
const TERM_TEXTS = import.meta.glob<{ default: TermTexts }>(
  '../ui/learn/terms/*.{en,zh-CN,zh-TW,ja,ko,de}.tsx',
  { eager: true },
);

/** A term's text, drawn as its page shows it; null for a term not yet written. */
export function termBody(site: Site, term: TermInfo, language: Locale): string | null {
  const texts = TERM_TEXTS[`../ui/learn/terms/${term.group}.${language}.tsx`]?.default;
  if (!texts) throw new Error(`The glossary's ${term.group} has no texts in ${language}.`);
  const Text = texts[term.slug];
  if (!Text) return null;
  return renderToStaticMarkup(
    <Around site={site} locale={language} route={`/learn/terms/${term.slug}`}>
      <LessonProvider slug={`terms/${term.slug}`} language={language} staticPage>
        <Text />
      </LessonProvider>
    </Around>,
  );
}

function renderTerm(page: SitePage, site: Site, term: TermInfo): string {
  const language = page.locale;
  const t = translator(language);
  const body = termBody(site, term, language);
  const also = term.also?.[language];
  return finish(
    page,
    site,
    `/learn/terms/${term.slug}`,
    crumbsOf(page, t, term.title[language]),
    (at) => ({
      '@type': 'DefinedTerm',
      name: term.title[language],
      ...(also && also.length > 0 ? { alternateName: also } : {}),
      description: term.summary[language],
      url: absolute(at, page.path),
      inLanguage: language,
      inDefinedTermSet: absolute(at, termsPath(language)),
      isPartOf: partOfSite(at),
    }),
    <>
      <TermEntry term={term} language={language}>
        {body !== null && <div dangerouslySetInnerHTML={{ __html: body }} />}
      </TermEntry>
      <OpenInApp
        site={site}
        locale={language}
        route={`/learn/terms/${term.slug}`}
        label={t('site.term.open')}
        note={t('site.term.note')}
      />
      {KEEPTIME_TERMS.has(term.slug) && <KeeptimeRecommendation />}
    </>,
  );
}

// --- Every page -------------------------------------------------------------------------------

/** The document of one page of the list. Throws when it cannot be drawn: no page is left out. */
export function renderPage(page: SitePage, site: Site, sheets: PieceSheets): string {
  switch (page.kind) {
    case 'home':
      return renderHome(page, site);
    case 'lessons':
      return renderLessons(page, site);
    case 'lesson': {
      const lesson = lessonBySlug(page.id ?? '');
      if (!lesson) throw new Error(`No lesson for the page ${page.path}.`);
      return renderLesson(page, site, lesson);
    }
    case 'terms':
      return renderTerms(page, site);
    case 'term': {
      const term = termBySlug(page.id ?? '');
      if (!term) throw new Error(`No term for the page ${page.path}.`);
      return renderTerm(page, site, term);
    }
    case 'pieces':
      return renderPieces(page, site);
    case 'piece': {
      const piece = builtInPiece(page.id ?? '');
      if (!piece) throw new Error(`No piece for the page ${page.path}.`);
      return renderPiece(page, site, piece, sheetOf(sheets, piece.id));
    }
  }
}

/**
 * The English home, for the app's own page (`/`) to carry in its `<noscript>`: what a first visit
 * shows, for a reader that runs no script, and a crawler that reads the page as it comes. The
 * home pages of the other languages are pages of their own; English has the app at `/`.
 */
export function renderAppHome(site: Site): string {
  const t = translator('en');
  return renderToStaticMarkup(
    <Around site={site} locale="en" route="/">
      <main className="main" id="main">
        <Landing />
        <p>
          {t('site.noScript')} <a href={href(site, lessonsPath('en'))}>{t('site.lessons')}</a>,{' '}
          <a href={href(site, termsPath('en'))}>{t('terms.title')}</a>,{' '}
          <a href={href(site, piecesPath('en'))}>{t('pieces.title')}</a>.
        </p>
        <Languages site={site} locale="en" alternates={homeAlternates()} />
      </main>
    </Around>,
  );
}
