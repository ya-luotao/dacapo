import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { JSDOM } from 'jsdom';
import { build, type Plugin, type ResolvedConfig } from 'vite';
import { defineConfig } from 'vitest/config';
import { dictionaryPreloadScript } from './src/i18n/dictionaryPreload.ts';
import {
  CORE_OFFLINE_ENTRY,
  groupOf,
  isDeferredNotation,
  PAGE,
  shouldWarm,
  type OfflineFile,
  type OfflineList,
} from './src/offline/files.ts';
import { listProblems } from './src/offline/list.ts';
import { mirrorDarkThemeCss } from './src/ui/styles/darkThemeMirror.ts';

/**
 * Mirrors top-level `:root[data-theme='dark']` rules into `@media (prefers-color-scheme: dark)`
 * with `:root:not([data-theme='light'])` before Vite compiles CSS, so dark-theme rules are written
 * once in source while staying compatible with Safari 17.0 / iOS 17.0 and no-JS static pages.
 */
function darkThemeMirror(): Plugin {
  return {
    name: 'dacapo:dark-theme-mirror',
    enforce: 'pre',
    transform(code, id) {
      const [clean, query] = id.split('?', 2);
      if (!clean?.endsWith('.css') || query === 'raw') return null;
      const next = mirrorDarkThemeCss(code);
      return next === code ? null : { code: next, map: null };
    },
  };
}

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};

/** Every file below `dir`, as paths from it with `/`. */
function filesBelow(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? filesBelow(join(dir, entry.name), `${prefix}${entry.name}/`)
      : [`${prefix}${entry.name}`],
  );
}

/**
 * The offline worker (docs/OFFLINE.md): once the build is written, lists its files, each with its
 * group and size, and builds src/offline/sw.ts to `sw.js` at the root of the build, without a
 * content hash, with the list and the list's hash in it. Only in a build: `pnpm dev` and the
 * tests have no worker.
 *
 * A build of the site that ends without a sound `sw.js` fails here: from the first release with
 * the worker, every deploy must carry one (docs/OFFLINE.md, "Releases"), or the browsers that
 * have a worker keep it, and what it stored, for good.
 */
function offlineWorker(): Plugin {
  let config: ResolvedConfig;
  /** What each file under assets/ was made from, as `groupOf` wants it. */
  let made: Map<string, string[]> | null = null;
  /** Chunks reachable via static imports from core offline routes or warmed lesson/notation bundles. */
  let appClosure: Set<string> | null = null;
  /** Static imports per chunk, verified at build time so no offline route can ever miss a chunk. */
  let chunkImports: Map<string, string[]> | null = null;
  return {
    name: 'dacapo:offline-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved;
    },
    buildStart() {
      made = null;
      appClosure = null;
      chunkImports = null;
    },
    generateBundle(_options, bundle) {
      made = new Map();
      const imports = new Map<string, string[]>();
      const roots: string[] = [];
      const warmedRoots: string[] = [];
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset') {
          made.set(file.fileName, file.originalFileNames);
          continue;
        }
        imports.set(file.fileName, file.imports);
        if (file.isEntry) {
          made.set(file.fileName, []);
          roots.push(file.fileName);
        } else if (file.isDynamicEntry && file.facadeModuleId) {
          made.set(file.fileName, [file.facadeModuleId]);
          if (CORE_OFFLINE_ENTRY.test(file.facadeModuleId)) roots.push(file.fileName);
        } else {
          const sources = file.moduleIds.filter((id) => !id.startsWith('\0'));
          made.set(file.fileName, sources);
          if (
            isDeferredNotation(file.fileName) ||
            /^assets\/(?:lessons-(?:en|zh-CN|zh-TW|ja|ko|de)|learn-figures)-[^/]+\.js$/.test(
              file.fileName,
            )
          ) {
            warmedRoots.push(file.fileName);
          }
        }
      }
      // Compute the exact static-import closure of core offline routes + warmed bundles (stopping
      // at deferred notation `vexflow` and warmed lesson bundles) so neither core routes nor
      // warmed bundles can ever fail offline with a missing static chunk.
      const closure = new Set<string>(roots);
      const isWarmChunk = (name: string) =>
        isDeferredNotation(name) ||
        /^assets\/(?:lessons-(?:en|zh-CN|zh-TW|ja|ko|de)|learn-figures)-[^/]+\.js$/.test(name);
      const walk = (seeds: readonly string[]) => {
        const queue = [...seeds];
        while (queue.length > 0) {
          const current = queue.pop()!;
          for (const dep of imports.get(current) ?? []) {
            if (isWarmChunk(dep) || closure.has(dep)) continue;
            closure.add(dep);
            queue.push(dep);
          }
        }
      };
      walk(roots);
      walk(warmedRoots);
      appClosure = closure;
      chunkImports = imports;
    },
    async closeBundle() {
      // Not after a failed build, and not for a build that is not the site (SSR).
      if (!made || !appClosure || !chunkImports || config.build.ssr) return;
      const outDir = resolve(config.root, config.build.outDir);
      const files: OfflineFile[] = [];
      const groupByPath = new Map<string, string>();
      for (const path of filesBelow(outDir).sort()) {
        const isChunk = path.startsWith('assets/') && path.endsWith('.js');
        const group = groupOf(path, made.get(path), isChunk ? appClosure.has(path) : undefined);
        if (!group) continue;
        const bytes = statSync(join(outDir, path)).size;
        files.push([path === 'index.html' ? PAGE : path, group, bytes]);
        groupByPath.set(path, group);
      }
      // Verify offline import closure: every static import of an `app` chunk must be in `app` or
      // deferred notation, and every static import of a warmed chunk must be in `app` or warmed
      // for the same lesson language.
      const missingDeps: string[] = [];
      for (const [chunk, deps] of chunkImports) {
        const group = groupByPath.get(chunk);
        if (group === 'app') {
          for (const dep of deps) {
            if (groupByPath.get(dep) !== 'app' && !isDeferredNotation(dep)) {
              missingDeps.push(`${chunk} -> ${dep} (${groupByPath.get(dep) ?? 'unlisted'})`);
            }
          }
          continue;
        }
        for (const lang of ['en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'de'] as const) {
          if (!shouldWarm(chunk, lang)) continue;
          for (const dep of deps) {
            if (groupByPath.get(dep) !== 'app' && !shouldWarm(dep, lang)) {
              missingDeps.push(
                `${chunk} [${lang}] -> ${dep} (${groupByPath.get(dep) ?? 'unlisted'})`,
              );
            }
          }
        }
      }
      if (missingDeps.length > 0) {
        throw new Error(`Offline chunk closure is incomplete: ${missingDeps.join('; ')}.`);
      }
      const version = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 12);
      const list: OfflineList = { version, files };
      made = null;
      appClosure = null;
      chunkImports = null;
      const page = readFileSync(join(outDir, 'index.html'), 'utf8');
      const problems = listProblems(list, page, config.base);
      if (problems.length > 0) {
        throw new Error(`The offline worker's list is not sound: ${problems.join('; ')}.`);
      }
      const worker = join(outDir, 'sw.js');
      // Never the worker of a build before, left in a directory that was not emptied.
      rmSync(worker, { force: true });
      await build({
        configFile: false,
        root: config.root,
        mode: config.mode,
        logLevel: 'warn',
        publicDir: false,
        define: { __OFFLINE_LIST__: JSON.stringify(list) },
        build: {
          outDir,
          emptyOutDir: false,
          // One plain script, as a worker is registered: nothing imported, nothing exported.
          rolldownOptions: {
            input: resolve(config.root, 'src/offline/sw.ts'),
            output: { format: 'iife', entryFileNames: 'sw.js' },
          },
        },
      });
      let written = '';
      try {
        written = readFileSync(worker, 'utf8');
      } catch {
        // Not written: the same failure as one written without the list.
      }
      if (!written.includes(version)) {
        throw new Error('The build did not write sw.js with its list (docs/OFFLINE.md).');
      }
    },
  };
}

/**
 * The reader's dictionary beside the app's script (src/i18n/dictionaryPreload.ts): writes into the
 * built page's head the few lines that name the dictionary of the language the app will start
 * in, each by the name this build gave its chunk. Only in a build: `pnpm dev` loads the
 * dictionaries as modules of their own.
 *
 * The addresses are in the page as `href`s, so the offline worker's check of the page holds them
 * to its list like every other file under assets/ (`listProblems`, below).
 */
function dictionaryPreload(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'dacapo:dictionary-preload',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        if (!context.bundle) return;
        const addresses: Record<string, string> = {};
        for (const file of Object.values(context.bundle)) {
          if (file.type !== 'chunk' || !file.isDynamicEntry || !file.facadeModuleId) continue;
          const dictionary = /[\\/]src[\\/]i18n[\\/]([^\\/]+)\.ts$/.exec(file.facadeModuleId);
          if (dictionary) addresses[dictionary[1]!] = `${config.base}${file.fileName}`;
        }
        // English is a chunk of its own, loaded like the others (src/i18n/locale.ts): were it
        // part of the app's script again, every reader of another language would download both.
        if (!addresses.en) throw new Error('The build made no chunk of the English dictionary.');
        const script = dictionaryPreloadScript(addresses);
        if (script === null) {
          config.logger.warn('The page asks for no dictionary ahead: an address is not plain.');
          return;
        }
        // Just before the app's script, as Vite has written it into the head: after the page's
        // encoding (which must come within its first 1024 bytes) and before the stylesheet (a
        // script after a stylesheet waits for it, and this one must not wait).
        const app = html.indexOf('<script type="module"');
        const head = html.indexOf('</head>');
        if (app < 0 || app > head) {
          throw new Error('The built page has no script of the app in its head.');
        }
        return `${html.slice(0, app)}<script>${script}</script>\n    ${html.slice(app)}`;
      },
    },
  };
}

/** What `src/site/main.ts` gives the build, as far as this file needs to know it. */
interface SiteModule {
  renderSite: (sources: {
    appPage: string;
    origin: string | null;
    stylesheets: { base: string; home: string; figures: string };
    parseXml: (xml: string) => unknown;
  }) => Promise<{ files: { path: string; content: string }[]; appPage: string }>;
}

/**
 * The site's address without its path, from `SITE_URL` (`https://playdacapo.com` for the official
 * build, `pnpm build:site`); the path is the base path. Null for a build that has none: its pages
 * link relatively and it has no sitemap (docs/SITE.md, "Forks and sub-paths").
 */
function siteOrigin(): string | null {
  const given = process.env.SITE_URL?.trim();
  if (!given) return null;
  let url: URL;
  try {
    url = new URL(given);
  } catch {
    throw new Error(`SITE_URL is not an address: ${given}`);
  }
  if (!/^https?:$/.test(url.protocol)) throw new Error(`SITE_URL is not a web address: ${given}`);
  return url.origin;
}

/**
 * The pages a search engine can read (docs/SITE.md): once the app's bundle is written, builds
 * src/site/main.ts for Node, runs it, and writes the pages, the pieces' scores and the sitemap
 * into the build. Only in a build: `pnpm dev` and the tests have no pages.
 *
 * They are written before the offline worker's list is taken (below), which leaves them out: a
 * page is none of the app's files (`groupOf` in src/offline/files.ts). A page that cannot be
 * drawn, or one that would take the place of a file of the app, fails the build.
 */
function sitePages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'dacapo:site-pages',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved;
    },
    async writeBundle(_options, bundle) {
      // Not for a build that is not the site (SSR: this plugin's own, for one).
      if (config.build.ssr) return;
      const outDir = resolve(config.root, config.build.outDir);
      // Beside the dependencies it leaves to Node (React, Verovio), and out of the build.
      const work = resolve(config.root, 'node_modules/.dacapo/site');
      const workCss = resolve(config.root, 'node_modules/.dacapo/site-css');
      rmSync(work, { recursive: true, force: true });
      rmSync(workCss, { recursive: true, force: true });
      // Build the static site's dedicated lightweight external stylesheets (`assets/site-*.css`).
      await build({
        configFile: false,
        root: config.root,
        base: config.base,
        mode: config.mode,
        logLevel: 'warn',
        publicDir: false,
        plugins: [darkThemeMirror()],
        build: {
          outDir: workCss,
          emptyOutDir: true,
          rolldownOptions: {
            input: {
              site: resolve(config.root, 'src/site/styles.ts'),
              'site-home': resolve(config.root, 'src/site/stylesHome.ts'),
              'site-figures': resolve(config.root, 'src/site/stylesFigures.ts'),
            },
          },
        },
      });
      const builtAssets = filesBelow(workCss).filter((file) => file.startsWith('assets/'));
      const findSheet = (prefix: string) => {
        const match = builtAssets.find((file) =>
          new RegExp(`^assets/${prefix}-[^/]+\\.css$`).test(file),
        );
        if (!match) {
          throw new Error(`The site stylesheet build produced no assets/${prefix}-*.css.`);
        }
        return match;
      };
      const stylesheets = {
        base: findSheet('site'),
        home: findSheet('site-home'),
        figures: findSheet('site-figures'),
      };
      const sheetFiles = Object.values(stylesheets).map((path) => ({
        path,
        content: readFileSync(join(workCss, path), 'utf8'),
      }));
      const sheetSet = new Set(Object.values(stylesheets));
      // Every font or artwork referenced by site-*.css must already exist in outDir/assets/
      // (with identical content hashes from the main app build).
      for (const asset of builtAssets) {
        if (sheetSet.has(asset) || asset.endsWith('.js')) continue;
        if (!(asset in bundle)) {
          throw new Error(
            `Site stylesheet references an asset missing from the app build: ${asset}`,
          );
        }
      }
      await build({
        configFile: false,
        root: config.root,
        base: config.base,
        mode: config.mode,
        logLevel: 'warn',
        publicDir: false,
        plugins: [react()],
        define: { __APP_VERSION__: JSON.stringify(pkg.version) },
        build: {
          ssr: resolve(config.root, 'src/site/main.ts'),
          outDir: work,
          emptyOutDir: true,
        },
      });
      // The address differs from build to build, so a second build in one process runs its own.
      const built = `${pathToFileURL(join(work, 'main.js')).href}?${Date.now()}`;
      const { renderSite } = (await import(built)) as SiteModule;
      // The scores are MusicXML, read as the app reads them: with a DOM parser, here jsdom's.
      const parser = new new JSDOM('').window.DOMParser();
      const { files, appPage } = await renderSite({
        appPage: readFileSync(join(outDir, 'index.html'), 'utf8'),
        origin: siteOrigin(),
        stylesheets,
        parseXml: (xml) => parser.parseFromString(xml, 'application/xml'),
      });
      const allSiteFiles = [...sheetFiles, ...files];
      // The app's own files: what the bundle holds and what public/ gave.
      const taken = new Set(Object.keys(bundle));
      if (config.publicDir) for (const file of filesBelow(config.publicDir)) taken.add(file);
      for (const file of allSiteFiles) {
        if (taken.has(file.path)) {
          throw new Error(`A page of the site would replace a file of the app: ${file.path}.`);
        }
        const to = join(outDir, file.path);
        mkdirSync(dirname(to), { recursive: true });
        writeFileSync(to, file.content);
      }
      // The app's page, its <noscript> now the English home: still the app's, and the worker's
      // list, taken after this, has it as it now is.
      writeFileSync(join(outDir, 'index.html'), appPage);
      const bytes = allSiteFiles.reduce((sum, file) => sum + Buffer.byteLength(file.content), 0);
      const cssSummary = sheetFiles
        .map((file) => `${file.path} (${(Buffer.byteLength(file.content) / 1024).toFixed(1)} kB)`)
        .join(', ');
      config.logger.info(
        `site: ${allSiteFiles.length} files (${(bytes / 1e6).toFixed(1)} MB), ${cssSummary}, ${
          siteOrigin() ?? 'no address: relative links, no sitemap'
        }`,
      );
    },
  };
}

/**
 * Exact set of source modules statically reachable from `src/main.tsx` (following relative static
 * imports/exports, matching `src/ui/assignments/startup.test.ts`). Used by `codeSplitting` so
 * `core-shared` only ever merges modules already loaded on Home startup and never pulls lazy
 * practice/piece/scale code into the initial bundle.
 */
function startupModules(root: string): Set<string> {
  const entry = resolve(root, 'src/main.tsx');
  const seen = new Set<string>([entry]);
  const queue = [entry];
  const stmt = /^(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?'(\.{1,2}\/[^']+\.tsx?)'/gm;
  while (queue.length > 0) {
    const file = queue.pop()!;
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const dir = dirname(file);
    for (const match of text.matchAll(stmt)) {
      const next = resolve(dir, match[1]!);
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen;
}

const STARTUP_MODULES = startupModules(resolve(dirname(fileURLToPath(import.meta.url))));

export default defineConfig({
  // A sub-path such as `/dacapo/` when the app is served below the site root; `/` by default.
  base: process.env.BASE_PATH ?? '/',
  // The pages before the worker: its list is taken from the build as it then stands.
  plugins: [darkThemeMirror(), react(), dictionaryPreload(), sitePages(), offlineWorker()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // React in a chunk of its own: it changes with a dependency update, not with every
            // release, so a returning visitor keeps it cached while the app's own chunk changes.
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            // VexFlow + GrandStaff + Bravura URL stub (~620 kB): isolated so sw.js initial `app`
            // install stays lean and `client.ts` warms it right after first load beside Bravura.
            {
              name: 'vexflow',
              test: /node_modules[\\/](?:vexflow|@vexflow-fonts)[\\/]|src[\\/]ui[\\/]staff[\\/]/,
              priority: 35,
              includeDependenciesRecursively: false,
            },
            // Lesson texts bundled per lesson language (`lessons-en`, `lessons-zh-CN`,
            // `lessons-zh-TW`, `lessons-ja`, `lessons-ko`, `lessons-de`), collapsing 96 tiny chunks into 6 so
            // only the active language is cached on first visit (1 request).
            {
              debugName: 'lessons',
              name(id) {
                const match =
                  /[\\/]src[\\/]ui[\\/]learn[\\/]lessons[\\/][^\\/]+\.(en|zh-CN|zh-TW|ja|ko|de)\.tsx$/.exec(
                    id,
                  );
                return match ? `lessons-${match[1]}` : null;
              },
              priority: 30,
              includeDependenciesRecursively: false,
            },
            // Glossary texts bundled per locale (`terms-en`, `terms-zh-CN`, `terms-zh-TW`, `terms-ja`,
            // `terms-ko`, `terms-de`).
            {
              debugName: 'terms',
              name(id) {
                const match =
                  /[\\/]src[\\/]ui[\\/]learn[\\/]terms[\\/][^\\/]+\.(en|zh-CN|zh-TW|ja|ko|de)\.tsx$/.exec(
                    id,
                  );
                return match ? `terms-${match[1]}` : null;
              },
              priority: 30,
              includeDependenciesRecursively: false,
            },
            // Shared lesson figure components (`src/ui/learn/*` other than pages, texts,
            // LessonLine, PracticeLinks, TermLinks and progress), warmed beside the active language's lesson bundle.
            {
              name: 'learn-figures',
              test: /[\\/]src[\\/]ui[\\/]learn[\\/](?!lessons[\\/]|terms[\\/]|(?:LearnPage|LessonPage|TermsPage|LoadBoundary|LessonLine|PracticeLinks|TermLinks|kit)\.tsx$|(?:progress|lesson|lessonWords\.(?:zh-TW|ja|ko|de))\.ts$)/,
              priority: 25,
              includeDependenciesRecursively: false,
            },
            // Consolidate modules already statically reachable from `src/main.tsx` (`STARTUP_MODULES`)
            // plus `wouter` so Home startup never fans out across dozens of tiny chunks and NEVER
            // pulls lazy practice/piece/scale code into initial page load.
            {
              name: 'core-shared',
              test: (id) => STARTUP_MODULES.has(id) || /[\\/]node_modules[\\/]wouter[\\/]/.test(id),
              minShareCount: 2,
              priority: 15,
              includeDependenciesRecursively: false,
            },
            // Consolidate lazy shared practice/lesson modules (strictly outside `STARTUP_MODULES`)
            // so `sw.js` `app` precache stays compact without pulling `scales`, `musicxml`,
            // `validate`, `verovio` or `vexflow` into `core-shared`.
            {
              name: 'practice-shared',
              test: (id) =>
                !STARTUP_MODULES.has(id) &&
                /[\\/]src[\\/](?:core[\\/](?:today|curriculum|mastery|scaleRanking|evenness|assignments|assignmentShare|piecePlan|piecesStanding|memory|tempoLadder|advice|cadences|ornaments|transpose|scaleClick|roadmap|pianoAction|progressions|improv|theorySession|theoryFormat|sightRead|sightLevels|sightFormat|rhythmRun|rhythmFormat|playback|score|wait|review|robust|pieceRun|freePlay|levels|levelChoice|weakness|scaleAlign|scaleTypes|drift|earItems|harmonySession)\.ts$|ui[\\/](?:SummaryEnd\.tsx$|Advice\.tsx$|cardAdvice\.ts$|Calibration\.tsx$|KeyboardHint\.tsx$|DeviceStatus\.tsx$|piano[\\/]|read[\\/]|play[\\/]|start[\\/]|learn[\\/](?:lesson\.ts|lessonWords\.(?:zh-TW|ja|ko|de)\.ts|kit\.tsx|LoadBoundary\.tsx|LessonLine\.tsx)$|pieces[\\/]planWords\.ts$))/.test(
                  id,
                ),
              minShareCount: 2,
              priority: 10,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    css: {
      include: /\?raw$/,
    },
  },
});
