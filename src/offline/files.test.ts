import { describe, expect, it } from 'vitest';
import { groupOf, isDeferredNotation, shouldWarm } from './files.ts';

const ROOT = '/Users/someone/dacapo';
const VEROVIO = `${ROOT}/node_modules/.pnpm/verovio@6.4.1/node_modules/verovio/dist`;
const BRAVURA = `${ROOT}/node_modules/.pnpm/@vexflow-fonts+bravura@1.0.6/node_modules/@vexflow-fonts/bravura`;
const VEXFLOW = `${ROOT}/node_modules/.pnpm/vexflow@5.12.0/node_modules/vexflow/build/esm`;

describe('groupOf', () => {
  it('the page, core scripts, app stylesheet and UI fonts are the app', () => {
    expect(groupOf('index.html')).toBe('app');
    expect(groupOf('assets/index-CUBJweyU.js')).toBe('app');
    expect(groupOf('assets/index-DCuy0hfT.css', ['src/ui/styles.css'])).toBe('app');
    expect(groupOf('assets/dm-sans-Xz1IZZA0.woff2', ['src/ui/fonts/dm-sans.woff2'])).toBe('app');
    // Core practice routes stay in the app group.
    expect(groupOf('assets/ReadPage-BImptz4n.js', [`${ROOT}/src/ui/pages/ReadPage.tsx`])).toBe(
      'app',
    );
    expect(groupOf('assets/LessonPage-AAAA.js', [`${ROOT}/src/ui/learn/LessonPage.tsx`])).toBe(
      'app',
    );
  });

  it('the manifest, favicon and small icons are the app; 512px splash icons are pictures', () => {
    expect(groupOf('manifest.webmanifest')).toBe('app');
    expect(groupOf('favicon.svg')).toBe('app');
    expect(groupOf('icons/icon-192.png')).toBe('app');
    expect(groupOf('icons/apple-touch-icon.png')).toBe('app');
    expect(groupOf('icons/icon-512.png')).toBe('pictures');
    expect(groupOf('icons/icon-maskable-512.png')).toBe('pictures');
  });

  it('Verovio, VexFlow, Bravura, MusicXML pieces and secondary routes are the engraver group', () => {
    expect(groupOf('assets/verovio-Dwzu0msT.mjs', [`${VEROVIO}/verovio.mjs`])).toBe('engraver');
    expect(groupOf('assets/verovio-module-6TqgM-wq.mjs', [`${VEROVIO}/verovio-module.mjs`])).toBe(
      'engraver',
    );
    expect(
      groupOf('assets/x-00000000.mjs', ['C:\\dacapo\\node_modules\\verovio\\dist\\verovio.mjs']),
    ).toBe('engraver');
    expect(groupOf('assets/bravura-CBWYXOFh.woff2', [`${BRAVURA}/bravura.woff2`])).toBe('engraver');
    expect(
      groupOf('assets/vexflow-AAAA.js', [
        `${VEXFLOW}/src/index.js`,
        `${ROOT}/src/ui/staff/GrandStaff.tsx`,
      ]),
    ).toBe('engraver');
    expect(
      groupOf('assets/bach-prelude-in-c-AAAA.js', [
        `${ROOT}/src/pieces/library/bach-prelude-in-c.musicxml?raw`,
      ]),
    ).toBe('engraver');
    expect(groupOf('assets/PiecesPage-AAAA.js', [`${ROOT}/src/ui/pieces/PiecesPage.tsx`])).toBe(
      'engraver',
    );
    expect(groupOf('assets/scales-AAAA.js', [`${ROOT}/src/core/scales.ts`])).toBe('engraver');
    // Without source attribution a plain JS chunk falls back to app, unless outside the app closure.
    expect(groupOf('assets/verovio-00000000.js')).toBe('app');
    expect(groupOf('assets/chunk-00000000.js', [], false)).toBe('engraver');
    expect(groupOf('assets/scales-AAAA.js', [`${ROOT}/src/core/scales.ts`], true)).toBe('app');
  });

  it('a dictionary, lesson text bundle, term bundle or lesson-figures chunk is a language', () => {
    expect(groupOf('assets/ja-BEuMdkYH.js', [`${ROOT}/src/i18n/ja.ts`])).toBe('languages');
    expect(groupOf('assets/zh-CN-IBSTt3t5.js', [`${ROOT}/src/i18n/zh-CN.ts`])).toBe('languages');
    expect(groupOf('assets/x.js', ['C:\\dacapo\\src\\i18n\\ko.ts'])).toBe('languages');
    expect(groupOf('assets/x.js', [`${ROOT}/src/i18n/sub/ko.ts`])).toBe('app');
    expect(
      groupOf('assets/lessons-zh-CN-AAAA.js', [`${ROOT}/src/ui/learn/lessons/pedals.zh-CN.tsx`]),
    ).toBe('languages');
    expect(
      groupOf('assets/lessons-ja-AAAA.js', [`${ROOT}/src/ui/learn/lessons/pedals.ja.tsx`]),
    ).toBe('languages');
    expect(
      groupOf('assets/lessons-ko-AAAA.js', [`${ROOT}/src/ui/learn/lessons/pedals.ko.tsx`]),
    ).toBe('languages');
    expect(groupOf('assets/terms-en-AAAA.js', [`${ROOT}/src/ui/learn/terms/tempo.en.tsx`])).toBe(
      'languages',
    );
    expect(groupOf('assets/terms-ja-AAAA.js', [`${ROOT}/src/ui/learn/terms/tempo.ja.tsx`])).toBe(
      'languages',
    );
    expect(groupOf('assets/terms-ko-AAAA.js', [`${ROOT}/src/ui/learn/terms/tempo.ko.tsx`])).toBe(
      'languages',
    );
    expect(
      groupOf('assets/learn-figures-AAAA.js', [
        `${ROOT}/src/ui/learn/InsideAction.tsx`,
        `${ROOT}/src/ui/learn/staffFigures.tsx`,
      ]),
    ).toBe('languages');
  });

  it('the English dictionary is the app: stored at install, for every language to fall back to', () => {
    expect(groupOf('assets/en-CkT0p3Wm.js', [`${ROOT}/src/i18n/en.ts`])).toBe('app');
    expect(groupOf('assets/x.js', ['C:\\dacapo\\src\\i18n\\en.ts'])).toBe('app');
    // By what it is made from, not by its name: a translation named like it is a language.
    expect(groupOf('assets/en-CkT0p3Wm.js', [`${ROOT}/src/i18n/ko.ts`])).toBe('languages');
    expect(groupOf('assets/x.js', [`${ROOT}/src/i18n/en-GB.ts`])).toBe('languages');
  });

  it('the samples, pictures, bundled art and licence texts are stored when fetched', () => {
    expect(groupOf('piano/A0-f.mp3')).toBe('piano');
    expect(groupOf('learn/two-hands-ink.webp')).toBe('pictures');
    expect(groupOf('incipits/turk-aller-anfang.svg')).toBe('pictures');
    expect(groupOf('keeptime/icon.webp')).toBe('pictures');
    expect(groupOf('badges/app-store-zh-CN.svg')).toBe('pictures');
    expect(groupOf('assets/piano-AAAA.webp', ['src/ui/art/piano.webp'])).toBe('pictures');
    expect(groupOf('assets/purr-AAAA.mp3', ['src/ui/art/purr.mp3'])).toBe('pictures');
    expect(groupOf('licenses/verovio/COPYING')).toBe('licences');
  });

  it('nothing else is the worker’s, including static-site stylesheets', () => {
    expect(groupOf('sw.js')).toBeNull();
    expect(groupOf('_headers')).toBeNull();
    expect(groupOf('robots.txt')).toBeNull();
    expect(groupOf('sitemap.xml')).toBeNull();
    expect(groupOf('social-card.png')).toBeNull();
    expect(groupOf('something-new/file.bin')).toBeNull();
    expect(groupOf('assets/index-CUBJweyU.js.map')).toBeNull();
    expect(groupOf('assets/site-AAAA.css')).toBeNull();
    expect(groupOf('assets/site-home-BBBB.css')).toBeNull();
    expect(groupOf('assets/site-figures-CCCC.css')).toBeNull();
  });

  it('the site’s pages are none of the worker’s, beside the lessons’ pictures or anywhere', () => {
    // docs/SITE.md: written into the build before the list is taken, and left out of it.
    expect(groupOf('learn/index.html')).toBeNull();
    expect(groupOf('learn/staff.html')).toBeNull();
    expect(groupOf('zh-cn/learn/staff.html')).toBeNull();
    expect(groupOf('zh-tw/index.html')).toBeNull();
    expect(groupOf('ja/learn/index.html')).toBeNull();
    expect(groupOf('ko/learn/staff.html')).toBeNull();
    expect(groupOf('ja/learn/terms/index.html')).toBeNull();
    expect(groupOf('ko/learn/terms/tempo.html')).toBeNull();
    expect(groupOf('ja/pieces/bach-prelude-in-c.html')).toBeNull();
    expect(groupOf('pieces/index.html')).toBeNull();
    expect(groupOf('pieces/bach-prelude-in-c.html')).toBeNull();
    expect(groupOf('pieces/bach-prelude-in-c.svg')).toBeNull();
    // The picture next to the page is still stored when fetched.
    expect(groupOf('learn/hands-either-side-ink.webp')).toBe('pictures');
  });

  it('identifies deferred notation and background-warmed files per lesson language', () => {
    expect(isDeferredNotation('assets/vexflow-AAAA.js')).toBe(true);
    expect(isDeferredNotation('assets/bravura-BBBB.woff2')).toBe(true);
    expect(isDeferredNotation('assets/verovio-CCCC.mjs')).toBe(false);

    expect(shouldWarm('assets/lessons-zh-CN-1111.js', 'zh-CN')).toBe(true);
    expect(shouldWarm('assets/lessons-ja-1111.js', 'ja')).toBe(true);
    expect(shouldWarm('assets/lessons-ko-1111.js', 'ko')).toBe(true);
    expect(shouldWarm('assets/lessons-ja-1111.js', 'ko')).toBe(false);
    expect(shouldWarm('assets/lessons-en-1111.js', 'zh-CN')).toBe(false);
    expect(shouldWarm('assets/learn-figures-2222.js', 'zh-CN')).toBe(true);
    expect(shouldWarm('assets/vexflow-3333.js', 'zh-CN')).toBe(true);
    expect(shouldWarm('assets/bravura-4444.woff2', 'zh-CN')).toBe(true);
    expect(shouldWarm('assets/verovio-5555.mjs', 'zh-CN')).toBe(false);
    expect(shouldWarm('assets/terms-zh-CN-6666.js', 'zh-CN')).toBe(false);
  });
});
