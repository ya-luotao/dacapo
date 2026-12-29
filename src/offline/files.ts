// The list of a build's files that the offline worker may store (docs/OFFLINE.md): each with the
// group it is in. vite.config.ts writes the list from the build's own output and puts it in
// sw.js; nothing here knows a file's name in advance.

/**
 * `app` is stored when the worker is installed (the English dictionary with it). The others are
 * large or not always needed: stored when first fetched, and all at once with Settings' "Store
 * everything".
 */
export const OFFLINE_GROUPS = [
  'app',
  'engraver',
  'piano',
  'pictures',
  'languages',
  'licences',
] as const;
export type OfflineGroup = (typeof OFFLINE_GROUPS)[number];

/** The page's address in the list: the scope itself. `index.html` is never asked for by name. */
export const PAGE = '';

/** A file's address below the scope, its group, and its size in bytes. */
export type OfflineFile = readonly [path: string, group: OfflineGroup, bytes: number];

export interface OfflineList {
  /** The hash of `files`. */
  version: string;
  files: readonly OfflineFile[];
}

const VEROVIO = /(?:^|[\\/])node_modules[\\/]verovio[\\/]/;
const BRAVURA = /(?:^|[\\/])@vexflow-fonts[\\/]bravura[\\/]/;
const VEXFLOW =
  /(?:^|[\\/])(?:node_modules[\\/](?:vexflow|@vexflow-fonts)[\\/]|src[\\/]ui[\\/]staff[\\/])/;
const MUSICXML = /(?:^|[\\/])src[\\/]pieces[\\/]library[\\/][^\\/]+\.musicxml(?:\?.*)?$/;
const DICTIONARY = /(?:^|[\\/])src[\\/]i18n[\\/][^\\/]+\.ts$/;
const ENGLISH = /(?:^|[\\/])en\.ts$/;
const LESSON_TEXT = /(?:^|[\\/])src[\\/]ui[\\/]learn[\\/]lessons[\\/][^\\/]+\.tsx$/;
const TERM_TEXT = /(?:^|[\\/])src[\\/]ui[\\/]learn[\\/]terms[\\/][^\\/]+\.tsx$/;
const LEARN_FIGURES =
  /(?:^|[\\/])src[\\/]ui[\\/]learn[\\/](?!lessons[\\/]|terms[\\/]|(?:LearnPage|LessonPage|TermsPage|LoadBoundary|LessonLine|PracticeLinks|kit)\.tsx$|(?:progress|lesson|lessonWords\.(?:zh-TW|ja|ko|de))\.ts$)/;
const ART = /(?:^|[\\/])src[\\/]ui[\\/]art[\\/]/;
const LARGE_ICONS = new Set(['icons/icon-512.png', 'icons/icon-maskable-512.png']);

/**
 * Dynamic-entry modules that form the core offline routes (`/`, `/start`, `/learn`, `/read`,
 * `/play`, `/metronome`, `/settings`) plus the English fallback dictionary. `vite.config.ts`
 * computes the static import closure of the app entry + these entries (excluding deferred
 * notation `vexflow`) so `app` precache stays lean and can never miss a static dependency.
 * Returning-player blocks (`TodayPlan`, `HomeAssignment`) are cached automatically on first load
 * by the worker and `settle(loaded)`.
 */
export const CORE_OFFLINE_ENTRY =
  /(?:^|[\\/])src[\\/](?:i18n[\\/]en\.ts|ui[\\/](?:start[\\/]StartPage\.tsx|learn[\\/](?:LearnPage|LessonPage)\.tsx|pages[\\/](?:PlayPage|ReadPage|SettingsPage)\.tsx|play[\\/]PlayDesk\.tsx|metronome[\\/]MetronomePage\.tsx))$/;

/**
 * Secondary routes and heavy optional engines kept out of the worker's initial `app` install so
 * first-visit precache stays small and fast; cached on first visit or with "Store everything".
 */
const SECONDARY_MODULE =
  /(?:^|[\\/])src[\\/](?:core[\\/](?:scales|scaleProgress|scaleXml|expression|tuneData|tunes|tuneXml|improv|leadSheet|earItems|earMelody|assignments|assignmentShare|assignmentRecords|playback|smfWrite|tempoLadder|recap|trends|barHeatmap|memory|piecePlan|piecesStanding|musicxml|musicxmlMarkings|hands)\.ts|learn[\\/]terms\.ts|pieces[\\/]|storage[\\/]validate\.ts|sync[\\/]incoming\.ts|ui[\\/](?:QuickJump(?:Data)?\.tsx?|pieces[\\/]|notation[\\/]|scales[\\/]|harmony[\\/]|ear[\\/]|progress[\\/]|pages[\\/](?:EarPage|ProgressPage|AboutPage)\.tsx|assignments[\\/]Assignment(?:s|Edit|Open)?Page\.tsx|learn[\\/]TermsPage\.tsx))/;

/**
 * Chunks/assets that are deferred out of `app` at install time (keeping initial precache small)
 * and warmed in the background right after the worker takes charge so `/read` and `/play` open
 * offline after a single visit.
 */
export function isDeferredNotation(path: string): boolean {
  return /^assets\/vexflow-[^/]+\.js$/.test(path) || /^assets\/bravura-[^/]+\.woff2$/.test(path);
}

/**
 * Whether a non-`app` file should be warmed automatically once the worker takes charge: the active
 * language's lesson bundle (1 chunk), shared lesson figures (1 chunk), and the deferred
 * VexFlow/Bravura notation engine so `/learn`, `/read` and `/play` all open offline after a first
 * visit without bloating the worker's initial `install`.
 */
export function shouldWarm(
  path: string,
  lessonLang: 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'ko' | 'de',
): boolean {
  return (
    (path.startsWith(`assets/lessons-${lessonLang}-`) && path.endsWith('.js')) ||
    /^assets\/learn-figures-[^/]+\.js$/.test(path) ||
    isDeferredNotation(path)
  );
}

/**
 * The group of a file of the build, or null when the worker leaves it alone. `from` is what the
 * build made it from: an asset's source files, a dynamic chunk's facade module, or a shared
 * chunk's constituent module ids. When `inAppClosure` is passed by `vite.config.ts` for a JS
 * chunk:
 * - `true`: the chunk is a required static dependency of a core offline route or warmed bundle,
 *   so it stays in `'app'` (after checking explicit engraver/language/picture rules).
 * - `false`: the chunk is outside the core offline closure, so it is deferred to `'engraver'`
 *   (unless classified as `'languages'` or `'pictures'`).
 */
export function groupOf(
  path: string,
  from: readonly string[] = [],
  inAppClosure?: boolean,
): OfflineGroup | null {
  if (path === 'index.html') return 'app';
  // No other page, wherever it is: Cloudflare answers `x.html` with a redirect to `x`, which can
  // never be stored, and one such file among the app's would fail every install.
  if (path.endsWith('.html')) return null;
  if (path.startsWith('assets/')) {
    if (path.endsWith('.map')) return null;
    // The static site's stylesheets (`assets/site*.css`) are for static pages, never the app.
    if (/^assets\/site(?:-(?:home|figures))?-[^/]+\.css$/.test(path)) return null;
    // Verovio's two files, shipped as they are (ui/notation/verovio.ts).
    if (from.length > 0 && from.every((source) => VEROVIO.test(source))) return 'engraver';
    // Bravura music font and VexFlow staff renderer (warmed after install by client.ts).
    if (from.length > 0 && from.every((source) => BRAVURA.test(source))) return 'engraver';
    if (from.length > 0 && from.every((source) => VEXFLOW.test(source))) return 'engraver';
    // Built-in MusicXML pieces (~1.2 MB): useless without Verovio, fetched per piece on demand.
    if (from.length > 0 && from.every((source) => MUSICXML.test(source))) return 'engraver';
    // A dictionary (i18n/locale.ts): its own chunk, loaded when it is the reader's language. All
    // but English, which is the app: it is what every language falls back to, so without it
    // neither an English reader's app nor a language whose dictionary is missing would open
    // without a network.
    if (from.length === 1 && DICTIONARY.test(from[0]!)) {
      return ENGLISH.test(from[0]!) ? 'app' : 'languages';
    }
    // Lesson texts, glossary texts, and shared lesson figures: active lesson language + figures
    // are warmed after install by client.ts; the other languages stay on-demand.
    if (
      from.length > 0 &&
      from.every(
        (source) =>
          LESSON_TEXT.test(source) || TERM_TEXT.test(source) || LEARN_FIGURES.test(source),
      )
    ) {
      return 'languages';
    }
    // Bundled hero/card artwork and Ruby's purr sound: cached on first fetch (home's art during
    // settle) or via "Store everything".
    if (from.length > 0 && from.every((source) => ART.test(source))) return 'pictures';
    // Secondary routes and optional heavy modules (Pieces, Scales, Harmony, Ear, Progress,
    // Assignments, Glossary, About, validators): cached when first visited or via "Store everything".
    if (inAppClosure === false) return 'engraver';
    if (
      inAppClosure === undefined &&
      from.length > 0 &&
      from.every((source) => SECONDARY_MODULE.test(source) || VEROVIO.test(source))
    ) {
      return 'engraver';
    }
    return 'app';
  }
  if (path === 'manifest.webmanifest' || path === 'favicon.svg') return 'app';
  if (LARGE_ICONS.has(path)) return 'pictures';
  if (path.startsWith('icons/')) return 'app';
  if (path.startsWith('piano/')) return 'piano';
  if (path.startsWith('learn/')) return 'pictures';
  if (path.startsWith('incipits/')) return 'pictures';
  if (path.startsWith('keeptime/') || path.startsWith('badges/')) return 'pictures';
  if (path.startsWith('licenses/')) return 'licences';
  // _headers, robots.txt, the sitemap, the social card, sw.js itself, and whatever is added to
  // public/ later: not the app's to keep.
  return null;
}
