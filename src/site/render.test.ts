// @vitest-environment jsdom
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { LESSONS } from '../learn/lessons.ts';
import { TERMS } from '../learn/terms.ts';
import { BUILT_IN } from '../pieces/library/index.ts';
import themeSource from '../ui/theme.ts?raw';
import { appPath, scorePath } from './addresses.ts';
import { appPageWith, siteOf, THEME_SCRIPT } from './document.ts';
import { renderSite, type SiteFile } from './main.ts';
import { llmsText } from './llms.ts';
import { APP_PATH, pageFile, sitemap, sitePages, type SitePage } from './pages.ts';
import { headingsOf } from './render.tsx';
import { translator } from './words.ts';

// Every page of the site, drawn as the build draws it (docs/SITE.md): whole documents that read
// without scripts and without the stylesheet, each with its head for a search engine, and the
// same bytes from the same sources.

/** The app's page as a build writes it, as far as the site reads it. */
const APP_PAGE = [
  '<!doctype html><html lang="en"><head>',
  '<meta name="color-scheme" content="light dark" />',
  '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />',
  '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
  '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />',
  '<link rel="manifest" href="/manifest.webmanifest" />',
  '<script type="module" crossorigin src="/assets/index-AAAA.js"></script>',
  '<link rel="stylesheet" crossorigin href="/assets/index-BBBB.css">',
  '</head><body><div id="root"></div>',
  '<noscript><main><h1>dacapo</h1></main></noscript>',
  '</body></html>',
].join('\n');

const ORIGIN = 'https://playdacapo.com';
const parseXml = (xml: string) => new DOMParser().parseFromString(xml, 'application/xml');
const SITE_CSS = {
  base: 'assets/site-CCCC.css',
  home: 'assets/site-home-DDDD.css',
  figures: 'assets/site-figures-EEEE.css',
};
const render = (origin: string | null) =>
  renderSite({ appPage: APP_PAGE, origin, stylesheets: SITE_CSS, parseXml });

const pages = sitePages();
let files: SiteFile[] = [];
let appPage = '';
let byPath = new Map<string, string>();
const documents = new Map<string, Document>();

/** The page as a browser reads it. */
function read(page: SitePage): Document {
  let doc = documents.get(page.path);
  if (!doc) {
    doc = new DOMParser().parseFromString(byPath.get(pageFile(page.path))!, 'text/html');
    documents.set(page.path, doc);
  }
  return doc;
}

const all = <T extends Element = Element>(doc: ParentNode, selector: string) => [
  ...doc.querySelectorAll<T>(selector),
];

// The whole site is drawn and read once, which takes a few seconds on a busy machine.
vi.setConfig({ testTimeout: 60_000 });

beforeAll(async () => {
  ({ files, appPage } = await render(ORIGIN));
  byPath = new Map(files.map((file) => [file.path, file.content]));
  for (const page of pages) read(page);
}, 180_000);

/** The pieces with a chord on B, which German prints as H: they have an image of their own. */
const GERMAN_SCORES = ['trad-god-rest-ye-merry', 'trad-all-through-the-night'];
const scoreOf = (page: SitePage) =>
  scorePath(page.id!, page.locale === 'de' && GERMAN_SCORES.includes(page.id!) ? 'de' : undefined);

describe('the site', () => {
  it('is a file for every page, a score for every piece, the sitemap and llms.txt', () => {
    expect(files.map((file) => file.path).sort()).toEqual(
      [
        ...pages.map((page) => pageFile(page.path)),
        ...BUILT_IN.map((piece) => scorePath(piece.id)),
        ...GERMAN_SCORES.map((id) => scorePath(id, 'de')),
        'sitemap.xml',
        'llms.txt',
      ].sort(),
    );
    const url = (path: string) => `${ORIGIN}/${path}`;
    expect(byPath.get('sitemap.xml')).toBe(sitemap(pages, url));
    expect(byPath.get('llms.txt')).toBe(llmsText(pages, url));
  });

  it('is the same, byte for byte, when it is made again', async () => {
    const { files: again, appPage: appPageAgain } = await render(ORIGIN);
    expect(appPageAgain === appPage).toBe(true);
    expect(again.map((file) => file.path)).toEqual(files.map((file) => file.path));
    for (const [i, file] of again.entries()) {
      expect(file.content === files[i]!.content, file.path).toBe(true);
    }
  }, 180_000);

  it('has no date and no time in it', () => {
    const year = String(new Date().getFullYear());
    for (const page of pages) {
      const html = byPath.get(pageFile(page.path))!;
      expect(html.includes(`${year}-`), page.path).toBe(false);
    }
  });

  it('follows the theme kept by the app, under the name the app keeps it by', () => {
    expect(themeSource).toContain("const STORAGE_KEY = 'dacapo.theme';");
    expect(THEME_SCRIPT).toContain('localStorage.getItem("dacapo.theme")');
  });

  it('refuses an empty site stylesheet path', () => {
    expect(() =>
      siteOf('<html><head></head></html>', '/', null, {
        base: '',
        home: 'a.css',
        figures: 'b.css',
      }),
    ).toThrow(/stylesheet/);
  });
});

describe('every page', () => {
  it('is a whole document in its language, with one title, one h1 and the site’s own stylesheets', () => {
    for (const page of pages) {
      const html = byPath.get(pageFile(page.path))!;
      expect(html.startsWith('<!doctype html>\n<html lang="'), page.path).toBe(true);
      const doc = read(page);
      expect(doc.documentElement.lang, page.path).toBe(page.locale);
      expect(doc.querySelector('meta[charset]')?.getAttribute('charset')).toBe('UTF-8');
      expect(doc.querySelector('meta[name="viewport"]')?.getAttribute('content')).toContain(
        'width=device-width',
      );
      expect(all(doc, 'title'), page.path).toHaveLength(1);
      expect(doc.title, page.path).toBe(page.title);
      expect(all(doc, 'h1'), page.path).toHaveLength(1);
      expect(all(doc, 'h1')[0]!.textContent.trim().length, page.path).toBeGreaterThan(0);
      const sheets = all(doc, 'link[rel="stylesheet"]').map((link) => link.getAttribute('href'));
      expect(sheets[0], page.path).toBe(`/${SITE_CSS.base}`);
      expect(sheets, page.path).not.toContain('/assets/index-BBBB.css');
      if (page.kind === 'home') {
        expect(sheets, page.path).toEqual([`/${SITE_CSS.base}`, `/${SITE_CSS.home}`]);
      } else if (page.kind === 'lesson' || page.kind === 'term') {
        expect(sheets.length, page.path).toBeLessThanOrEqual(2);
        if (sheets.length === 2) expect(sheets[1], page.path).toBe(`/${SITE_CSS.figures}`);
      } else {
        expect(sheets, page.path).toEqual([`/${SITE_CSS.base}`]);
      }
      // No inline <style> copy of site.css in static HTML documents.
      expect(all(doc, 'style'), page.path).toEqual([]);
      expect(doc.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('/favicon.svg');
      const skip = doc.querySelector<HTMLAnchorElement>('#root > a.skip-link');
      expect(skip, page.path).not.toBeNull();
      expect(skip!.getAttribute('href'), page.path).toBe('#main');
      expect(skip!.textContent, page.path).toBe(translator(page.locale)('nav.skip'));
      expect(doc.querySelector('#root')?.firstElementChild, page.path).toBe(skip);
      expect(doc.querySelector('main#main'), page.path).not.toBeNull();
      expect(doc.querySelector('header .brand'), page.path).not.toBeNull();
      expect(doc.querySelector('footer.footer'), page.path).not.toBeNull();
    }
  });

  it('says what it is to a search engine: description, canonical, alternates, Open Graph', () => {
    for (const page of pages) {
      const doc = read(page);
      const meta = (selector: string) => doc.querySelector(selector)?.getAttribute('content');
      expect(meta('meta[name="description"]'), page.path).toBe(page.description);
      expect(all(doc, 'link[rel="canonical"]'), page.path).toHaveLength(1);
      expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href'), page.path).toBe(
        `${ORIGIN}/${page.path}`,
      );
      expect(
        all(doc, 'link[rel="alternate"]').map((link) => [
          link.getAttribute('hreflang'),
          link.getAttribute('href'),
        ]),
        page.path,
      ).toEqual(page.alternates.map((a) => [a.hreflang, `${ORIGIN}/${a.path}`]));
      expect(meta('meta[name="robots"]'), page.path).toContain('index');
      expect(meta('meta[property="og:type"]'), page.path).toBe(
        page.kind === 'lesson' || page.kind === 'piece' || page.kind === 'term'
          ? 'article'
          : 'website',
      );
      expect(meta('meta[property="og:title"]'), page.path).toBe(page.title);
      expect(meta('meta[property="og:description"]'), page.path).toBe(page.description);
      expect(meta('meta[property="og:url"]'), page.path).toBe(`${ORIGIN}/${page.path}`);
      expect(meta('meta[property="og:site_name"]'), page.path).toBe('dacapo');
      expect(meta('meta[property="og:locale"]'), page.path).toMatch(/^[a-z]{2}_[A-Z]{2}$/);
      expect(meta('meta[property="og:image"]'), page.path).toBe(`${ORIGIN}/social-card.png`);
      expect(meta('meta[property="og:image:alt"]'), page.path).toBe(
        translator(page.locale)('site.card.alt'),
      );
      expect(meta('meta[name="twitter:card"]'), page.path).toBe('summary_large_image');
    }
  });

  it('carries structured data that parses: the thing itself, and its trail', () => {
    const KIND = {
      home: 'WebSite',
      lessons: 'CollectionPage',
      lesson: 'LearningResource',
      terms: 'DefinedTermSet',
      term: 'DefinedTerm',
      pieces: 'CollectionPage',
      piece: 'MusicComposition',
    } as const;
    for (const page of pages) {
      const scripts = all(read(page), 'script[type="application/ld+json"]');
      expect(scripts, page.path).toHaveLength(1);
      const data = JSON.parse(scripts[0]!.textContent) as {
        '@context': string;
        '@graph': Record<string, unknown>[];
      };
      expect(data['@context']).toBe('https://schema.org');
      const [thing, second] = data['@graph'] as [
        Record<string, unknown>,
        Record<string, unknown> | undefined,
      ];
      // Home pages carry WebSite + WebApplication (no BreadcrumbList); other pages carry thing + BreadcrumbList.
      expect(data['@graph'], page.path).toHaveLength(2);
      expect(thing['@type'], page.path).toBe(KIND[page.kind]);
      expect(thing.url, page.path).toBe(`${ORIGIN}/${page.path}`);
      expect(typeof thing.name === 'string' && thing.name.length > 0, page.path).toBe(true);
      expect(thing.description, page.path).toBe(page.description);
      expect(thing.inLanguage, page.path).toBe(page.locale);
      if (page.kind === 'home') {
        expect(second?.['@type'], page.path).toBe('WebApplication');
        expect(second?.url, page.path).toBe(`${ORIGIN}/${page.path}`);
        expect(second?.inLanguage, page.path).toBe(page.locale);
        expect(second?.isAccessibleForFree, page.path).toBe(true);
        expect(
          Array.isArray(second?.featureList) && second.featureList.length >= 8,
          page.path,
        ).toBe(true);
        continue;
      }
      const trail = second;
      if (page.kind === 'lessons' || page.kind === 'pieces') {
        const list = thing.mainEntity as {
          '@type': string;
          numberOfItems: number;
          itemListElement: { '@type': string; position: number; name: string; url: string }[];
        };
        expect(list['@type'], page.path).toBe('ItemList');
        expect(list.itemListElement.length, page.path).toBe(list.numberOfItems);
        expect(list.numberOfItems, page.path).toBeGreaterThan(10);
      }
      if (page.kind === 'lesson') {
        expect(thing.timeRequired, page.path).toMatch(/^PT\d+M$/);
        expect(thing.isAccessibleForFree).toBe(true);
      }
      if (page.kind === 'terms') {
        const defined = thing.hasDefinedTerm as { '@type': string; name: string; url: string }[];
        expect(defined, page.path).toHaveLength(TERMS.length);
      }
      if (page.kind === 'term') {
        expect(thing.inDefinedTermSet, page.path).toBe(
          `${ORIGIN}/${page.path.slice(0, page.path.lastIndexOf('/') + 1)}`,
        );
        expect(thing.isPartOf, page.path).toBeDefined();
      }
      if (page.kind === 'piece') {
        expect(thing.image, page.path).toBe(`${ORIGIN}/${scoreOf(page)}`);
        expect(typeof thing.musicalKey, page.path).toBe('string');
        expect(typeof thing.musicCompositionForm, page.path).toBe('string');
        const composer = thing.composer as { '@type': string; name: string } | undefined;
        if (page.id!.startsWith('trad-')) expect(composer, page.path).toBeUndefined();
        else expect(composer?.name.length, page.path).toBeGreaterThan(0);
      }
      expect(trail!['@type']).toBe('BreadcrumbList');
      const items = trail!.itemListElement as {
        '@type': string;
        position: number;
        name: string;
        item: string;
      }[];
      expect(
        items.map((item) => item.position),
        page.path,
      ).toEqual(items.map((_, i) => i + 1));
      expect(items.at(-1)!.item, page.path).toBe(`${ORIGIN}/${page.path}`);
      for (const item of items) {
        expect(item['@type']).toBe('ListItem');
        expect(item.name.length, page.path).toBeGreaterThan(0);
        expect(item.item.startsWith(`${ORIGIN}/`), page.path).toBe(true);
      }
      const depth = { lessons: 2, pieces: 2, lesson: 3, terms: 3, piece: 3, term: 4 };
      expect(items.length, page.path).toBe(depth[page.kind]);
    }
  });

  it('has no script but the one for the theme, and nothing that needs one', () => {
    for (const page of pages) {
      const doc = read(page);
      const scripts = all(doc, 'script:not([type="application/ld+json"])');
      expect(scripts, page.path).toHaveLength(1);
      expect(scripts[0]!.textContent, page.path).toBe(THEME_SCRIPT);
      expect(scripts[0]!.hasAttribute('src'), page.path).toBe(false);
      const controls = all(
        doc,
        'button, select, input, textarea, form, label, [role="radiogroup"], [role="button"], ' +
          '[contenteditable], [tabindex], [aria-pressed], [data-midi], [onclick]',
      );
      expect(
        controls.map((el) => el.outerHTML.slice(0, 120)),
        page.path,
      ).toEqual([]);
    }
  });

  it('reads without the stylesheet: headings in order, pictures and links with their words', () => {
    for (const page of pages) {
      const doc = read(page);
      const levels = all(doc, 'h1, h2, h3, h4, h5, h6').map((h) => Number(h.tagName[1]));
      expect(levels[0], page.path).toBe(1);
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i]! - levels[i - 1]!, `${page.path}: heading ${i}`).toBeLessThanOrEqual(1);
      }
      for (const img of all<HTMLImageElement>(doc, 'img')) {
        expect(img.getAttribute('alt')?.trim().length, `${page.path} ${img.src}`).toBeGreaterThan(
          0,
        );
        expect(Number(img.getAttribute('width')), `${page.path} ${img.src}`).toBeGreaterThan(0);
        expect(Number(img.getAttribute('height')), `${page.path} ${img.src}`).toBeGreaterThan(0);
        expect(img.getAttribute('src'), page.path).toMatch(
          /^\/(learn|pieces|keeptime|badges)\/[a-z0-9-]+\./i,
        );
      }
      for (const link of all<HTMLAnchorElement>(doc, 'a')) {
        expect(link.hasAttribute('href'), page.path).toBe(true);
        const name =
          link.textContent.trim() ||
          all<HTMLImageElement>(link, 'img[alt]')
            .map((img) => img.alt)
            .join(' ')
            .trim();
        expect(name.length, `${page.path} ${link.outerHTML}`).toBeGreaterThan(0);
      }
      const ids = all(doc, '[id]').map((el) => el.id);
      expect(new Set(ids).size, `${page.path}: ${ids.join(' ')}`).toBe(ids.length);
      // What a list holds are its items.
      for (const list of all(doc, 'ul, ol')) {
        expect(
          [...list.children].every((child) => child.tagName === 'LI'),
          `${page.path} ${list.className}`,
        ).toBe(true);
      }
    }
  });

  it('links only to what is there: a page, a file of the build, a place on the page, the app', () => {
    const there = new Set(files.map((file) => file.path));
    // The app's own files that a page may name.
    const ofTheApp =
      /^(assets\/|favicon\.svg$|icons\/|learn\/[a-z-]+\.(webp|svg)$|keeptime\/icon\.webp$|badges\/app-store-(en|zh-CN|zh-TW|ja|ko|de)\.svg$)/;
    for (const page of pages) {
      const doc = read(page);
      const ids = new Set(all(doc, '[id]').map((el) => el.id));
      const targets = [
        ...all(doc, 'a[href]').map((a) => a.getAttribute('href')!),
        ...all(doc, 'img[src]').map((img) => img.getAttribute('src')!),
        ...all(doc, 'link[rel="stylesheet"], link[rel="icon"], link[rel="apple-touch-icon"]').map(
          (link) => link.getAttribute('href')!,
        ),
      ];
      for (const target of targets) {
        if (/^https?:\/\//.test(target)) continue;
        if (target.startsWith('#')) {
          expect(ids.has(target.slice(1)), `${page.path} → ${target}`).toBe(true);
          continue;
        }
        expect(target.startsWith('/'), `${page.path} → ${target}`).toBe(true);
        const path = target.slice(1).replace(/[?#].*$/, '');
        // The app itself, at a route or in a language.
        if (path === APP_PATH) continue;
        const file = /\.[a-z0-9]+$/.test(path) ? path : pageFile(path);
        expect(there.has(file) || ofTheApp.test(file), `${page.path} → ${target}`).toBe(true);
      }
    }
  });

  it('leads home by its brand, and to itself in its other languages', () => {
    for (const page of pages) {
      const doc = read(page);
      const home = page.locale === 'en' ? '/' : `/${page.locale.toLowerCase()}/`;
      expect(doc.querySelector('.brand')?.getAttribute('href'), page.path).toBe(home);
      const languages = all(doc, '.site-languages li');
      expect(languages, page.path).toHaveLength(page.alternates.length - 1);
      expect(
        all(doc, '.site-languages a').map((a) => [
          a.getAttribute('hreflang'),
          a.getAttribute('href'),
        ]),
        page.path,
      ).toEqual(
        page.alternates
          .filter((a) => a.hreflang !== 'x-default' && a.hreflang !== page.locale)
          // The app's own page, asked for by name, is asked for in English.
          .map((a) => [a.hreflang, a.path === APP_PATH ? '/?lang=en' : `/${a.path}`]),
      );
      expect(doc.querySelector('.site-languages [aria-current="page"]')?.getAttribute('lang')).toBe(
        page.locale,
      );
    }
  });
});

describe('a lesson’s page', () => {
  const lessons = pages.filter((page) => page.kind === 'lesson');

  it('begins and ends with the way into the app, at that lesson, in that language', () => {
    for (const page of lessons) {
      const t = translator(page.locale);
      const open = all(read(page), '.site-open a');
      expect(
        open.map((a) => a.textContent),
        page.path,
      ).toEqual([t('site.lesson.open'), t('site.lesson.open')]);
      for (const a of open) {
        expect(a.getAttribute('href'), page.path).toBe(
          `/${appPath(page.locale, `/learn/${page.id!}`)}`,
        );
      }
      expect(read(page).querySelector('.site-open .help')?.textContent).toBe(t('site.lesson.note'));
    }
    expect(
      read(lessons.find((page) => page.path === 'zh-tw/learn/staff')!)
        .querySelector('.site-open a')
        ?.getAttribute('href'),
    ).toBe('/?lang=zh-TW#/learn/staff');
    expect(
      read(lessons.find((page) => page.path === 'learn/staff')!)
        .querySelector('.site-open a')
        ?.getAttribute('href'),
    ).toBe('/#/learn/staff');
  });

  it('has the lesson’s whole text: every section, listed in its contents', () => {
    for (const page of lessons) {
      const doc = read(page);
      const sections = all(doc, '.lesson-body h2[id]');
      expect(sections.length, page.path).toBeGreaterThan(1);
      expect(
        all(doc, '.lesson-toc a').map((a) => [a.getAttribute('href'), a.textContent]),
        page.path,
      ).toEqual(sections.map((h) => [`#${h.id}`, h.textContent]));
      // Chinese says as much in a third of the characters.
      expect(doc.querySelector('.lesson-body')!.textContent.length, page.path).toBeGreaterThan(500);
      expect(all(doc, '.lesson-body .plate').length, page.path).toBeGreaterThan(0);
    }
  });

  it('links each exercise directly into the app at ?exercise=<n>, and draws no control', () => {
    for (const page of lessons) {
      const doc = read(page);
      const t = translator(page.locale);
      const lines = all(doc, '.exercise-line');
      for (const [index, line] of lines.entries()) {
        const link = line.querySelector<HTMLAnchorElement>('a.exercise-line-link');
        expect(link, `${page.path} #${index + 1}`).not.toBeNull();
        expect(link!.getAttribute('href'), `${page.path} #${index + 1}`).toBe(
          `/${appPath(page.locale, `/learn/${page.id!}?exercise=${index + 1}`)}`,
        );
        expect(link!.textContent, page.path).toContain(t('site.exercise'));
        expect(link!.querySelector('.exercise-line-cta')?.textContent, page.path).toBe(
          t('site.exercise.open'),
        );
      }
      // Every numbered lesson ends with an exercise.
      if (LESSONS.some((lesson) => lesson.slug === page.id)) {
        expect(lines.length, page.path).toBeGreaterThan(0);
      }
      expect(all(doc, '.exercise, .segmented, .button-glyph'), page.path).toEqual([]);
      // A keyboard is a picture with its name, and its keys are no buttons.
      for (const piano of all(doc, '.piano')) {
        expect(piano.getAttribute('role'), page.path).toBe('img');
        expect(piano.getAttribute('aria-label')?.length, page.path).toBeGreaterThan(0);
        expect(all(piano, 'span.key').length, page.path).toBeGreaterThan(6);
      }
    }
    const firstLink = read(lessons[0]!).querySelector<HTMLAnchorElement>(
      '.exercise-line a.exercise-line-link',
    )!;
    expect(firstLink.getAttribute('href')).toBe('/#/learn/keyboard?exercise=1');
    expect(firstLink.textContent).toContain('This exercise is played in the app.');
  });

  it('draws its figures as they first appear: staves, keyboards, and a piece’s form from its score', () => {
    const staff = read(lessons.find((page) => page.path === 'learn/staff')!);
    expect(all(staff, '.lesson-body svg').length).toBeGreaterThan(3);
    expect(all(staff, '.piano').length).toBeGreaterThan(1);
    // The form of the Ode to Joy is read from the library's own file, which no effect loads here.
    const styles = read(lessons.find((page) => page.path === 'learn/styles')!);
    expect(all(styles, '.form-row .form-part').length).toBeGreaterThan(2);
    expect(styles.querySelector('.form-part-still b')?.textContent).toBe('a');
    // Inside the piano: every part with what it does.
    const inside = read(lessons.find((page) => page.path === 'learn/inside')!);
    expect(all(inside, '.inside-parts-list dt').length).toBeGreaterThan(8);
  });

  it('links to the lessons either side, and back to the list', () => {
    const staff = read(lessons.find((page) => page.path === 'zh-cn/learn/staff')!);
    expect(all(staff, '.lesson-pager a').map((a) => a.getAttribute('href'))).toEqual([
      '/zh-cn/learn/keyboard',
      '/zh-cn/learn/landmarks',
    ]);
    expect(staff.querySelector('.lesson-back')?.getAttribute('href')).toBe('/zh-cn/learn/');
    expect(all(staff, '.site-crumbs a').map((a) => a.getAttribute('href'))).toEqual([
      '/zh-cn/',
      '/zh-cn/learn/',
    ]);
    // Lessons link back to the glossary terms they teach and to related repertoire pieces.
    const majorScale = read(lessons.find((page) => page.path === 'learn/major-scale')!);
    const termLinks = all(majorScale, '.lesson-terms a').map((a) => a.getAttribute('href'));
    expect(termLinks).toContain('/learn/terms/circle-of-fifths');
    expect(termLinks).toContain('/learn/terms/key-signature');
    const pieceLinks = all(majorScale, '[aria-labelledby="site-lesson-pieces"] a').map((a) =>
      a.getAttribute('href'),
    );
    expect(pieceLinks.length).toBeGreaterThan(0);
    expect(pieceLinks.every((u) => u?.startsWith('/pieces/'))).toBe(true);
    // And pieces link back to the lessons that prepare for them, in the same language.
    const furEliseEn = read(pages.find((p) => p.path === 'pieces/beethoven-fur-elise')!);
    expect(
      all(furEliseEn, '[aria-labelledby="site-piece-lessons"] a').map((a) =>
        a.getAttribute('href'),
      ),
    ).toContain('/learn/minor-keys');
    const furEliseJa = read(pages.find((p) => p.path === 'ja/pieces/beethoven-fur-elise')!);
    const jaLessonLink = furEliseJa.querySelector<HTMLAnchorElement>(
      '[aria-labelledby="site-piece-lessons"] a',
    )!;
    expect(jaLessonLink.getAttribute('href')).toMatch(/^\/ja\/learn\//);
    expect(jaLessonLink.getAttribute('lang')).toBeNull();
    const furEliseKo = read(pages.find((p) => p.path === 'ko/pieces/beethoven-fur-elise')!);
    const koLessonLink = furEliseKo.querySelector<HTMLAnchorElement>(
      '[aria-labelledby="site-piece-lessons"] a',
    )!;
    expect(koLessonLink.getAttribute('href')).toMatch(/^\/ko\/learn\//);
    expect(koLessonLink.getAttribute('lang')).toBeNull();
  });

  it('gives every glossary term and ja/ko lesson page localized navigation, cross-links and 6-language switcher', () => {
    for (const page of pages.filter((p) => p.kind === 'term')) {
      const doc = read(page);
      const open = doc.querySelector<HTMLAnchorElement>('.site-open a')!;
      expect(open, page.path).not.toBeNull();
      expect(open.textContent, page.path).toBe(translator(page.locale)('site.term.open'));
      expect(open.getAttribute('href'), page.path).toBe(
        `/${appPath(page.locale, `/learn/terms/${page.id!}`)}`,
      );
    }
    const jaTerms = read(pages.find((p) => p.path === 'ja/learn/terms/')!);
    expect(jaTerms.querySelector('h1')?.textContent).toBe('用語集');
    expect(all(jaTerms, '.terms-row')).toHaveLength(TERMS.length);
    expect(all(jaTerms, '.site-languages li')).toHaveLength(6);
    const jaTempo = read(pages.find((p) => p.path === 'ja/learn/terms/tempo')!);
    expect(jaTempo.querySelector('.term-body .plate-number')?.textContent?.trim()).toBe('図');
    const jaTempoLesson = jaTempo.querySelector<HTMLAnchorElement>(
      '.term-links [aria-labelledby="term-lessons"] a',
    )!;
    expect(jaTempoLesson.getAttribute('href')).toMatch(/^\/ja\/learn\//);
    expect(jaTempoLesson.getAttribute('lang')).toBeNull();
    const koTempo = read(pages.find((p) => p.path === 'ko/learn/terms/tempo')!);
    expect(koTempo.querySelector('.term-body .plate-number')?.textContent?.trim()).toBe('그림');
    expect(all(koTempo, '.site-languages li')).toHaveLength(6);
    const koTempoLesson = koTempo.querySelector<HTMLAnchorElement>(
      '.term-links [aria-labelledby="term-lessons"] a',
    )!;
    expect(koTempoLesson.getAttribute('href')).toMatch(/^\/ko\/learn\//);
    expect(koTempoLesson.getAttribute('lang')).toBeNull();
    expect(
      read(pages.find((p) => p.path === 'ja/')!).querySelector('.nav a[href="/ja/learn/"]')
        ?.textContent,
    ).toBe('レッスン');
    expect(
      read(pages.find((p) => p.path === 'ko/')!).querySelector('.nav a[href="/ko/learn/"]')
        ?.textContent,
    ).toBe('레슨');
    expect(
      read(pages.find((p) => p.path === 'ja/')!).querySelector('.nav a[href="/ja/learn/terms/"]')
        ?.textContent,
    ).toBe('用語集');
    expect(
      read(pages.find((p) => p.path === 'ko/')!).querySelector('.nav a[href="/ko/learn/terms/"]')
        ?.textContent,
    ).toBe('용어 사전');
    const jaMajor = read(pages.find((p) => p.path === 'ja/learn/major-scale')!);
    expect(all(jaMajor, '.site-languages li')).toHaveLength(6);
    expect(
      all(jaMajor, '[aria-labelledby="site-lesson-terms"] a').map((a) => a.getAttribute('href')),
    ).toContain('/ja/learn/terms/circle-of-fifths');
    expect(jaMajor.querySelector('.site-open a')?.getAttribute('href')).toBe(
      '/?lang=ja#/learn/major-scale',
    );
    const koMajor = read(pages.find((p) => p.path === 'ko/learn/major-scale')!);
    expect(all(koMajor, '.site-languages li')).toHaveLength(6);
    expect(
      all(koMajor, '[aria-labelledby="site-lesson-terms"] a').map((a) => a.getAttribute('href')),
    ).toContain('/ko/learn/terms/circle-of-fifths');
    expect(koMajor.querySelector('.site-open a')?.getAttribute('href')).toBe(
      '/?lang=ko#/learn/major-scale',
    );
  });

  it('finds the sections of a text as it is drawn', () => {
    expect(
      headingsOf('<p>x</p><h2 id="a-b">Lines &amp; <em>spaces</em></h2><h2>none</h2>'),
    ).toEqual([{ id: 'a-b', title: 'Lines & spaces' }]);
  });
});

describe('the lists and the home pages', () => {
  it('list every lesson with its summary, each leading to its page', () => {
    for (const page of pages.filter((p) => p.kind === 'lessons')) {
      const links = all(read(page), '.contents a').map((a) => a.getAttribute('href'));
      expect(links, page.path).toEqual([
        ...pages
          .filter((p) => p.kind === 'lesson' && p.locale === page.locale)
          .map((p) => `/${p.path}`),
        // The glossary, after the extras.
        `/${pages.find((p) => p.kind === 'terms' && p.locale === page.locale)!.path}`,
      ]);
      expect(read(page).querySelector('.contents-meta')?.textContent, page.path).toMatch(/\d/);
    }
  });

  it('list every piece by grade, the lead sheets after, each leading to its page', () => {
    for (const page of pages.filter((p) => p.kind === 'pieces')) {
      const links = all(read(page), '.library-piece').map((a) => a.getAttribute('href'));
      expect([...links].sort(), page.path).toEqual(
        pages
          .filter((p) => p.kind === 'piece' && p.locale === page.locale)
          .map((p) => `/${p.path}`)
          .sort(),
      );
      const sheets = BUILT_IN.filter((piece) => piece.leadSheet).length;
      expect(all(read(page), '#lead-sheets + div .library-piece'), page.path).toHaveLength(sheets);
      expect(read(page).querySelector('.library-level:last-of-type h2')?.id).toBe('lead-sheets');
    }
  });

  it('are the first visit’s home page, with Start going to the app in that language', () => {
    for (const page of pages.filter((p) => p.kind === 'home')) {
      const doc = read(page);
      const t = translator(page.locale);
      const start = doc.querySelector('.home-actions a')!;
      expect(start.textContent, page.path).toBe(t('home.start'));
      expect(start.getAttribute('href'), page.path).toBe(`/?lang=${page.locale}#/start`);
      expect(doc.querySelector('.home-lede')?.textContent, page.path).toBe(t('home.lede'));
      expect(all(doc, '.contents-row'), page.path).toHaveLength(8);
      expect(all(doc, '.home-principles dt').length, page.path).toBe(4);
      expect(all(doc, '.home-faq details').length, page.path).toBe(4);
      // Static Ruby and clickable Specimen card are present with no buttons.
      expect(doc.querySelector('.ruby-companion .piano-cat.is-still'), page.path).not.toBeNull();
      expect(doc.querySelector('.ruby-tag')?.getAttribute('href'), page.path).toBe(
        `/?lang=${page.locale}#/start`,
      );
      expect(
        doc.querySelector('.specimen.is-still .specimen-link')?.getAttribute('href'),
        page.path,
      ).toBe(`/?lang=${page.locale}#/read`);
      const rows = all(doc, '.contents-row').map((a) => a.getAttribute('href'));
      // The lessons and the pieces are pages; the practices are the app's.
      expect(rows[1], page.path).toBe(`/?lang=${page.locale}#/read`);
      expect(rows[5], page.path).toBe(`/${page.locale.toLowerCase()}/pieces/`);
    }
    const first = (path: string) =>
      read(pages.find((p) => p.path === path)!)
        .querySelector('.contents-row')
        ?.getAttribute('href');
    expect(first('zh-tw/')).toBe('/zh-tw/learn/');
    expect(first('ja/')).toBe('/ja/learn/');
    expect(first('ko/')).toBe('/ko/learn/');
  });

  it('recommends Keeptime on home, rhythm lessons and tempo terms with ?ct=dacapo&mt=8', () => {
    const KEEPTIME_APP_STORE =
      'https://apps.apple.com/app/keeptime-metronome/id6832189111?ct=dacapo&mt=8';
    const expectedLessons = new Set(['rhythm', 'rhythm-2']);
    const expectedTerms = new Set([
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
    for (const page of pages) {
      const hasKeeptime =
        page.kind === 'home' ||
        (page.kind === 'lesson' && expectedLessons.has(page.id!)) ||
        (page.kind === 'term' && expectedTerms.has(page.id!));
      const links = all<HTMLAnchorElement>(read(page), `a[href="${KEEPTIME_APP_STORE}"]`);
      const productLinks = all<HTMLAnchorElement>(
        read(page),
        'a[href="https://rubycat.co/products/keeptime/"]',
      );
      expect(links, page.path).toHaveLength(hasKeeptime ? 1 : 0);
      expect(productLinks, page.path).toHaveLength(hasKeeptime ? 1 : 0);
      if (!hasKeeptime) continue;
      const productLink = productLinks[0]!;
      expect(productLink.textContent).toBe(translator(page.locale)('keeptime.productPage'));
      expect(productLink.target).toBe('_blank');
      expect(productLink.relList.contains('noopener')).toBe(true);
      expect(productLink.relList.contains('noreferrer')).toBe(true);
      const link = links[0]!;
      expect(link.target).toBe('_blank');
      expect(link.relList.contains('noopener')).toBe(true);
      const badge = link.querySelector('img')!;
      expect(badge.getAttribute('src')).toBe(`/badges/app-store-${page.locale}.svg`);
      expect(badge.alt).toContain('Keeptime');
      expect(badge.alt).toContain('App Store');
      expect(badge.height).toBe(40);
    }
  });
});

describe('a German page', () => {
  it('names every note the German way, in the figures of the lessons too', () => {
    const german = pages.filter((p) => p.locale === 'de');
    expect(german.length).toBeGreaterThan(70);
    for (const page of german) {
      const texts = all(read(page), 'main *')
        .filter((el) => el.children.length === 0)
        .map((el) => el.textContent.trim());
      // A sign is left only in a chord's symbol: no F♯4, and no F♯ or B♭ E♭ by itself. A chord on
      // B is H, over its bass too.
      const english = texts.filter(
        (text) =>
          /[A-G][♯♭]\d(?!\d*[♯♭])/u.test(text) ||
          /^(?:[A-G][♯♭]\s?)+$/u.test(text) ||
          /\/B\b(?!♭)/u.test(text),
      );
      expect(english, page.path).toEqual([]);
    }
  });
});

describe('a piece’s page', () => {
  const pieces = pages.filter((page) => page.kind === 'piece');

  it('names the piece as the library does, with its note, its facts and its source', () => {
    for (const page of pieces) {
      const doc = read(page);
      const t = translator(page.locale);
      const piece = BUILT_IN.find((p) => p.id === page.id)!;
      expect(doc.querySelector('h1')?.textContent, page.path).toBe(t(`library.${piece.id}.title`));
      expect(doc.querySelector('.site-piece-composer')?.textContent, page.path).toBe(
        t(`library.${piece.id}.composer`),
      );
      expect(doc.querySelector('.lesson-lede')?.textContent, page.path).toBe(
        t(`library.${piece.id}.note`),
      );
      const facts = new Map(
        all(doc, '.site-facts > div').map((row) => [
          row.querySelector('dt')!.textContent,
          row.querySelector('dd')!,
        ]),
      );
      expect(facts.size, page.path).toBe(11);
      expect(facts.get(t('site.piece.style'))?.textContent).toBe(t(`library.${piece.id}.style`));
      expect(facts.get(t('site.piece.source'))?.querySelector('a')?.getAttribute('href')).toBe(
        piece.sourceUrl,
      );
      expect(facts.get(t('site.piece.source'))?.textContent).toBe(piece.source);
      expect(facts.get(t('site.piece.encoder'))?.textContent).toBe(piece.encoder);
      expect(facts.get(t('site.piece.licence'))?.textContent).toBe(piece.licence);
      expect(facts.get(t('site.piece.bars'))?.textContent, page.path).toMatch(/^\d+$/);
      expect(facts.get(t('metronome.meter'))?.textContent, page.path).toMatch(/^\d+\/\d+/);
      expect(doc.querySelector('.site-piece-lead') !== null, page.path).toBe(
        piece.leadSheet === true,
      );
    }
  });

  it('shows the score engraved for it, one image for every language that prints it so, and opens the piece', () => {
    for (const page of pieces) {
      const doc = read(page);
      const img = doc.querySelector<HTMLImageElement>('.site-score img')!;
      expect(img.getAttribute('src'), page.path).toBe(`/${scoreOf(page)}`);
      expect(img.alt, page.path).toContain(doc.querySelector('h1')!.textContent);
      expect(img.getAttribute('decoding'), page.path).toBe('async');
      expect(img.getAttribute('fetchpriority'), page.path).toBe('high');
      const open = all(doc, '.site-open a');
      expect(open, page.path).toHaveLength(2);
      for (const a of open) {
        expect(a.getAttribute('href')).toBe(`/${appPath(page.locale, `/pieces/${page.id!}`)}`);
        expect(a.textContent).toBe(translator(page.locale)('site.piece.practise'));
      }
      // Every piece connects to at least one neighbour in grade order.
      expect(all(doc, '.lesson-pager a').length, page.path).toBeGreaterThanOrEqual(1);
    }
  });

  it('says which pieces carry their edition’s fingering, and what key each is in', () => {
    const fact = (path: string, name: string) =>
      all(read(pieces.find((page) => page.path === path)!), '.site-facts > div')
        .find((row) => row.querySelector('dt')!.textContent === name)
        ?.querySelector('dd')?.textContent;
    expect(fact('pieces/turk-aller-anfang', 'Fingering')).toBe('As the source edition prints it');
    expect(fact('pieces/beethoven-fur-elise', 'Fingering')).toBe('As the source edition prints it');
    expect(fact('pieces/beethoven-ode-to-joy', 'Fingering')).toBe(
      'By the dacapo project (for this arrangement)',
    );
    expect(fact('pieces/satie-gymnopedie-1', 'Fingering')).toBe('None');
    expect(fact('pieces/beethoven-fur-elise', 'Key')).toBe('A minor');
    expect(fact('pieces/beethoven-fur-elise', 'Time signature')).toBe('3/8');
    expect(fact('pieces/petzold-minuet-in-g', 'Bars')).toBe('32');
  });
});

describe('a score', () => {
  it('prints a chord on B as H for a German reader, and as B for the rest', () => {
    const words = (svg: string) =>
      new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement.textContent;
    const inEnglish = words(byPath.get(scorePath('trad-god-rest-ye-merry'))!);
    const inGerman = words(byPath.get(scorePath('trad-god-rest-ye-merry', 'de'))!);
    expect(inEnglish).toMatch(/B7/);
    expect(inEnglish).not.toMatch(/H7/);
    expect(inGerman).toMatch(/H7/);
    expect(inGerman).not.toMatch(/B7/);
    expect(words(byPath.get(scorePath('trad-all-through-the-night', 'de'))!)).toMatch(/G\/H/);
  });

  it('is one image in black on nothing, named, with nothing for a script in it', () => {
    for (const piece of BUILT_IN) {
      const svg = byPath.get(scorePath(piece.id))!;
      expect(svg.startsWith('<svg viewBox="0 0 '), piece.id).toBe(true);
      expect(svg, piece.id).toMatch(/^<svg [^>]*>\n<title>[^<]+<\/title>/);
      expect(svg, piece.id).not.toMatch(/data-id=|data-class=|<script|\bon[a-z]+=/);
      expect(svg, piece.id).toContain('color="black"');
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      expect(doc.querySelector('parsererror'), piece.id).toBeNull();
      expect(doc.documentElement.localName).toBe('svg');
      // A page's worth of music at least, and no more than a browser takes in at once.
      expect(svg.length, piece.id).toBeGreaterThan(10_000);
      expect(svg.length, piece.id).toBeLessThan(600_000);
    }
  });
});

describe('the app’s page', () => {
  /** What the page's <noscript> holds, read as a browser without scripts reads it. */
  const home = () => {
    const inner = /<noscript>([\s\S]*)<\/noscript>/.exec(appPage)![1]!;
    return new DOMParser().parseFromString(`<body>${inner}</body>`, 'text/html');
  };

  it('is the app’s page with the English home in its <noscript>, and nothing else changed', () => {
    const at = APP_PAGE.indexOf('<noscript>');
    expect(appPage.slice(0, at)).toBe(APP_PAGE.slice(0, at));
    expect(appPage.endsWith('</noscript>\n</body></html>')).toBe(true);
    expect(appPage.match(/<noscript>/g)).toHaveLength(1);
    const doc = home();
    const t = translator('en');
    expect(all(doc, 'h1')).toHaveLength(1);
    expect(doc.body.textContent).toContain(t('home.lede'));
    expect(doc.body.textContent).toContain(t('home.faq.midi.q'));
    expect(doc.querySelector('a[href*="id6832189111"] img')?.getAttribute('src')).toBe(
      '/badges/app-store-en.svg',
    );
  });

  it('links the lessons, the pieces and the home in every other language', () => {
    const links = all<HTMLAnchorElement>(home(), 'a').map((a) => a.getAttribute('href'));
    expect(links).toContain('/learn/');
    expect(links).toContain('/learn/terms/');
    expect(links).toContain('/pieces/');
    expect(links).toContain('https://rubycat.co/products/keeptime/');
    for (const path of ['/zh-cn/', '/zh-tw/', '/ja/', '/ko/', '/de/'])
      expect(links).toContain(path);
    // Every link is a file of the site, a way into the app, or the recommended companion app.
    const there = new Set(files.map((file) => `/${file.path}`));
    for (const link of links) {
      if (
        link === 'https://apps.apple.com/app/keeptime-metronome/id6832189111?ct=dacapo&mt=8' ||
        link === 'https://rubycat.co/products/keeptime/'
      )
        continue;
      const page = link!.replace(/\/$/, '/index.html');
      expect(
        there.has(page) || there.has(`${link}.html`) || /^\/(\?lang=\w+)?(#\/|$)/.test(link!),
        link!,
      ).toBe(true);
    }
  });

  it('is refused when the app’s page has no <noscript> for it, or more than one', () => {
    const without = APP_PAGE.replace(/<noscript>[\s\S]*<\/noscript>/, '');
    expect(() => appPageWith(without, '<main></main>')).toThrow(/0 <noscript>/);
    expect(() => appPageWith(`${APP_PAGE}<noscript></noscript>`, '<main></main>')).toThrow(
      /2 <noscript>/,
    );
  });
});

describe('llms.txt', () => {
  const text = () => byPath.get('llms.txt')!;
  const links = () => [...text().matchAll(/\]\((https:[^)]+)\)/g)].map((match) => match[1]!);

  it('names every English lesson, term and piece by its page, the glossary hub, and every other language’s home, lessons and glossary', () => {
    const named = new Set(links());
    expect(named.has(`${ORIGIN}/learn/terms/`)).toBe(true);
    expect(named.has(`${ORIGIN}/ja/learn/`)).toBe(true);
    expect(named.has(`${ORIGIN}/ko/learn/`)).toBe(true);
    expect(named.has(`${ORIGIN}/ja/learn/terms/`)).toBe(true);
    expect(named.has(`${ORIGIN}/ko/learn/terms/`)).toBe(true);
    for (const page of pages) {
      const english =
        page.locale === 'en' &&
        (page.kind === 'lesson' || page.kind === 'term' || page.kind === 'piece');
      if (english || page.kind === 'home')
        expect(named.has(`${ORIGIN}/${page.path}`), page.path).toBe(true);
    }
  });

  it('links only to pages of the site, the app, or the source', () => {
    const there = new Set(files.map((file) => file.path));
    for (const link of links()) {
      if (link.startsWith('https://github.com/')) continue;
      const path = link.slice(`${ORIGIN}/`.length);
      expect(path === '' || path.startsWith('#/') || there.has(pageFile(path)), link).toBe(true);
    }
  });

  it('has every value filled in', () => {
    expect(text()).not.toMatch(/[{}]|undefined|NaN/);
    expect(text().startsWith('# dacapo\n\n> ')).toBe(true);
  });
});

describe('a build without an address of its own', () => {
  let bare = new Map<string, string>();
  beforeAll(async () => {
    bare = new Map((await render(null)).files.map((file) => [file.path, file.content]));
  }, 180_000);

  it('writes the same pages with relative links, and no sitemap or llms.txt', () => {
    expect(bare.has('sitemap.xml')).toBe(false);
    expect(bare.has('llms.txt')).toBe(false);
    expect([...bare.keys()].sort()).toEqual(
      files
        .map((file) => file.path)
        .filter((path) => path !== 'sitemap.xml' && path !== 'llms.txt')
        .sort(),
    );
  });

  it('leaves out what must be a whole address: the canonical, the alternates, the structured data', () => {
    for (const page of pages) {
      const html = bare.get(pageFile(page.path))!;
      expect(html, page.path).not.toMatch(
        /rel="canonical"|rel="alternate"|application\/ld\+json|og:url|og:image|playdacapo\.com/,
      );
      // Everything else is as it was.
      const whole = byPath.get(pageFile(page.path))!;
      expect(html.slice(html.indexOf('<body>')), page.path).toBe(
        whole.slice(whole.indexOf('<body>')),
      );
      expect(html.slice(0, html.indexOf('<meta name="description"'))).toBe(
        whole.slice(0, whole.indexOf('<meta name="description"')),
      );
    }
  });
});
