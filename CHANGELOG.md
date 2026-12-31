# Changelog

All notable changes to dacapo are listed here. Versions follow
[Semantic Versioning](https://semver.org/); the export file format has its own version number,
which is noted when it changes.

## Unreleased

Nothing yet.

## 0.3.0 — 2026-12-31

A warm-paper redesign with Ruby the white cat as coach; a full German edition with German note
names, plus all sixteen beginner lessons and the 63-term music theory glossary in all six
languages; a 40-piece built-in library (27 with audited public-domain fingering, 11 lead sheets
including minor keys and seventh chords); per-device touch velocity and sustain pedal calibration
unlocking deterministic expression and technique advice; Quick Jump (`⌘K`), a Free Play desk with
MIDI export, guided Today and assignment flows, QR codes and local shareable practice cards, a
much slimmer offline precache, accessibility upgrades, Verovio 6.5.0, and fixes for long pieces,
imported MusicXML and MIDI output. The newest is first.

Database version 9 (unchanged), export format version 10 (unchanged), and sync schema 23 (up from
22 in `0.2.0`, for minor-key Ear tunes): an updated signed-in device pulls from cursor 0 once so
it picks up records older builds skipped; forks deploying their own copy should only roll forward
([docs/SYNC.md](docs/SYNC.md), "Builds").

### Contributors

- **Contributor credits in the app and READMEs**: credited recent external contributors — Martin
  Leitner-Ankerl (`martinus`), Benedetto Marotta (`b-marotta`) and Jacky (`newbdez33`) — with
  profile links in the About page's Thanks section across all six languages and in all six README
  editions.

### German

- **dacapo in German**: the whole app, the sixteen lessons, the glossary, the site's pages
  (`/de/…`) and the README, chosen for a German browser or in Settings.
- **With the German names of notes.** B natural is H, B flat is B, and the sign is part of the name:
  Fis, Es, As. Keys are C-Dur and a-Moll. Chord symbols keep their signs and change one letter
  (Hm7, G/H, B♭7), in the engraved scores too. Intervals in shorthand are k3, g3 and r5. The octave
  stays a number (C4 is middle C), and Do Re Mi is there as in every language.
- **The keys follow**: the labels of the computer keyboard swap Y and Z, H and B answer a chord's
  root in Read, and v, k, r, g and ü an interval's quality. Sixteenths are counted "1 e & e",
  triplets "1 o le".

### Small fixes

- **Imported scores with hidden notes**: notes the score does not show are no longer asked for.
  MuseScore scores often spell a trill out in them, and wait mode stopped there for keys that were
  nowhere on the page. A piece that has them counts as a new version: its earlier runs are kept,
  but not compared.
- **Imported scores with an ending that is never closed** (a _Für Elise_ in circulation) play their
  bars in order: the ending stops where the next repeat begins. They count as a new version too.
- **Imported scores with a tie from one voice into another**, or into a second ending, hold the
  note: wait mode asked for the key again. These pieces too count as a new version.
- **Imported scores with an empty piano part** take the hands from a part that has notes.
- **Imported scores with a multi-bar rest** draw each of its bars, so the cursor and the loop stay on
  the right bar after it.
- **Long pieces are drawn to the end.** On a phone the score stopped after some 100 to 200 bars (the
  third movement of the _Moonlight Sonata_ at bar 159 of 201), and the cursor was gone from there
  on.
- **Linux: Midi Through is not taken for a keyboard.** ALSA's loopback port is always there and
  listed first, so "Automatic" sent demos and the other hand to it, where nothing sounds, instead
  of to the connected keyboard or the built-in piano. It can still be chosen in Settings → Sound.
- **Settings → Sound**: "Automatic" names the output it would use while another one is chosen. It
  said "none found" then, even with a keyboard connected.

### Verovio 6.5.0 and dependency updates (#60, #61)

- **Verovio 6.5.0**: upgraded Verovio from 6.4.1 to 6.5.0, regenerated all 40 built-in piece
  incipits (`public/incipits/*.svg`, `src/pieces/library/incipits.json`) with embedded Bravura
  and zero external font requests, and updated LGPL-3.0 / third-party notices and bundle SHA-256
  hashes in `THIRD_PARTY_NOTICES.md`, `public/licenses/verovio/` and About.
- **Toolchain updates**: updated Vite to 8.4.6, `@vitejs/plugin-react` to 6.4.0,
  `typescript-eslint` to 8.77.0 and `globals` to 17.15.1.

### Japanese and Korean beginner lessons and music theory glossary (#55, #58)

- **All 16 beginner lessons in Japanese and Korean (#58)**: added all 15 numbered lessons plus
  _Inside the piano_ in Japanese (`ja`) and Korean (`ko`), eliminating the English fallback across
  Learn, Quick Jump, lesson lines and glossary/piece cross-links, and generating 34 static pages
  under `/ja/learn/` and `/ko/learn/`.
- **63-term music theory glossary in Japanese and Korean (#55)**: added all 63 glossary terms and
  67 shared figure words in Japanese and Korean, generating 128 static pages under
  `/ja/learn/terms/` and `/ko/learn/terms/`.
- **Per-language offline bundles**: `lessons-{ja,ko}` and `terms-{ja,ko}` stay in the service
  worker's `languages` group, adding zero bytes to the initial `app` precache.

### Expanded grade 2–5 repertoire and minor/seventh-chord lead sheets (#57)

- **Six grade 2–5 public-domain works** with audited pre-1923 public-domain fingering —
  Burgmüller's _La Pastorale_ (Op. 100 No. 3), Chopin's _Prelude in A major_ (Op. 28 No. 7) and
  _Prelude in E minor_ (Op. 28 No. 4), Grieg's _Arietta_ (Op. 12 No. 1), Bach's _Invention No. 4
  in D minor_ (BWV 775), and Mendelssohn's _Venetian Boat Song_ (Op. 30 No. 6) — bringing the
  built-in library to 40 works (29 graded pieces, 11 lead sheets; 27 with audited fingering).
- **Three minor-key and seventh-chord lead sheets** — _God Rest You Merry, Gentlemen_,
  _Greensleeves_ and _All Through the Night_ — wired into Ear → Tunes with minor-key support
  (`SYNC_SCHEMA` 22 → 23) and enharmonic chord-root respelling when transposing across all 12
  keys.

### Touch and pedal calibration, calibrated advice and advice engine fixes (#51)

- **Per-device touch velocity and sustain pedal calibration (`Settings → Sound`)**: ~15-second
  guided calibration (soft, medium and loud strokes plus pedal press/release) stored locally per
  MIDI keyboard (`dacapo.touch`), distinguishing switch pedals from continuous half-pedals and
  detecting normal or inverted sustain pedal polarity.
- **Unlocked deterministic expression and technique advice**: calibrated MIDI keyboards unlock
  expression advice (pedal blurs/gaps, dynamic contrast, melody balance, articulation) and
  technique advice (trills, chords, repeated notes, legato connection, accents); uncalibrated
  keyboards keep the "never guess" boundary and offer a quiet link to calibrate.
- **Advice engine upgrades**: added deterministic improvisation advice, sight-reading / Read
  rhythm / rhythm dictation tendency and slower-tempo advice, a one-time latency calibration offer
  on the first uncalibrated timed run, and an adaptive fast-subdivision in-time window
  (`inTimeWindow`, 25–50 ms).

### Accessibility and documentation

- **Skip to main content** in the web app (focuses `#main` without disturbing the hash route) and
  on all static site pages (`#root > a.skip-link` before `<header>`), localised in every
  language.
- **Quick Jump (`⌘K` / `Ctrl K`) keyboard and ARIA hardening**: `Tab` / `Shift+Tab` focus trap
  and outside-`focusin` guard while open; valid `combobox` / `listbox` / `group` / `option`
  semantics (`role="option"` on non-button rows, `Clear` moved outside `role="listbox"`, empty
  state announced via `role="status"`).
- **Keyboard-accessible on-screen piano**: roving `tabIndex` (a single tab stop defaulting to
  middle C or the range centre) with `ArrowLeft` / `ArrowRight` (±1 semitone),
  `PageDown` / `PageUp` (±1 octave), `Home` / `End` navigation and `Enter` / `Space` activation,
  without changing pointer, touch or computer-keyboard playing; high-contrast focus ring on black
  keys.
- **Dialog guards**: guarded `showModal()` with `!dialog.open` in Ruby's wardrobe dialog and the
  mobile navigation drawer.
- **Documentation refreshed**: updated `CHANGELOG.md`, aligned all five `README` editions to the
  concise structure, updated `docs/FEATURES*.md`, `docs/START.md`, `docs/SITE.md`,
  `docs/APPLE.md`, `docs/TRANSLATING.md`, and `.github/ISSUE_TEMPLATE/translation.yml` to match
  the current codebase.

### Static site conversion, lightweight CSS and slim offline precache (#52)

- **Static home conversion & JSON-LD**: non-English static home pages (`/zh-cn/`, `/zh-tw/`,
  `/ja/`, `/ko/`) and `/`’s `<noscript>` now show static Ruby (linking to `/start`) and a
  clickable `Specimen` card (linking to `/read`); non-English home pages emit both `WebSite` and
  `WebApplication` JSON-LD.
- **Direct exercise links & lesson ↔ piece cross-links**: every `.exercise-line` on the 48 static
  lesson pages links straight into the app at `?exercise=<n>`, and `LessonPage` scrolls to and
  focuses that exercise on load. Static lessons link to related pieces (`#site-lesson-pieces`),
  static pieces link back to preparing lessons (`#site-piece-lessons`), and rhythm/tempo pages
  carry a quiet Keeptime recommendation with `?ct=dacapo&mt=8`.
- **Dedicated static stylesheets & dark-theme mirroring**: shared CSS is split into
  `src/ui/styles/{tokens,base,content,home,figures,print}.css` with single-source
  `:root[data-theme='dark']` rules mirrored into `@media (prefers-color-scheme: dark)` at build
  time. Static pages link hashed external stylesheets (`assets/site*.css`, 32–47 kB per page,
  zero inline `<style>`), cutting blocking CSS by over 85 %.
- **Slimmer offline precache & smaller learn artwork**: `sw.js` `app` precache trimmed from 286
  files (~5.4 MB) to ~66 files (~1.75 MB) with background warming of the active language's
  lessons, figures and VexFlow/Bravura; `public/learn/` illustrations compressed from 2.34 MB to
  685 kB; static HTML routes served with 1-hour `Cache-Control` + 24-hour `stale-while-revalidate`
  ([docs/SITE.md](docs/SITE.md), [docs/OFFLINE.md](docs/OFFLINE.md)).

### Contextual glossary, technique/expression loops and Free Play upgrades (#48)

- **Contextual glossary links** across practice UI (`ExpressionPanel`, piece score markings, Read
  and Harmony summaries) open the matching glossary term directly.
- **Technique & expression in the practice loop**: technique exercises are included in Today's
  plan, weekly recaps and trends, and pieces with expression markings gain an optional Expression
  stage in their piece plan.
- **Free Play MIDI export & live readout**: `PlayDesk` exports recorded scratch phrases as
  Standard MIDI Files (`saveMidi`) and displays real-time chord symbols and key velocity alongside
  played note names.

### Audited public-domain fingering for 11 more built-in pieces (#50)

- Added audited fingering from public-domain editions (and our _Ode to Joy_ arrangement) to 11
  built-in pieces — Petzold's two minuets, Bach's Musette in D and Prelude in C, Burgmüller's
  _Arabesque_ and _La Candeur_, Schumann's _Soldiers' March_, Beethoven's _Ode to Joy_ and _Für
  Elise_, Tchaikovsky's _Morning Prayer_, and Chopin's _Prelude in C minor_ — bringing fingered
  built-in pieces to 21 of 31.

### Zero-backend sharing: QR codes, templates, deep links and share cards (#49)

- **Assignment QR codes, native share & starter templates**: zero-dependency SVG QR codes in
  `ShareBox` and printed assignments (`src/core/qr.ts`), `navigator.share()` support where
  available, and three score-verified starter assignment templates.
- **Practice deep links & local share cards**: **Copy practice link** across Pieces, Scales,
  Read, Ear and Harmony; public profile entry hint on Progress; and zero-backend local 16:9 share
  card image export (weekly recap, year grid, Ruby milestone) in light and dark themes.

### SEO, performance, hardening and refactoring (#41–#47)

- **Hardening (#41, #44)**: lesson demonstrations play through the selected MIDI output; WebKit
  `interrupted` `AudioContext` resume; unified `hasOpenDialog()` guards across keyboard/MIDI
  shortcuts; piano sample fetches ordered outward from E4; route-level `ErrorBoundary`; updated
  `og:image:alt` in all five languages.
- **Performance & SEO (#45, #46)**: Cloudflare `_headers` caching and security headers, PNG
  compression, Apple web-bundle trim, lazy `PlayPage`, enriched structured data, internal links,
  score caching and CI `SITE_URL` guard.
- **Maintainability & dependencies (#42, #43, #47)**: split `PieceSession.tsx` into focused hooks
  and UI subcomponents; updated dependencies including Vite 8.4.4, VexFlow 5.12.0, Verovio 6.4.1,
  ESLint 10, Vitest 5 and Playwright 1.66.

### Ruby the coach and warm paper redesign

- **Warm paper, Fraunces + DM Sans and vermilion**: warm ivory paper (`#fdfaf4`), piano-case dark
  theme (`#131110`), vermilion accent (`#bd3e16`), amber for wrong answers, dark-theme music kept
  on ivory sheets, and bundled Fraunces, DM Sans and `dacapo Accidentals` fonts (Source Serif 4
  and Source Sans 3 removed).
- **Ruby the white cat**: perched on the home grand piano, unlocks accessories from active
  practice time (hearts and wardrobe), purrs when petted, and coaches players through lessons
  (**Practise with Ruby**, **Show me**) and Read (directional guidance and missed-note revisits).
- **First-visit three-note quiz**: **Quiz me** on the home specimen plays three notes one by one
  and rings them together as a C major chord.
- **Sidebar navigation**: replaces the top header bar with a sidebar (and drawer on narrow
  screens) that gives way during active sessions. A newcomer's sidebar lists five pages (**Today**,
  **Learn**, **Read**, **Pieces**, **Progress**) with the rest folded under **All practice**;
  players who said on Start that they play already get every page listed.
- **Home counts towards the daily goal**: Today's readout shows minutes played against the daily
  goal (the same goal Progress judges the day by), with the keyboard below to play any key and
  start the next step.
- **TestFlight `0.2.0 (1)`–`(3)`**: set the iOS bundle ID (`co.rubycat.dacapo`), shipped Ruby's
  piano app icon for iOS and web installs, and deferred WebKit startup until UIKit is running.

### Practice flow, Free Play, Quick Jump and mobile landscape (#27–#36)

- **Quick Jump (`⌘K` / `Ctrl K`)**: command palette searching pages, practice modes, built-in and
  imported pieces, lessons and glossary terms, with recent jump history.
- **Instrument status chip**: live MIDI/keyboard status, last-played note flash, sound output and
  retry control in the sidebar/topbar beside the metronome chip.
- **Guided Today & continuous assignment flows**: return links and next-step flow bars carry you
  through Today's plan and assignment checklists (`?assignment=<id>`), with query deep links and
  double-click level/progression launch.
- **Score, library & scales UX**: interactive score bar picker, quick toggles and `Space`
  transport on pieces; library search and fits-keyboard filters; searchable glossary with group
  pills; scales circle-of-fifths/variant steppers, `[`/`]` shortcuts and progress filter.
- **Free Play desk & Escape to stop**: Play gains a live grand staff and scratch phrase recorder;
  `Escape` stops active sessions consistently across pages.
- **Short-landscape mobile layouts (#31, #35, #36)**: compact landscape Read, Ear, Harmony and
  Theory layouts keep notation and piano legible on phones while preserving desktop laptop layouts.
- **Keeptime companion recommendation**: quiet recommendation for Keeptime: Metronome on Home,
  Metronome and READMEs with official localised App Store badges and product page link.

### A glossary

- **Sixty-three words of theory, each in a few lines with an example to hear**, in four groups:
  intervals, keys (with an interactive circle of fifths), finding your way in a score (repeats,
  endings, D.C., D.S., Fine, coda, 8va), and tempo and expression. In English, Simplified Chinese
  and Traditional Chinese, under Learn.
- **Each term has a page of its own on the site** (`/learn/terms/perfect-fifth`, `/zh-cn/…`,
  `/zh-tw/…`) with `DefinedTerm` data, in the sitemap and in `llms.txt`.

### For readers that run no script

- **`/` has the home page in its HTML**: the build writes the English home into the app's
  `<noscript>`, with links to the lessons, the glossary, the pieces and the home pages in the
  other languages.
- **`/llms.txt`**: the site in one plain file for language models, written by the build beside
  the sitemap and from the same list.

### Earlier Unreleased improvements

- **Progress before the first practice**: empty Progress explains its four sections; Read answer
  motion swells right notes and nudges wrong answers (respecting `prefers-reduced-motion`);
  About opens with a preface before third-party licences; built-in pieces show engraved incipits
  in the library; CJK punctuation trimming and Linux Latin-first English fallback; on-demand
  English dictionary and deferred MusicXML/library startup loading
  ([docs/OFFLINE.md](docs/OFFLINE.md), [docs/TRANSLATING.md](docs/TRANSLATING.md)).

## 0.2.0 — 2026-10-02

Everything built since the MVP. Pieces on the real score in wait, rhythm and memory mode, with a
library of thirty-one works, playback, a review schedule and a plan for learning each; scales and
technique measured for evenness; ear training, theory, rhythm and sight-reading; harmony from
chord symbols to improvising; fifteen lessons in three languages; expression judged from the
score's own markings; a plan for the day and a sentence of advice after each run; assignments
between a teacher and a student; an optional account that syncs between devices; the app working
without a network; and pages of their own for the lessons and the pieces. The newest is first.

Database version 9 and sync schema 22: a browser that has opened this release cannot open its
data with an older build ([docs/SYNC.md](docs/SYNC.md), "Builds").

Export format version 10: the file now includes imported pieces (from version 2), piece practice
sessions and their step records (from version 3), rhythm-mode steps with their timings (from
version 4), scale sessions with every scale run as played (from version 5), ear-training answers
and sessions (from version 6; the theory cards', Read's rhythm, rhythm dictation's, the tunes'
and the chord symbols' answers and sessions go in the same lists), the
click's tempo and grid of scale runs played with it (from version 7), the takes of piece runs
(from version 8), assignments and kept reports (from version 9), and the lessons finished (from
version 10). Version 1 to 9 files still import.

### Small fixes

- **No MIDI on a phone or a tablet**: the help under "MIDI is not available in this browser"
  (Play, Settings → Sound, the start page) names the keys on the screen, not a computer
  keyboard the device does not have. On a computer it reads as before.
- **Lesson 14's session plan**: the four lengths (10, 20, 30, 45 minutes) fit a phone's width
  in Chinese too; the last one was cut off.
- **Scales**: "(rough: few notes)" goes under the timing spread where the column cannot hold
  both. In Japanese and Chinese it ran over the figure beside it.
- **Weak bars count times through**, and now say so: "Times through (last 5)", "your last 3
  times through", where they said runs. A time round a loop has counted since the piece's
  plan, so the map could say "3 runs" beside a card's "1 run", which counts sessions.

### The instrument's keys (G6c, [docs/PERSONAL.md](docs/PERSONAL.md))

- **Settings → Sound → Your keyboard**: 88 keys (A0–C8, as before), 76 (E1–G7), 73 (E1–E7), 61
  (C2–C7), 49 (C2–C6), or **Other**: press the lowest key of your MIDI keyboard, then the
  highest. Kept on the device, neither synced nor exported. The computer keys and the keys on
  the screen reach every note as before.
- **Nothing is taken away; what does not fit is said, and the app plays it.** A piece's card
  and its page say when it goes beyond your keyboard ("Goes below your keyboard, to A1"). In
  wait, memory and rhythm mode the notes beyond it are played for you with their step, as the
  other hand's are, and are neither waited for nor counted; a step with nothing left to play is
  passed. The summary says how many notes were played for you.
- **The run counts as any other**: for the review, an assignment, weak bars, the plan, the
  tempo ladder and the advice, with its figures those of the notes you had. Played back, it is
  heard whole: your keys, and the notes the app played for you.
- **Scales**: the octaves and hands that run beyond your keyboard are marked in the setup, and
  are not proposed by today's plan or as the scale to play next; they can still be chosen.
- **Read**: a card for a note beyond your keyboard is not drawn, and a level left with fewer
  than five notes says so. On Ear, the chord cards and sight-reading, a key asked for beyond
  your keyboard is right in any octave.
- **Play** shows your keyboard's keys, and all 88 when asked.
- **A piece's plan** is made for your keyboard: a hand with nothing to play in a phrase is not
  asked for.
- **Records and sync.** A step that was passed is recorded as one (an empty list of keys), and
  a run's session says how many notes were played for the player and which keyboard it was
  played on. A build from before refuses the first and leaves out the rest, so the sync schema
  is 22: an updated device pulls
  everything again and takes back what it had left out. The export format stays at version 10
  (a build from before lists the steps passed among the records it could not read and imports
  the rest), and the database stays at version 9.

### Pages a search engine can read (W1 and W2, [docs/SITE.md](docs/SITE.md))

- **The lessons have pages of their own**: `playdacapo.com/learn/` and a page for each of the
  fifteen lessons and Inside the piano, in English, Simplified Chinese (`/zh-cn/learn/…`) and
  Traditional Chinese (`/zh-tw/learn/…`). A page is the lesson's whole text with its figures as
  they first appear, written into the build as plain HTML: it reads without scripts, and begins
  and ends with **Open this lesson in dacapo**. A figure's buttons are left out, and a line stands
  in place of each exercise.
- **So do the built-in pieces**: `playdacapo.com/pieces/` and a page for each of the thirty-one,
  in the five languages, with the library's note, the piece's period and form, its bars, key and
  time, whether it carries its edition's fingering, where it comes from, and **its score**,
  engraved when the site is built. **Practise it in dacapo** opens the piece in the app.
- **A home page in each language** (`/zh-cn/`, `/zh-tw/`, `/ja/`, `/ko/`): what a first visit
  shows, with Start going to the app in that language.
- The app takes **`?lang=`** as the visitor's language when they have not chosen one (it becomes
  their choice, as picking it in Settings would), and drops it from the address. The footer has
  plain links to the lessons and the pieces, and About names the pages.
- `sitemap.xml` is written by the build and lists every page with its alternates. The offline
  worker leaves the pages alone, and the Apple app's bundle leaves them out.
- `learn`, `pieces`, `zh-cn`, `zh-tw`, `en`, `start` and `sitemap` can no longer be taken as
  usernames (in the app now; in the account service with its next deploy).

### What to work on next: cards (G2c, [docs/ADVICE.md](docs/ADVICE.md))

- **Practise these.** After a session of cards with something missed, or something slower than
  the level's mastery allows, a button starts a short session of just those items, filled up to
  three with the level's weakest: ten cards, or twice the items. On Read's notes, intervals, key signatures and chords, Ear's
  intervals and chords and Harmony's chord symbols; on Read's rhythm it is four lines built of
  the cells to work on. It is a session of the level like any other: its answers count for the
  level's figures and its mastery.
- **On the Progress page** the heatmap's weakest notes and each kind of question's weakest
  items have the same button: it opens the practice on a session of those items
  (`#/read?family=notes&level=L2&items=…`). Items the level does not have are dropped, and with
  none left the page opens on the level.
- **Mastered, just now.** The summary of the session that masters a level says so, and **Next
  level** is its first button, the one Enter presses. After a family's last level it names the
  family to go on with ("Next: Read · Intervals.") and opens it on the level it suggests.
- **A level too far.** Under 60 % right in a session while the level below is not mastered:
  the summary says so in one sentence, and its first button is that level. A session stopped
  before its tenth answer is not told.
- Nothing new is stored, synced or exported.

### A piece's plan (G5c, [docs/PIECES.md](docs/PIECES.md))

- **Plan**, under a piece's Options beside Weak bars: how a teacher would take the piece. It is
  cut into its phrases (four bars, or fewer up to a double bar), and each phrase has its stages
  in the order they are worked: **Right hand**, **Left hand**, **Together**, then **In time**;
  after the phrases, **The whole piece**. One line says what comes next ("Next: bars 5–8, left
  hand") with **Start**, and a table has the phrases as rows and the stages as columns.
- **Each cell is a button** that sets the loop, the hands, the mode and the tempo and starts the
  run, with a tick once its stage is done. The order is a suggestion: any stage can be started.
- **A stage is done by your records**, by lines the app already draws: a hand, or together,
  when every bar of the phrase is steady with those hands (its last three times through without
  a wrong note and without hesitating: press the cell and play the phrase three times round);
  in time, by one time through the phrase in rhythm mode, clean and in time, at the tempo
  ladder's rung or any other; the whole piece, by a run to its end, which is also what brings
  it into review. The tick comes as the round ends. A bar that stops being steady opens its
  stage again.
- **A time through a loop is a run** for the bars' figures: a card's "bars steady", the Weak
  bars map with its last five runs, and the plan count each time round a loop as a run, where a
  looped run used to count once however often it went round. So three clean times round make a
  bar steady. Runs without a loop count as before.
- **Today's step for the piece in hand opens the plan's next step**, and says which ("Bars
  5–8, left hand · Last played 2 days ago"); so does **Continue** under Next for you on the
  Pieces page.
- A piece written for one hand, a lead sheet among them, has that hand, In time and the whole
  piece. Imported pieces have a plan too.
- Nothing is stored for it: the plan is the records read another way, so it is the same on
  every device the records are on. Only whether the panel is shown is kept, in the browser.

### Next for you (G5b, [docs/PIECES.md](docs/PIECES.md))

- **The Pieces page says which piece is yours now.** One row above the library, **Next for
  you**: the piece you have in hand (practised in the last fourteen days and not yet played to
  its end), with when you last played it, how many of its bars are steady and **Continue**; or,
  when none is in hand, the piece to begin next, with its grade and length and **Begin**.
- **The next piece goes by the grade you have reached**: the first piece you have not begun at
  the highest grade of a piece you played to its end, and the first of the grade above once
  that grade has none left. It no longer goes back to the first pieces for someone playing
  grade 3, and never jumps more than a grade. Today's plan and Where you are propose the same
  piece.
- **Each grade's heading** says how many of its pieces you have played to the end ("Grade 1 ·
  2 of 6").
- Worked out from your records; nothing is stored, synced or exported for it.

### The lessons in Traditional Chinese (G3, [docs/LEARN.md](docs/LEARN.md))

- **The lessons are in Traditional Chinese** for readers in 繁體中文: the fifteen lessons and
  Inside the piano, written from the Simplified Chinese ones in Taiwan's terms and usage (小節,
  升記號 and 降記號, 連結線, 漣音, 斷奏 and 持音, 平台鋼琴 and 直立式鋼琴, 古典樂派, 二段式), with
  the same figures and exercises and the words inside the figures in Chinese. They await review
  by a native speaker, like the rest of the Traditional Chinese
  ([docs/TRANSLATING.md](docs/TRANSLATING.md)).
- A lesson's title is in Traditional Chinese wherever it is shown: the Learn page, a lesson's
  page, today's plan, Where you are, the line on a practice's page, an assignment's checklist
  and the week's recap.
- Japanese and Korean go on reading the lessons in English; the line that says so names the
  three languages they are written in.
- 繁體中文: the home page's contents call a tie 連結線, as Read's rhythm levels do.

### Note names: do re mi for those who ask (G6e, [docs/PERSONAL.md](docs/PERSONAL.md))

- **Settings → Note names**: C D E, as before, or **Do Re Mi**. With fixed do, C is Do whatever
  the key: Do4, Fa♯3, Si♭, written ド レ ミ ファ ソ ラ シ in Japanese and 도 레 미 파 솔 라 시
  in Korean. It takes effect at once, is kept on the device, and goes into the export file with
  the other preferences (`preferences.noteNames`). A file without it means letters, and it
  takes no new export version: an older build reads the language and the theme from a newer
  file and leaves the rest.
- It names **the notes and the keys of the keyboard** wherever the app names one: the keyboard's
  labels, Play's readout, Read's names on a card, in its answers, its summaries and its level
  names ("Treble: Do4 to Do5", "middle Do position"), the heatmap with its tables and weakest
  notes, the notes in Ear's, theory's and Harmony's answers, the keys a Scales verdict points at
  ("You hesitated before Fa4"), a piece's Show keys, and what a screen reader hears for the same.
  Read's "Show letter names" reads "Show note names".
- **What is a name of its own keeps its letters**: keys and scales (C major), chords and their
  symbols (Am, G7, F/A), roman numerals, a piece's title and description, the computer keys, and
  the lessons with their figures, which teach the letters.
- For translators: a note in a dictionary's string is now a placeholder (`{C4}`, `middle {C}`),
  see [docs/TRANSLATING.md](docs/TRANSLATING.md). Korean writes "(이)에요" after a chord's
  notes, which may now end in 솔.

### Lessons and practice, joined (G3, [docs/LEARN.md](docs/LEARN.md))

- **Practise it goes to the thing itself.** A lesson ends with one or two buttons that open
  what it prepares, set as it should be: the level Read, Ear or Harmony suggests for you now
  (or the first level with what the lesson is about: sharps and flats, dotted notes and ties,
  minor keys), the next scale you have not played, the piece whose dynamics or pedal marks are
  judged, the piece you have in hand. The button says what it opens.
- **A practice names its lesson.** On Read, Ear, Harmony's Chords, Scales and the library, one
  quiet line names the lesson that explains it (“New to this? Lesson 4, Rhythm and the beat”),
  until you have read it or shown that you know the practice.
- **The next lesson** is marked on the Learn page, which opens with a way to it.
- **The level you chose is kept.** Read, Ear and Harmony open each family on the level you
  picked last, until you have mastered it; then on the suggested one again. A task, a lesson's
  button or today's plan still opens the level it names.
- **A finished lesson is a record now**, kept with your practice: it is in the export file, and
  with an account it syncs, so a lesson finished on one device is ticked on the others (on the
  Learn page, in today's plan, in an assignment's checklist and under Where you are). A tick is
  never taken back: two devices' ticks are added together, and of two times the earlier is
  kept.
- The ticks this browser already had are moved over the first time this version opens, as
  lessons finished before ticks had a time. Nothing else in your data changes.
- **Your week names the lessons you finished in it** (Progress → Last week and This week so
  far, and Home's line): a tick has its time from this version on, on whichever device the
  lesson was finished. The ticks moved over have none, and are no week's lesson.
- A page of an older version of dacapo that meets data stored by a newer one (a tab left open
  over an update) now says so and offers **Reload**, instead of guessing at a private window.
  Until it is reloaded it keeps nothing and changes nothing that is stored.

### Your week (G6f, [docs/PERSONAL.md](docs/PERSONAL.md))

- **Progress → Last week**, above "How you are doing", with **This week so far** beside it:
  the days practised and the time (last week's against the week before), then up to six lines of
  what happened, the most telling first — lessons finished, levels mastered and tunes learnt
  (named), pieces that came into review, moved up or fell back, a piece brought to a higher
  tempo, scales played for the first time, the practice that had most of the time and one that
  is open and had none. Facts from your records, not trends.
- On the **first two days of a week**, Home has a line under Today's figures ("Last week: 5
  days, 1 h 40 min, 2 levels mastered") that opens Progress on the week.
- Worked out from the records by their times, as the state at the week's end against the state
  at its start (`core/recap.ts`); nothing is stored, synced or exported for it. A lesson counts
  for the week it was finished in once its tick has a time (G3).

### The daily goal (G6d, [docs/PERSONAL.md](docs/PERSONAL.md))

- **Settings → Your data → Daily goal**: 5, 10, 15, 20, 30 or 45 minutes a day; 5 as before.
  The streak, the line towards today's goal on Home and Progress, the goal line of the 30-day
  chart and the shades of the year grid (1×, 3× and 6× the goal) follow it.
- **A change never rewrites the past.** Each change is kept with its day and a day is judged by
  the goal it had: a streak earned at five minutes stays when the goal becomes twenty, the
  chart's goal line steps on the day of the change, and the grid's earlier days keep their
  shades.
- Kept on the device (`dacapo.goal`) and not synced. The export file's preferences gain `goal`,
  applied with the other preferences on import; the file's version stays, and an older build
  imports such a file and leaves the goal. The public profile is as it was: its streak counts
  five minutes a day.

### What to work on next: scales (G2b, [docs/ADVICE.md](docs/ADVICE.md))

- After a scale or technique run, **one sentence under the verdict says what to work on
  next**, for the first thing the verdict names: a crossing, a note of each group or a
  hesitation, a loop around it; a tempo that moved, the click at the tempo you started at; the
  hands apart, each hand alone; after the click throughout and never calibrated, the
  calibration; too many mistakes, slower with the click. A run with nothing to name is told the
  next step: with the click, or the click 8 beats a minute faster.
- Its button sets the page up, and with the click the run starts. A trill, repeated notes and
  chords get no advice yet.

### What to work on next: pieces (G2a, [docs/ADVICE.md](docs/ADVICE.md))

- After a run of a piece its summary says **in one sentence what to work on next**, with the
  figure it rests on, and a button sets it up. After a wait or memory run: many wrong notes
  with both hands, one hand at a time; with one hand, the bar with most of them and the bar
  either side in a loop; a bar that took twice as long as the rest (by heart, the bar that
  needed most prompts), that bar in a loop; clean and even, rhythm mode (by heart, more of the
  score hidden). After a rhythm run: notes missing or not in time, a slower tempo; a stretch
  where the tempo moved, that stretch in a loop; always late and never calibrated, the
  calibration; clean and in time, the next tempo. When no rule applies nothing is said.
- **A tempo ladder** for each piece and hands: the highest tempo at which a rhythm run to the
  end was clean and in time, and ten per cent more as the next rung, up to the score's tempo.
  It starts at 60%. The piece's card says how far it has got ("clean at 70%") and the tempo
  control marks the rung reached.
- After a run to the end, a line says **what it did to the piece's review**: that it is in
  review now, or when it comes back and why.
- The rules use the lines the review schedule and rhythm mode already draw; nothing new is
  stored, synced or exported.

### Offline (G6a, [docs/OFFLINE.md](docs/OFFLINE.md))

- The web app **opens and works without a network** once it has been opened with one. A service
  worker stores the app (about 4 MB) in the background after the first load; with a network, a
  new release is still what the next load shows.
- The notation engine of Pieces and Scales, the built-in piano's samples, the lessons' pictures,
  the other languages and the licence texts are stored when they are first used. **Settings →
  Your data → Offline** says what is stored, and **Store everything** stores the rest at once
  (about 12 MB), with a count as it goes, and again after each release.
- Your practice data is where it was (IndexedDB) and is not touched. The Apple app carries the
  app inside it and has no worker; nor does `pnpm dev`.
- For a build or a host of your own: the build writes `sw.js` at its root, to be served without
  caching (`public/_headers`); `scripts/offline/sw-remove.js` is the worker that withdraws it.

### The first visit (G4, [docs/START.md](docs/START.md))

- **Start**: the first page's button opens a short page before the first practice. **Where are
  you starting from?** New to the piano: the lessons begin with the keyboard itself, and Today
  proposes them. Playing already: every practice is open at once, the lessons are left out of
  Today (Learn stays where it is), and you say what you read without counting lines, which sets
  where Read's notes begin (L3, L5 or L7). The levels before it are not marked as mastered.
- **What will you play on?** The page listens and says what it finds: your MIDI keyboard by name,
  or that none is connected, that this browser has no MIDI, or that MIDI is blocked, with what to
  do. Press a key, on the instrument, the computer keyboard or the screen, and a small keyboard
  lights it: “It is heard.” One button plays a note through the output in effect.
- Neither question has to be answered, and nothing is locked: the page is reached from the first
  visit's button alone, and **Your starting point** in Settings changes the answer. It is kept in
  this browser, not synced and not exported.
- **Every practice page says what is playing** when no MIDI keyboard is connected: “No MIDI
  keyboard connected: the computer keys play, A to K.” on Read, Ear, Harmony, Scales and a
  piece's page. The line can be dismissed, and comes back if the reason changes. On a phone or a
  tablet, which has no computer keys, it names the keys on the screen, and the start page draws
  a keyboard to play by touch instead of the computer keys' letters.

### First pieces, with fingering (G5a, [docs/PIECES.md](docs/PIECES.md))

- **Ten first pieces** in the library, so that the way from the lessons to the Minuet in G has
  steps. At Initial: Türk's _Aller Anfang ist schwer_, _Der muntere Knabe_, _Hans ohne Sorgen_
  and _Ich bin so matt und krank_ (from his sixty Handstücke for beginners), Czerny's Op. 599
  No. 11 and Beyer's _Kinderlied_, Op. 101 No. 24. At grade 1: Türk's _Bey der Wiege zu singen_,
  Beyer's _Abendlied_ (No. 58) and Allegretto in 6/8 (No. 66), and Schumann's _Melodie_,
  Op. 68 No. 1.
- They carry **their editions' fingering**, on the notes where the edition prints it: Türk's
  own (the edition of 1797), Ruthardt's Edition Peters print of Beyer, Buonamici's Schirmer
  edition of Czerny, and Klauser's fingering of Schumann (Schuberth, 1867). The figures are
  drawn in the score, and with Show keys a marked key carries its finger. The older built-in
  pieces still have none.
- Each was read from a scan of its public-domain edition and proofread blind by a second
  reader, fingering included; the _Melodie_ also matches an independent MIDI file note for note.

### Today, and where you are (G1, [docs/TODAY.md](docs/TODAY.md))

- **Today**: once you have practised here, the home page opens on a plan for the day, made from
  your own records: a warm-up (the scale to play next, or the next new one), the piece in hand
  (or the next piece to begin), something new (the next lesson, and the suggested level of the
  practices you have left alone longest) and the pieces due for review, to play through. Each
  step is a link that starts it, with a line saying why it is there, and it ticks itself once it
  is played.
- The plan is for **10, 20, 30 or 45 minutes** (20 unless you choose). It is made once a day
  from what you had played before today, so it stays as it is while you play it.
- A lesson of Learn **opens** the practices it prepares (lesson 3 the intervals and the pieces,
  lesson 4 rhythm and sight-reading, lesson 6 the scales, key signatures and tunes, lesson 13 the
  chords), and a practice you went to on your own is open too: only what is open is proposed.
  Nothing is locked: every page is one click away as before.
- While an **assignment** has open tasks, the home page shows it in the plan's place.
- “Your practice” and “Due for review” on the home page are part of Today now. A first visit
  sees the title page as before.
- **Where you are**, on Progress: each practice on a line, how far it has got (lessons read,
  levels mastered, scales played, pieces in review and played to the end per grade) and its next
  step as a link.
- Both are worked out on the device from what is stored. Nothing new is recorded, synced or
  exported.

### Assignments on paper (G6b, [docs/ASSIGNMENTS.md](docs/ASSIGNMENTS.md))

- **Print** on an assignment's page and on a report: the browser's own print dialog, and a page
  laid out for paper, in black on white whatever the theme, without the header, the buttons and
  the ways to share it. The checklist prints with its ticks and figures as they stand, a report
  with each task's figures and the minutes of each day. A task is never split across two pages,
  and the pages are numbered where the browser can.
- A report kept under an assignment is printed alone.
- Not in the Apple apps, whose web view does not print.

### A run as a MIDI file (G6b, [docs/PIECES.md](docs/PIECES.md))

- **Save as MIDI**, beside Play back on both summaries and on each of Your runs, and on
  Improvise's feedback and Your improvisations: the run as a Standard MIDI File, every key with
  its velocity and its release and the three pedals, to hear in another program, open in a
  notation program or send to a teacher.
- A rhythm-mode run carries the score's tempo at the run's percent and its time signatures, a
  pickup as a bar of its own length, so its bars line up in a notation program; the count-in is
  left out. A wait or memory run has no beat: it is at ♩ = 120 with every key at its own time.
- An improvisation is in 4/4 at its backing's tempo. The backing is not in the file.
- The file is made on the device and named after the piece and the time of the run. Nothing
  stored, synced or exported changes.

### Tunes by ear (H5, [docs/HARMONY.md](docs/HARMONY.md))

- **Tunes**, a sixth practice on the Ear page: the melodies of the library's eight lead sheets,
  played back by ear. The chord of the key sounds, then a phrase of the tune in its own rhythm,
  its first note marked on the keyboard; play it back note by note. The phrases come in order,
  as the song is sung, then the whole tune. Timing is not judged.
- **In another key**: the same tune starting on another note, in a key drawn anew for each
  session, up to six semitones up or down. That is transposing by ear; the summary offers it for
  the tune just played.
- After a wrong note the phrase is drawn on the staff in its rhythm and its key, the notes
  played right in green and the wrong key in red beside the note it should have been, and the
  phrase is played again; of the whole tune, the phrase it went wrong in.
- A tune is **learnt** once every phrase of it and the whole tune were last played right without
  “Hear again”, in any key. Progress has a section for the tunes, with each phrase's figures and
  the steps played for the steps asked, and the Ear chart of “How you are doing” counts them,
  each tune compared with itself.
- An assignment's level task can name a tune: a number of sessions, or **Learn the tune**.
- Tune answers sync and are exported with the other ear answers (older builds skip them); the
  export format is unchanged.

### Reports (T2, [docs/ASSIGNMENTS.md](docs/ASSIGNMENTS.md))

- **Send a report**, under an assignment's checklist, turns it into a report for whoever set it:
  each task with its figure, whether it is done, the best and the last run, and the minutes of
  each day, with your name and a note if you like. Figures only: no recordings, and nothing
  outside the assignment.
- It is shared the same way, as a link to copy or a file, and dacapo sends it nowhere.
- The teacher opens it and reads it task by task, next to the assignment it answers, and can
  **keep** it: kept reports are listed under their assignment, the latest first. A report whose
  assignment is not on the device can still be read.

### Assignments (T1, [docs/ASSIGNMENTS.md](docs/ASSIGNMENTS.md))

- A new page, **Assignments** (from Progress and the More menu): set a week's practice as tasks,
  with a title, a note, your name, a start and a due date. A task is a **piece** with its bars,
  hands, mode and tempo, and a number of runs (or runs with at least so many of the notes right,
  or in time); a **scale** or technique exercise, free or with the click at a tempo; a **level**
  of Read, Ear or Harmony, for a number of sessions or until it is mastered; a **lesson** to
  read; or **minutes** a day on so many days.
- **Shared without a server**: as a link to copy (the assignment is packed into the link itself,
  after the `#`, which no server sees) or as a file. An assignment that names a piece you
  imported goes as a file, which carries the score; a piece that is already there is not added
  twice.
- Whoever opens the link or the file sees the assignment, with the name its teacher typed,
  before anything is stored, and adds it to theirs. It is then a **checklist** worked out from
  what they practise between its dates: each task with its figure ("2 of 3 runs", "Best 94% in
  time"), a tick when it is met, and a button that starts it with its settings: the piece with
  its bars looped and its hand, mode and tempo set, the scale with its click, the level chosen.
  Three times round a loop are three runs. A piece may be a lead sheet, with whatever left hand
  each player has made from its chord symbols; a run counts in the piece's written key.
- The **home page** shows the current assignment's open tasks.
- Assignments are stored on the device, exported and imported with everything else, and synced
  between your own devices when you are signed in. dacapo sends an assignment to no one: you do.
- A damaged or foreign link or file is refused in a sentence. A task set with a later version
  than yours is shown as such, and the rest of the assignment still works.

### Transposing (H4, [docs/HARMONY.md](docs/HARMONY.md))

- Every piece has a **Key** under Options: move it up to six semitones up or down, each key by
  its name (`B minor (+2)`). The score is redrawn in the new key, in the simpler of its two
  signatures (D♭, not C♯), every note spelled as that key spells it (Für Elise's D♯ is E♯ in B
  minor), chord symbols and a left hand made from them included. Listen, the other hand, wait,
  rhythm and memory mode, play back and the on-screen keyboard all follow.
- Runs in another key are kept apart: **Weak bars** and the library's steady bars count the runs
  in the written key, and **All keys** counts them all; Your runs names each run's transposition
  and plays any of them back. The review schedule counts runs in the written key only.
- A transposed run's steps, session and take say how far it was moved (`transpose`); it rides on
  `SYNC_SCHEMA` 18.

### Lead sheets (H3, [docs/HARMONY.md](docs/HARMONY.md))

- **The left hand from the chord symbols.** A piece with chord symbols has a **Left hand** option:
  as written, or a pattern made from the symbols — block chords, root and fifth, a waltz, Alberti
  bass, an arpeggio or stride, whichever fit its meter (2/4, 3/4, 4/4, 6/8 …). The pattern is
  written on the bass staff under the melody, always below it, so you practise it, hear it (Listen,
  or as the other hand), and have it judged and recorded like a written left hand. A lead sheet
  starts with block chords. Each pattern keeps its own records, weak bars and runs.
- **Lead sheets have their own heading** on the Pieces page, after the graded pieces, each with
  its level. Imported MusicXML with chord symbols gets the same Left hand option.
- A hand a piece has no notes for can no longer be chosen.
- A run's session carries its left hand (`leftHand`); `SYNC_SCHEMA` 18.
- **Eight lead sheets** join the built-in pieces: a public-domain tune on the treble staff with
  chord symbols of our own (MIT) above it, the bass staff left for a left hand made from the
  symbols. Twinkle, Twinkle, Little Star, Row Your Boat and Auld Lang Syne from the Franklin Square
  Song Collection (1881); Frère Jacques from Weckerlin's Chansons et rondes enfantines (1885);
  Amazing Grace from Excell's Coronation Hymns (1910); Jingle Bells (moved from A♭ to G),
  Oh! Susanna and Swing Low, Sweet Chariot from Heart Songs (1909). Each melody is the print's,
  note for note, read from a scan and proofread blind; keys of at most two sharps or flats,
  Initial to grade 2. Titles, composers, notes and forms in all five languages.
- **Chord symbols in the parser.** A score's `<harmony>` elements are kept as its symbols: root,
  kind, bass and degrees at their bar and tick, the text printed, and the app's symbol where it has
  one (H1's qualities, `add9` from an added 9th). They are laid out through the repeats like the
  markings and leave the notes, the steps and the checksum alone, so every record stays valid.
  Imported MusicXML with symbols has them too. H2's progressions read back with theirs.
- **Pieces tools.** `scripts/pieces/` writes a symbol from an `@h:` token (`@h:G7`, `@h:D/F#`),
  its kind's text in the app's style.

### Memorising (P7, [docs/PIECES.md](docs/PIECES.md))

- **Memory** is a third practice mode beside Wait and Rhythm: the score fades while you play from
  memory, in stages you choose: all shown, every other bar hidden, only the first bar of each
  phrase, or nothing but the first bar. A phrase is four bars, or less where the score marks a
  section with a double bar, a repeat sign or a rehearsal mark. A hidden bar keeps its barline and
  shows its number.
- A wrong key in a hidden bar shows the notes for a moment; **Peek** (hold P, or the button) shows
  the bar. Each is a **prompt**. **Start anywhere** starts from a random phrase, its first bar
  shown for two seconds.
- The summary lists the prompts and the bars that needed them; Weak bars gains **Memory**, the
  prompts per run in each bar.

### Review schedule (P6, [docs/PIECES.md](docs/PIECES.md))

- A piece you have played to the end comes back for **review** after 1, 2, 4, 7, 14, 30 and 60
  days. A run to the end with at most one wrong or missed note in 50 (and in rhythm mode at least
  80 % in time, in wait mode no bar much slower than the rest) moves it to the next interval; one
  with more than one wrong note in 10 moves it back; other runs keep it.
- **Due for review** comes first on the Pieces page, each piece with how long since you last
  played it through, and on the home page ("Due for review: 3 pieces"). The library says when
  each piece is due.
- A piece can be **taken out of review** and put back (the Pieces page and the piece's Options).
  For an imported piece this syncs between your devices; for a built-in piece it is kept on the
  device.
- The schedule is worked out from your runs, so it follows them through sync and import.

### Play back your run (P5, [docs/PIECES.md](docs/PIECES.md))

- **Play back** a run on your instrument (or the built-in piano) as you played it: each key as
  hard and as long as you held it, and the sustain, sostenuto and una corda pedals as you moved
  them. The cursor follows the notes on the score, the keys light up on the keyboard, and a wrong
  note shows in red where it fell, with its name under the score.
- Pause and go on, start **from a bar**, and **Compare**: each bar as written (the demo at the
  run's tempo), then as you played it, bar by bar or all at once.
- It is in both summaries and on every run in **Your runs**. Listening is not practice time, and
  it stops on another page and pauses when the page is hidden, as the demo does.

### Improvise on Harmony (H6, [docs/HARMONY.md](docs/HARMONY.md))

- Harmony gains a third practice, **Improvise**: a backing plays a loop of chords on your
  instrument (or the built-in piano) — the 12-bar blues in C, G or F with its turnaround,
  `I–vi–IV–V`, `ii7–V7–Imaj7` or a two-chord Dorian vamp — its left hand a blues shuffle, stride,
  arpeggio or Alberti bass below your register, straight or swung 2:1, at 60 to 132, after a bar of
  count-in, with the click if you want it. Its level follows Settings' accompaniment level, under
  your playing; a MIDI output can take it on another channel.
- The chord now and the next are shown large over the loop's bars as a lead sheet lays them out,
  and the keyboard marks a suggested scale lightly (the major scale, its pentatonic, the blues
  scale with its ♭5, Dorian), the chord's own tones a shade darker. Each key you play is tinted
  as a chord tone, a scale tone or outside — nothing is marked wrong.
- **Call and response**: the backing plays a two-bar phrase, made up from the scale and landing
  on the chord, and you answer it in the next two.
- When you stop: feedback, not a score — the share of notes on the 1 and the 3 that were chord
  tones, how every note was heard, the range, notes a bar, how much was silence, how much repeated
  a figure played before, the calls answered, and the chord tones bar by bar. The loop's take is
  kept and **plays back with its backing**, there and from **Your improvisations**.
- Sessions of kind `improv` count for the minutes, the streak and the session list; they sync
  (`SYNC_SCHEMA` 15) and export with their takes. The public profile names them from version 2
  and counts them as free play before it. Every string in five languages (即兴, 即興, 即興演奏,
  즉흥 연주).

### How you are doing (Q1, [docs/PROGRESS.md](docs/PROGRESS.md))

- Progress gains **How you are doing**, above the sessions: a small chart for each practice with
  three weeks or more of enough practice, a figure per week over the last 26 weeks (your week, as
  the year grid has it): reading notes (median time to a right answer), sight-reading (notes right
  and in time at first sight), reading theory (share right), ear and rhythm by ear (share right
  without "Hear again"), chord symbols (share right), in time (median distance from the beat of
  pieces in rhythm mode, rhythm lines, rhythms tapped back by ear and scales with the click),
  scales (median timing spread of scale and arpeggio runs as a share of a note; technique is left
  out) and pieces (steps right the first time in wait mode).
- Under each, a sentence compares the last four weeks with the four before, in words and with
  both figures ("Faster than a month ago: 1.5 s against 1.7 s"; "About the same" within 5 % for
  a time or a spread, within 2 percentage points for a share). Where
  levels differ, the comparison is made level by level within the levels both periods have, and
  the share of each level is shown under the chart.
- A practice with too few weeks gets a line saying what a week needs and how far this week is.
  Each chart has a table of every week. Nothing new is stored: piece steps and clicked scale runs
  of those weeks are read when the page opens.

### Rhythm dictation on Ear (R2, [docs/READING.md](docs/READING.md))

- **Ear** gains a fifth family, **Rhythm**: a bar of count-in, then one bar played on one key at
  the level's tempo (the same tempo as Rhythm on Read, kept per level), in Rhythm's levels R1–R8.
- **Tap it back**: after the bar, a second bar of count-in, then tap it with the click on any key,
  the pad or any letter, timed and judged as a line on Read (the latency calibration taken off);
  the bar is then drawn with its counts, every note inked in time, early or late (with the arrow
  and the ms) or missed, and taps too many marked.
- **Choose it**: three or four bars written out, big buttons with keys 1–4, the right one among
  bars that differ from it in one cell, the cells you confuse it with first (a triplet with two
  eighths before you have any); never two that sound alike.
- **Hear again** (Space) is counted before the answer and starts a bar to tap over; a wrong answer
  plays the bar again and waits for Next (Enter). Mastery at 90% of the level's last 40 answers
  without a replay; sessions of 5, 10 or 20 bars with a summary of the cells to work on.
- On **Progress**, "Rhythm by ear (dictation)" shows its levels, weakest cells and what each cell
  is chosen or tapped as, the cells drawn small as the table's headings.
- Answers of the family `rhythmEar` (one per cell tapped back, one per bar chosen), sessions of
  kind `ear`; imports and sync check and judge every answer again. `SYNC_SCHEMA` 14; the export file
  needs no new version.

### Sight-reading on Read (R3, [docs/READING.md](docs/READING.md))

- **Read**'s row of what is read in time gains **Sight-reading**: short music never seen before,
  generated on the grand staff and drawn by Verovio, four bars (eight from F5, in two phrases).
  Look at it for 10 to 30 seconds with a countdown, as in an exam (Start skips it), then play it
  through once **in time** (a bar of count-in, and nothing waits) or note by note in **Wait** for a
  first look. **Read ahead** covers each bar as its first beat arrives (Hard: half a bar sooner).
- Eight levels: the right hand in C position by step; the left hand; the hands in turn; a melody
  over held bass notes; skips and a bass note each half bar (eight bars, D and B♭ major, A minor);
  two moving hands with fifths and sixths in the bass (E and D minor); position shifts,
  accidentals and ties (up to three sharps or flats); chords, broken chords and Alberti basses in
  the left hand with sixteenths in the right (up to four). Each fragment is made by rules from a
  seed: a harmony of I, IV and V (ii and vi from F6) ending on a cadence, chord tones on the strong
  beats, steps mostly and leaps limited by level, hand positions, never parallel fifths or
  octaves; only each hand's first note is fingered.
- After a run every note is inked in time, early, late or missed, each bar shows its notes right
  and in time (a table gives wrong, missed and extra notes), and the run its share right and in
  time, the distance from the beat and whether you rush or drag; **Listen** plays it as written,
  **Again** plays it again, **Next** brings a new one. Sessions are 4 or 8 fragments; the tempo is
  kept for each level.
- A session is stored as one record of kind `sight` with each fragment's level, seed and generator
  version and each run's figures (not the notes), again after every run, so a closed tab loses
  nothing; the minutes, the streak and the session list count it (the public profile as reading).
  A level is mastered when the last five fragments played in time each had 90% of their notes
  right and in time at first sight. `SYNC_SCHEMA` 13; the export file needs no new version.

### Harmony: progressions (H2)

- Harmony gains a second practice, **Progressions**: choose a progression (`I–IV–V–I`,
  `I–vi–IV–V`, `ii7–V7–Imaj7`, `vi–ii–V–I`, `i–iv–V–i` in minor, the 12-bar blues), a key round the
  circle of fifths, the left hand's pattern (block chords, root and fifth, waltz, Alberti bass,
  arpeggio up, stride) and a tempo, and it is written out as a score: the chord symbols above,
  the roman numerals below, the right hand in close-position chords that move as little as they
  can (common tones kept, no parallel fifths or octaves against the bass), each hand on its staff
  ([docs/HARMONY.md](docs/HARMONY.md)).
- It is practised as a piece: wait and rhythm mode, a hand at a time, loops, Listen, weak bars and
  Your runs, with its runs and steps recorded, exported and synced as a piece's are. **Your
  progressions** lists the ones practised lately with how far you got, and the session list names
  them in your language.
- **Cadences by ear** join the Ear page as a fourth family: four chords, the first setting the
  key, and you name the cadence the last two make (authentic, plagal, half or deceptive) by the
  buttons. Four levels, from half and authentic to all four in minor keys too; after each answer
  the progression is written out in its key. Answers and sessions are kept, exported and synced
  like the other ear answers, and Progress has a section for them with what you hear instead.

### Ornaments (X4, [docs/EXPRESSION.md](docs/EXPRESSION.md))

- **Wait mode** waits for an ornament's note: the ornament's other notes (a mordent's lower note,
  a trill's upper one, a grace note), in any order, are neither right nor wrong, before the note
  and after it until you play on.
- **Rhythm mode** times the note where the ornament strikes it (after an appoggiatura, half its
  length later; after a turn or a trill from above, a thirty-second later), and the ornament's
  notes within its span are no extra notes.
- The Expression panel gains an **Ornaments** tab: each ornament and grace note on the notes you
  played, played, played in part or left out, the bars to look at and a table. Options can turn it
  off. A note with an ornament is no longer judged for how long it was held. As in the Pedal
  tab, those left out or played in part come first, and the ones played fold into one line when
  there are more than three.
- With **Show keys**, the keyboard marks an ornament's notes with a lighter, dashed outline.
- On a phone the Expression panel's tabs stay in one row that scrolls sideways.
- A piece with a trill has **Trills start on** in Options: on the note, or on the note above as in
  Baroque music, for the demo, the other hand and rhythm mode.
- Records made before stay as they are: there, an ornament's notes counted as wrong or extra.

### The pedal (X3, [docs/EXPRESSION.md](docs/EXPRESSION.md))

- The Expression panel gains a **Pedal** tab: the sustain pedal as you played it, drawn under the
  bar numbers from how far it was down (a half pedal shows, and counts as up), with the score's
  pedal marks above as the edition draws them.
- Each mark is judged in words. At a change the pedal should come up after the new note, within
  250 ms, and go down again within 400 ms: coming up before the note leaves a **gap** in the sound
  (unless your hand holds the notes over), coming up too late or not at all **blurs** the old
  harmony into the new, both measured in ms; a pedal never put down is **missed**. A lift inside
  a marked span that breaks the sound is a gap there. Una corda and the sostenuto pedal are drawn
  when you use them and checked against their words.
- The figures (marks clean, gaps, blurs, the share of the run with the pedal down), the three bars
  to look at, each loopable, and a table; also for a past run in Your runs. Without marks the line
  is drawn and nothing is judged; a run without the pedal says so.
- Options can turn the judging of the pedal off, in this browser.
- In the Pedal tab, and among the Dynamics tab's markings, the marks to look at come first; when
  more than three were played right, they fold into one line that opens to list them.
- The lesson on the pedals takes its change window from the Pieces.

### Technique II (S7)

- The rest of the **Technique** group, from Hanon's The Virtuoso Pianist as printed: the
  **diminished and dominant sevenths** in arpeggios (Nos. 42 and 43, a section on each of seven
  roots), **repeated notes** (Nos. 44 and 47, and No. 45 in each of its six fingerings), the
  **trill** (No. 46's first six bars), **thirds** (No. 50's scale in legato thirds and its
  chromatic scale in minor thirds) and **octaves** (No. 51's preparatory lines, and No. 53's scales
  in octaves in the 24 keys, with his footnote's fourth finger on the black keys). Each was
  transcribed twice independently from the scan and diffed, and the drawn scores compared with the
  plates; one digit both readings took for a 4 is a 1 on a staff line, and No. 50's chromatic scale
  takes the three naturals its plate leaves out and ends on its printed rest.
- A **trill on any pair of fingers** (1–2 to 4–5, and 1–3, 2–4, 3–5) in any major key, for 4, 8 or
  16 bars, either hand or both with the mirror fingers. After a trill: its rate in notes a second,
  and over time on a small chart; whether it slowed or hurried; and whether the two fingers were
  even, or which key the next note comes late after.
- After repeated notes: how long each key was up before it was struck again, typically and at the
  shortest, and before which note.
- Thirds and octaves are measured as chords: how far apart each one's keys came, the top key's
  balance, and the legato of each voice.

### Technique I (S6)

- **Technique** on the Scales page, a second group in the list of exercises: the **five-finger
  pattern** in every major and minor key (1 2 3 4 5 4 3 2 four times over, then the tonic, the
  finger the degree); **Hanon's first twenty exercises** exactly as printed in The Virtuoso Pianist
  (G. Schirmer 1900), notes, bars and fingering, chosen by number; and the key's triad in **block
  chords** and **broken chords**, root position and both inversions, up two or three octaves and back
  (broken, one or two).
  Each keeps its own records and progress, plays with the click and loops like the scales.
- Hanon Nos. 1–20 were transcribed twice independently from the scan and diffed; the drawn scores
  were compared with the plates bar by bar. His fingering is shown as he prints it: in full in the
  first bars, then only the fingers each exercise trains, and no digit elsewhere.
- **Chords, measured**: each chord's **spread** (how far apart its keys came; beyond 30 ms it is
  heard as broken) and the **balance** of its top key against the others, relative to the run's
  own range of loudness; the chords' timing as the scales' notes are, their connection voice by
  voice, the hands against each other. A chord with a wrong key is one mistake. The chart gains a
  row for each, and scrolls sideways for long runs.
- In a pattern (Hanon, broken chords, the five-finger group) the place named after a run is the
  same note of every group ("note 4 of each group comes 25 ms late"), found by the same rules as
  the scales' crossings with a stricter threshold, simulated.
- The public profile counts the technique exercises instead of naming them, as it does the
  arpeggios: the service names only the scales. Sync schema 9: a build that learns these exercises
  pulls everything again.

### Harmony: chords from their symbols (H1)

- A new **Harmony** page. Its first practice, **Chords**, shows a chord symbol as a lead sheet
  prints it (`Am`, `G7`, `F/A`, `B°`, `Csus4`, `Cmaj7`, `Dm7♭5`), set large with its extension
  raised; play its notes on your keyboard, in any octave, voicing or inversion, a slash chord's bass
  lowest ([docs/HARMONY.md](docs/HARMONY.md)).
- Five levels: the triads of C, G and F major; major and minor triads on all twelve roots; `7`,
  `maj7` and `m7`; slash chords (inversions such as `C/E` and bass notes such as `Am/G`); and `°`,
  `+`, `sus2`, `sus4`, `m7♭5`, `°7`, `6`, `m6` and `add9`. Symbols are spelled as lead sheets spell
  them (`B♭`, not `A♯`; `F♯m`, not `G♭m`) and written one way everywhere (`maj7`, `°`, `m7♭5`).
- Read's rules: the clock starts when the symbol is on screen, the first answer counts, and the
  card stays until you play it right; a wrong answer names what you played and the chord note by
  note, and marks it on the keyboard. **Show the notes** names the chord's notes and marks them
  lightly. Sessions of 10, 20 or 50 cards, a suggested level and mastery (90 % over 40 cards, a
  median under 3 s), and a summary with the slowest and missed cards.
- The answers and sessions are kept, exported and synced like the other cards, count as reading
  on a public profile, and Progress has a section for **Chord symbols** with its weakest symbols
  and what you play instead ("Dm7 played as D7"). The lesson on chords now practises here.
- With a mouse or a finger, a click or a tap on the screen's keyboard holds a key down until it is
  clicked again, so a chord can be built one key at a time.
- Progress heads the chords of Ear and of Read's cards in the same style, without their root:
  maj, m, °, +, 7, maj7, m7, m7♭5 (before: M, M7, ø7).

### Rhythm on Read (R1, [docs/READING.md](docs/READING.md))

- **Read** gains a second row of what to read, what is read in time: **Rhythm**. A line of rhythm
  on a one-line staff, drawn from generated MusicXML; press Start, hear a bar of clicks, then tap
  each note on any key (a MIDI keyboard's, the pad under the line, or any letter or the space bar)
  while the click goes on, or with **Count-in only** keeping the beat yourself.
- Ten levels: quarters, halves and wholes; eighths; dotted notes; ties within the bar and over the
  barline; sixteenths and the dotted eighth; triplets; syncopation, some lines starting off the
  beat; 6/8; then two hands, one line each (the right hand from middle C up, the left below it):
  the left keeping the beat, then two rhythms at once and two against three. Each exercise is four
  bars (two at first with two hands) and a final note on the next downbeat; the next cells favour
  the ones you miss or play unevenly, never the same one three times in a row.
- Timing is rhythm mode's: the same count-in, click, matching windows and latency calibration
  (Calibrate is on the setup and the session). After a run every note is inked in time, early or
  late (with the arrow and the ms) or missed, extra taps are marked, and you see the cells right,
  the median distance from the beat and whether you rush or drag; **Again** or **Next**. The counts
  can be shown under the line, as the lessons write them ("1 (2) & 3", "1 e & a", "1 trip let"),
  the count heard lit as it goes.
- The tempo (40–160, 72 to start, 60 with sixteenths) is kept for each level, sessions are 4, 8
  or 16 exercises, and a level is mastered at 90% of its last 40 cells right.
- Every cell of every run played to its end is an answer in the answers store; sessions of kind
  `rhythm` join the log, the minutes and the streak (the public profile counts them as reading)
  and are rebuilt from their answers after a closed tab. Imports and sync check and judge every
  answer again. `SYNC_SCHEMA` 7; the export file needs no new version. The header's metronome
  pauses while a run is timed.

### Progress by family: what you answer instead (E4)

- **Progress** gains a part for ear training and the theory cards: a section for each kind of
  question you have answered (intervals, chords and melodies by ear; intervals, key signatures and
  chords on the staff), each folding under its heading: the one you practised last opens, and a
  section you open or fold stays so in this browser ([docs/EAR.md](docs/EAR.md)).
- Each shows its levels in one row (mastered, or the accuracy and how full the window is), the
  three weakest items with their figures over the last 10 answers (correct, median time, replays
  or hints), and every item in a table.
- **What you answer instead**: a grid of what was asked against what was answered, the count in
  each cell, the right answers on the diagonal in green and every wrong one coloured by its share
  of the row on the note heatmap's scale; rows with fewer than 5 answers are marked as not enough
  data yet. A key played is read as the interval or chord it makes, a melody by the interval into
  its first wrong note, a key signature by the key whose tonic you played. "Show as a table" lists
  the most frequent confusions in words ("minor 6th · perfect 5th · 4 of 12").
- A level and, where you answered both ways, played or named can be chosen. On a phone the grid
  scrolls within its box. Nothing new is stored: it is all worked out from the answers you have.

### Theory on Read: intervals, key signatures and chords on the staff (E3)

- **Read** asks what to read: **Notes** as before, or three new kinds of card, each with its own
  levels, suggested level and mastery ([docs/EAR.md](docs/EAR.md)).
- **Intervals**: two notes on one staff, one after the other or stacked, up or down; name the
  interval with two rows of buttons, its quality and its number, or with the keys (d m P M A and
  2–8). Four levels, from the number alone on natural notes to every quality with double sharps,
  double flats and two ledger lines. Spelling counts: C–D♯ is an augmented 2nd, C–E♭ a minor 3rd.
- **Key signatures**: a key signature alone on the grand staff; play the tonic, in any octave.
  Five levels, from majors with two sharps or flats to all fifteen minor keys (C♯ and C♭ majors
  and their relative minors included).
- **Chords**: a close-position chord on the treble or bass staff, from the triads of C major to
  inversions and the four seventh chords; **play it** exactly as written, octave included, or
  **name it** by its root as written, its sign and the chord.
- As on Read: the clock starts when the card is drawn, a right answer moves on after 400 ms and a
  wrong one shows the answer (on the keyboard, the buttons and in words) until it is given; the
  next card favours what you miss or answer slowly, and a level is mastered at 90% over its last
  40 cards without the hint, with a median under 3 s (4 s for chords). "Show letter names" names
  each note under it, or a key signature's sharps or flats.
- While a card is named, the computer keyboard plays no notes, so its letters choose names.
- Every answer is kept in the answers store, with the notes as written; theory sessions join the
  log, the minutes and the streak (the public profile counts them as reading), and a session left
  open is rebuilt from its answers. Sync learns them (`SYNC_SCHEMA` 6): a device that updates
  pulls everything again once. The export file needs no new version for them.

### Articulation (X2, [docs/EXPRESSION.md](docs/EXPRESSION.md))

- The Expression panel gains an **Articulation** tab: how long you held each note against what
  the score asks. Under a slur each note should be let go as the next one begins (a gap is
  "broken", holding on too long "smudged"); a staccato note at most half its length (a
  staccatissimo a third), a tenuto at least nine tenths, and an unmarked note at least seven tenths,
  unless a rest or the end of a slur lets it breathe. Lengths are taken at the run's tempo in
  rhythm mode and as you went in wait mode. A note let go under the sustain pedal is not judged,
  since the pedal hides its release.
- Per bar, the share of notes held as written, drawn under the bar numbers with the slurs,
  staccatos and tenutos above; what went wrong, the three bars to look at (each loopable) and a
  table. It needs no velocity, so it works with the computer keyboard too.
- Options can turn the judging of dynamics or of articulation off, in this browser.
- The lesson on touch and the Pieces now share their legato thresholds.

### Dynamics and balance (X1, [docs/EXPRESSION.md](docs/EXPRESSION.md))

- **Expression** after every run of a piece, in wait and rhythm mode: the Dynamics tab draws how
  loud each hand played, beat by beat, under the bar numbers with the score's dynamics and
  hairpins above, and says of every marking in words whether it was played right, too little, too
  much, the wrong way round or missed: each change of level (p to f), each crescendo and
  diminuendo, each accent and sf. Loudness is judged against your own range in the run, never an
  absolute velocity, since keyboards differ; the computer keyboard and the on-screen keys measure
  none, and the panel says so.
- **Balance**: where both hands play together, whether the melody sounds over the accompaniment,
  per bar. The melody is the top note of the right hand, or of the left hand or of both, a choice
  kept per piece.
- **Bars to look at**: the three places where the dynamics went furthest astray, each with a
  button to loop them, and a table view of every marking and bar.
- **Your runs** (under Options on a piece): the piece's past runs, each with its Expression panel,
  computed from its take when you open it.
- The thresholds are provisional until runs recorded on real instruments set them; a development
  build can save a run's take for that.

### The score's markings, and takes (X0, [docs/EXPRESSION.md](docs/EXPRESSION.md))

- Pieces now keep what the score marks besides the notes: dynamics and hairpins (and _cresc._ or
  _dim._ written out), slurs, staccato, tenuto and accents, fermatas, the pedal marks (sustain,
  sostenuto, _una corda_ and _tre corde_), ornaments and grace notes, by staff. Nothing is judged
  on them yet; they are what the expression figures to come compare a run with. The notes, and so
  every piece's records, are unchanged.
- **Listen and the other hand play the ornaments**: an acciaccatura just before the beat, an
  appoggiatura on it, mordents, turns and trills in thirty-seconds, each with the neighbouring
  notes of the key and the bar (or the accidental printed with the ornament). In wait mode a grace
  note of the other hand sounds once you complete the step. Grace notes are still no step to play:
  accepting ornaments when you play them is X4, above.
- The import report no longer says that grace notes and ornaments are left out.
- **The library's markings**: the Musette, Für Elise, La Candeur, Old French Song, Morning Prayer,
  Chopin's Prelude in C minor and the Gymnopédie No. 1 now show the dynamics, hairpins, slurs,
  staccatos and accents, fermatas and pedal marks of the editions their notes come from, read
  from the same Mutopia files and checked against them; nothing the editions do not print. The
  notes are unchanged, so your records of them stay valid.
- **Takes**: every run of a piece, in wait and rhythm mode, now keeps what you played as you
  played it: each key with how hard it was struck and when it was let go, and the pedals as the
  keyboard reports them (sustain, sostenuto and una corda, half-pedalling included), each key
  matched to the note of the score it played or marked as a wrong or extra note. It is what the
  expression figures and "Play back your run" will be computed from. Takes are stored in chunks as
  the run goes (IndexedDB version 7, a `takes` store read only when needed), sync with an account,
  and are in the export; deleting a piece with its practice records deletes its takes too.

### Arpeggios and contrary motion (S5)

- A public profile with arpeggios among the day's scales is published again: the service names
  only the scales it knows, so arpeggios are counted with the day's other scales instead of named.
- **Arpeggios**: the major and minor triad in root position in every key, one to four octaves,
  either hand or both, drawn three notes to the beat with **Hanon's fingering** from The Virtuoso
  Pianist, No. 41 (G. Schirmer 1900), transcribed twice independently and checked digit by digit:
  no difference between the two readings. The digits he left unprinted are filled by rules his
  printed ones follow, each marked in the transcription.
- **Contrary motion** for the majors, the harmonic minors and the chromatic scales, one to three
  octaves: both hands start on one tonic near middle C, the right hand going up while the left
  goes down, each hand fingered as it plays that way in parallel motion. The shared key at the
  start and the end is struck once for both hands, and the analysis, the hands-apart figure, the
  cursor and the loops know it; the left hand's figures follow its own direction, and its chart
  marks its turn at the bottom. Contrary motion keeps its own records and progress.

### Scales with the click, and focus loops (S4)

- **With the click**: beside free tempo, a scale can be played with the click at ♩ = 40–160, two,
  three or four notes to the beat (drawn as eighths, triplets or sixteenths). Start gives one bar
  of count-in, and the click sounds with the metronome's own sound and volume while the metronome
  pauses. It is rhythm mode's plan, matcher and latency calibration, unchanged.
- After a clicked run, the evenness figures as before (the run against its own line) and, beside
  them, the run against the click: whether you came early or late on average and how many notes
  fell within ±50 ms. Both are recomputed from the run's raw keys and the grid it keeps.
- **Focus loops**: the weakest place of a run, any place named over your last runs and any note of
  the per-note table can be looped: three notes either side, drawn between repeat signs, the
  cursor waiting for each key, round and round until you go back to the scale. A drill: nothing is
  timed or recorded.

### Ear training: intervals, chords and melodies by ear ([docs/EAR.md](docs/EAR.md))

- A new **Ear** page plays two notes or a chord through your instrument or the built-in piano, and
  you answer the way a pianist does: **play it** back on the keyboard (the first note, or the
  chord's root, is marked; any voicing and octave of a chord counts, with the right bass in the
  inversion level), or **name it** with buttons and the number keys.
- Twelve levels: seven of intervals, from the octave, fifth and major third to the tritone and
  compound intervals, played up, down, together or mixed; five of chords, from major and minor
  triads to inversions and the four seventh chords, played broken then block, or block.
- Keys count from the prompt's last note-on, so the prompt is never the answer; "Hear again"
  (Space) replays it, and replays are counted but left out of the times. A wrong answer is marked
  on the keyboard, drawn on the staff and played once, until Next (Enter) or any key.
- The next question favours the items you miss or answer slowly, as the note model does on Read. A
  level is mastered at 90% over its last 40 answers without a replay; the first one not mastered
  is suggested. The summary lists what was missed and what was answered instead.
- Every answer is kept (IndexedDB version 6, an `answers` store), and ear sessions join the log,
  the minutes and the streak (the public profile counts them as reading). Answers sync with an
  account; a device whose update learns a new kind of record pulls everything again once, so
  nothing another device sent before the update is missed.
- **Echo**, a third family: the chord of a key, a quarter's rest, then a short melody at ♩ = 100,
  to play back on the keyboard note by note from its first note, which is marked. Seven levels,
  each a kind of melody drawn fresh every time: three notes by step, steps and thirds, up to the
  octave, leaps to the fifth and the octave in keys up to two sharps or flats, any leap within the
  octave, A, E and D minor (natural and harmonic), and chromatic neighbour and passing notes.
- Dots fill as the notes are played; keys played before "Hear again" stand. The first wrong key
  ends the melody: it is drawn on the staff that suits it, in its key signature, with the notes
  you played right in green and the wrong one in red at its pitch, and played once more. The
  summary names each miss by the interval into it ("Note 3: perfect 4th up (F4), played as
  perfect 5th up (G4)"). A level is mastered at 90% over its last 20 melodies without a replay;
  a session is 5, 10 or 20 melodies.
- Sync learns the new family (`SYNC_SCHEMA` 3): a device that updates pulls everything again
  once, so the melodies an older build skipped arrive.

### Seven more pieces

- The built-in library grows from six pieces to thirteen, and grade 4 is no longer empty: the
  Minuet in G minor (Petzold, grade 1), the Musette in D major (from Anna Magdalena Bach's
  notebook), Burgmüller's La Candeur and Tchaikovsky's Old French Song (grade 2), Tchaikovsky's
  Morning Prayer (grade 3), Chopin's Prelude in C minor, Op. 28 No. 20, and Satie's Gymnopédie
  No. 1 (grade 4). Each is our own encoding of a public-domain Mutopia edition, checked note for
  note against its MIDI file, with no fingering.
- Where two voices of one hand share a key at the same moment (one notehead with two stems), the
  proofreading script counts one key press, as the app always has.

### The basics: lessons for beginners ([docs/LEARN.md](docs/LEARN.md))

- **Learn** has fifteen short lessons for your first weeks at the piano, in English and
  Simplified Chinese: finding your way around the keyboard; the staff and the clefs; landmark
  notes and intervals; rhythm and the beat; sharps, flats, whole and half steps; the major scale
  and key signatures; posture, hand shape and fingering; dots, ties, triplets and syncopation;
  minor scales and minor keys; loud and soft, joined and detached; the pedals; ornaments;
  chords and harmony; practising well; and styles and forms.
- The second rhythm lesson reads the rhythms of most beginners' pieces: the dotted quarter and its
  eighth, ties over the beat and the barline, sixteenths and the dotted eighth, triplets against
  straight eighths, syncopation, and 6/8 set beside 3/4. Every rhythm is engraved with its beams,
  ties and triplet brackets, counted under the notes ("1 (2) & 3", "1 e & a", "1 trip let"), and
  played with the click; then you tap seven bars in time, 6/8 included.
- The minor keys lesson plays a tune in major and then in minor, and the major and minor third
  and chord; finds each major key's relative minor, with the same notes and key signature; builds
  the natural, harmonic and melodic minor from any key, the steps and the raised notes marked;
  lets you hear the leading note pull into the tonic; and shows how to tell a piece in A minor
  from one in C major. You then play the relative minor from its signature and A harmonic minor
  with its fingering, and tell the three minors and the keys of a few phrases apart.
- The lesson on touch reads the dynamics from pp to ff and plays one phrase at each; draws
  crescendo and diminuendo as hairpins and as words, accents and sf, all engraved; plays the Ode
  to Joy with its tune over its chords, level with them and under them; and shows legato and its
  slurs, the breath at a slur's end, non legato, staccato and tenuto. With a MIDI keyboard it
  shows how hard you struck each key, and a timeline under the line shows every note you play,
  how long you held it and whether it joined the next, left a gap or overlapped it. It ends with
  five notes to play louder and louder (skippable without a keyboard that senses touch) and nine
  questions on the marks.
- The pedals lesson explains the sustain, soft and sostenuto pedals (and an upright's), how to
  press them, and the pedal marks, Ped. and its star or a line with a notch at each change, all
  engraved; plays four chords without the pedal, with it held through and with it changed; and
  shows legato pedalling on a timeline of keys, pedal and sound, from your MIDI keyboard and its
  pedal or from a demo changed in time, too early or too late, with each gap or blur marked. It
  ends with four chords to pedal, each change timed (skippable without a pedal), and nine
  questions.
- The ornaments lesson engraves the acciaccatura and the appoggiatura, the mordent and the
  inverted mordent (bar 5 of the Minuet in G), the turn and the trill, from the note above or
  from the note itself and with its written ending, each over the notes it stands for, written
  out and beamed, and plays both slowly and at tempo; then a spread chord and a fermata, with the
  sign and without. It ends with ten ornaments to name, and a mordent and a turn to play written
  out.
- The lesson on chords builds a triad on any root, major, minor, diminished or augmented, written
  one note after another and then stacked, and heard broken and together; turns it upside down to
  its first and second inversions; engraves the seven chords of a major key under their symbols and
  over their roman numerals, the primary chords I, IV and V among them; builds the four seventh
  chords and shows why V7 pulls home, B rising to C as F falls to E; plays a phrase ending with each
  cadence, authentic, plagal, half and deceptive; reads chord symbols and their other spellings
  (Δ, –, ø, sus, a slash for the bass); and folds the first bars of Bach's Prelude in C into their
  chords. You then play triads and chord symbols on the keyboard, the notes together or one at a
  time, and name eight cadences by ear.
- The lesson on practising explains slow practice, with the Ode to Joy on a ladder of tempos up to
  the one you aim for (as the Metronome's tempo trainer climbs it); small chunks and loops, and the
  Pieces' weak bars; hands separately, then together; when to stop and fix and when to play
  through; starting with the hardest bar; short, daily practice, with a session of any length
  split into its parts; learning a piece by heart in several ways at once, with a plan; playing for
  others, recording yourself and going on after a slip; playing without strain; and what an app
  cannot hear, which a teacher can. Nine questions on its ideas finish it.
- The lesson on styles and forms sets the Baroque, Classical, Romantic, and Impressionism and after
  on a line of years with the lives of the library's composers, and says how each sounds and how
  to play it, with a passage of a library piece from each played from its own file: the Minuet in
  G, Für Elise, the Old French Song and the Gymnopédie. It explains phrases and periods, binary,
  ternary and rondo form, theme and variations, the prelude, the étude and the character piece,
  and sonata form in two sentences, and draws four pieces as rows of their sections, repeats and
  all, each section heard alone or the whole in turn. Six passages to place in their period and
  four forms to name finish it. Every piece in the library now names its period and form beside
  its note, in every language.
- Every figure is the app's own keyboard or an engraved staff: colour the black-key groups, point
  at a line to hear its note, hold keys to see where they are written, build a major scale from
  any key, tap along with a beat and see how early or late you are. Each lesson ends with
  exercises answered on your keyboard: find every C, name an interval, play a scale with its
  fingering, tap a rhythm in time. Etched illustrations show how to sit, the hand's shape and the
  finger numbers.

### Inside the piano

- A page beside the lessons shows one key of a grand piano's action in cross-section, moving as
  you play: the key, the wippen, the jack that throws the hammer and lets it go, the hammer's
  flight to the string and back, the backcheck, the repetition lever, the damper, the string
  ringing. Any key, on your keyboard or on the page, drives it at the speed you pressed, four or
  ten times slower if you like; the steps light up as they happen, and pointing at a part says
  what it does. The sustain pedal lifts the damper. With a short quiz, in English and Simplified
  Chinese.

### A home page, and a sharper look

- The app starts with about a third less to download: Progress, Settings and About load when
  opened, the rules that check imported and synced records load only when a file is imported or a
  sync brings something, Hanon's fingering and exercises only with the Scales page, and React sits
  in a file of its own that stays cached between releases.
- ♭, ♮ and ♯ in the text are set in a small font of their own (five glyphs of Bravura Text), so
  they sit close to their letter in every language (B♭4, not B ♭4).
- The About page credits all thirteen built-in pieces.
- dacapo opens on a **home page**: what it is, the way into each practice as a contents page, and
  a grand staff with a keyboard under it that shows any key you hold on the staff. **Play** moves
  to its own address, `#/play`; old links to `#/` now open the home page.
- The header stays at the top while the page scrolls, and the pages use the width of a large
  screen: Read puts the session beside the levels, and Settings sets each section's title in the
  margin. The web app has a footer with the licences, the source and the privacy policy.
- The window title names the page you are on.
- For search engines: a description of every practice, structured data, a sitemap and
  `robots.txt`.

### A new address: [playdacapo.com](https://playdacapo.com/)

- The web app moves from `ya-luotao.github.io/dacapo` to **playdacapo.com**, served by Cloudflare
  with the sync service. Every link to the old address, routes included, now goes to the new one.
- A browser keeps what it stores per address, so practice kept at the old address without an
  account does not come along; with an account, signing in at the new address brings it back.
- playdacapo.com counts visits with Cloudflare Web Analytics: no cookies, no personal data,
  nothing about practice. Only the official site has it; the Apple app and any other build do not.

### Accounts and sync, under way ([docs/SYNC.md](docs/SYNC.md))

- An optional **account** in Settings: sign in with your email address and a 6-digit code sent to
  it, and your sessions, answers, pieces, piece practice records and scale runs sync between your
  devices. The account section shows when the last sync was, syncs now on request, signs out
  (your practice stays on the device) and deletes the account with everything on the service.
  Without an account nothing changes and no request is made. Only the official builds have it.
- Syncing waits while you practise, so it never touches the timing of what is being measured, and
  runs at start, when practising stops, a little after a change, when the app comes back to the
  front, and every 5 minutes.
- A **public profile**, off until you turn it on ([docs/PROFILE.md](docs/PROFILE.md)): choose a
  username in Settings → Account, and `playdacapo.com/<username>` shows your year of practice as a
  grid of weeks, your streaks and your total time, like a GitHub profile. "Grid only" keeps what
  you practised private; "Grid and activity" also lists each day's reading, free play, pieces and
  scales, with piece titles only if you turn them on. Accuracy, reaction times and your email
  address are never public; search engines are asked not to list the page, and every page has a
  link to report it.
- The public profile names everything practised, once the service says it can (profile version
  2): theory cards, rhythm lines, ear training and harmony each have their own line instead of
  counting as reading, and the arpeggios and every technique exercise are listed by name instead
  of counted. Until then, and with an older service, the profile is published as before. The page
  shows a kind or an exercise it does not know yet as "Other practice" or "Exercise on C", so a
  new one never stops the profile from publishing.
- Storage moves to IndexedDB version 5 (an outbox of records to send, used only while signed in).
- A device whose older version kept a synced record without a field it did not know yet (the
  click of a scale run) takes the full record back after the update, and never sends the shorter
  copy over it.
- A deleted piece stays deleted: importing an export file made before the deletion no longer
  brings it back, nor, if its records were deleted with it, its step records. Importing the
  MusicXML file again adds it as a new piece.
- A reload after an import no longer finishes a piece run that is still being played in another
  tab.

### Pieces and wait mode (P1)

- A **Pieces** page. The built-in library has six public-domain pieces, by level from Initial to
  grade 5: Beethoven's Ode to Joy and Für Elise (A section), Petzold's Minuet in G, Burgmüller's
  Arabesque, Schumann's Soldiers' March and Bach's Prelude in C. Each is checked note for note
  against an independent source where one exists, has no fingering, and records its provenance.
- **Import** MusicXML (`.musicxml`, `.xml`, compressed `.mxl`) with a button or by drag and drop.
  The report lists what was left out (grace notes, ornaments, D.C./D.S.) and how many notes could
  not be placed on the drawn score. Imported pieces can be renamed or deleted, and their hands
  reassigned staff by staff. In a score with a voice or other instruments, only the piano part is
  practised.
- **Wait mode** on the real score, drawn by Verovio. The current step is marked on the score and
  its notes turn green as you play them; a wrong key flashes on a keyboard of the piece's range.
  You can practise the right hand, the left or both, loop bars A–B, start from any bar, and play
  or skip the repeats; the score scrolls with you. A "Show keys" hint marks the keys to play.
  When you finish you get the time, the wrong notes and the slowest bars.
- Imported pieces are stored in the browser (IndexedDB version 2) and included in the export.
- Settings has an About section with the licences of the third-party software, fonts and music
  ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).

### Sound from the instrument (P2)

- **Listen**: the instrument plays the selected hands and bars over MIDI (the app itself makes no
  sound), with the cursor and the score following. Tempo from 40 % to 200 % of the score's, with
  the resulting ♩ = value shown. A loop goes round until stopped; pause and resume keep the place.
- **Other hand**: practising one hand in wait mode, the instrument plays the other hand (and any
  other parts) each time you complete a step, in time with the written rhythm at the chosen tempo.
- Settings has a **Sound** section: the MIDI output (by default the keyboard's own), a test note,
  and the volume of the other hand. The Play page names the output when it is not the keyboard.
- The instrument is silenced whenever playback stops, the output changes or goes away, or the page
  is hidden or left. Notes our own output might echo back are not counted as key presses.

### Practice records and the measure heatmap (P3)

- Every completed wait-mode step is stored (IndexedDB version 3, a `pieceSteps` store read one
  piece at a time), and every run becomes a **piece session** in the log: hands, bars, tempo, time
  and wrong notes. Piece sessions count towards today's minutes and the streak, and a run cut off
  by a closed tab is recovered on the next visit. Listening to the demo is not practice time.
- **Weak bars** on the practice view: each bar is tinted by the median time per step in your last
  five runs with those hands, with wrong notes per step marked in the corner. Details on hover,
  focus or tap, a table sorted weakest first, and **Loop the weakest bars**. Runs recorded on an
  older version of a score are kept but left out, with a note.
- Library cards show when a piece was last practised, how many runs, and how many bars are steady.
- The tempo and the hands are remembered per piece. Deleting an imported piece can also delete its
  practice records; its sessions stay in the log.

### Rhythm mode (P4)

- A **Wait / Rhythm** switch on the practice view. In rhythm mode a metronome gives one bar of
  count-in and the cursor moves in time over the chosen hands, bars, repeats and tempo; a loop goes
  round until Stop. The click is a short tick from the computer, on every beat, the dotted beat in 6/8, 9/8 and 12/8, accented on the first; it can play
  throughout, only for the count-in, or not at all, at the volume you choose. Practising one hand,
  the instrument plays the other hand in time.
- Every note is timed against the beat (each key of a chord on its own): early or late by how many
  milliseconds, missed, or extra. While you play, a small mark shows how the last note was timed.
  Afterwards a sheet shows how many notes you hit and how many were within ±50 ms, missed and extra
  notes, whether you tend to play early or late, where you sped up or slowed down, and every note on
  a chart (with a table).
- **Latency calibration** (Settings → Sound, and offered before the first rhythm run): tap along
  with 16 clicks; the delay of your speakers and keyboard is measured and taken off every note.
  Settings explains how to hear the click through the MP11SE (LINE IN) and why not to use
  Bluetooth.
- Rhythm runs are stored with their timings and appear in the log ("Piece, in rhythm", with the
  share of notes in time); they count towards the minutes and the streak. **Weak bars** can show
  hesitation (wait mode) or timing (rhythm mode): the median distance from the beat per bar, with
  missed and extra notes marked.
- The practice controls are tidier: the mode, the hands, the loop and the tempo in one row, the
  settings that change rarely (start bar, repeats, other hand, show keys, weak bars, the click) under
  **Options**, and Listen, Start and Restart under the score. The weak-bar details now always show
  in full, also for a bar on the first line of the score.

### Built-in piano

- dacapo can play the piano itself: a Yamaha C5 grand sampled by Alexander Holm (the Salamander
  Grand Piano V3, CC BY 3.0), three of its velocity layers every minor third, retuned as its
  retuned SFZ does, with dampers that stop a string when its key comes up (none from F♯6 up, as
  on a real piano). Its samples (about 4 MB of MP3) are loaded only once it is needed.
- **Built-in piano** is a new choice under Settings → Sound → Sound out through, and "Automatic"
  (formerly "Same as the keyboard") takes it when no connected keyboard has a MIDI output, after
  waiting a moment for MIDI access. Demos, the other hand in wait and rhythm mode and the test note
  play through it exactly as through an instrument, in time with the click, and it is silenced in
  the same cases.
- **The keys you play** sound on the built-in piano: the computer keyboard and the on-screen keys
  by default, and a MIDI keyboard when you turn that on (for one without a sound of its own),
  with the sustain pedal. Stopping a demo does not cut the notes you are holding.
- Settings has the built-in piano's volume and a test chord; the About page credits the samples
  with their licence.

### Metronome

- A **Metronome** page: a walnut-and-brass Maelzel metronome whose pendulum crosses the centre on
  the beat you hear (the output latency the browser reports, and the latency calibration where it
  makes the sound later). The weight slides to where it sits on a real one (the scale is spaced by
  the physics of the pendulum, Maelzel's marks carried from 20 to 300, with the Italian tempo marks
  engraved beside them); the rod is released on the first beat, settles when stopped, and a glint
  crosses the weight on accented beats. The beats are studs inlaid in the walnut stand it
  stands on.
  20–300 BPM with − / +, a slider, the arrow keys and tap tempo (the median of the last taps); the
  Italian tempo mark with its range; time signatures from 2/4 to 12/8 (compound meters click the
  dotted beat); each beat accented, plain or muted; subdivisions in 2, 3 or 4; four synthesized
  sounds (wood, click, beep, and a mechanical one: an escapement's tick and tock, with a small
  bell on the accent), volume and a visual-only mode; a **tempo trainer** that speeds up by a
  few BPM every few bars, or plays some bars and leaves some silent. With reduced motion the
  pendulum stays in its clip and the studs keep time. Keys: Space, ← / → or − / + (Shift: by 10) and
  T; the computer keyboard does not play notes on this page.
- The clicks are scheduled on the audio clock, every one computed from the start of its tempo (never
  by adding up intervals), so the metronome does not drift, tempo changes land on the next beat, and
  it keeps time in a background tab.
- A **metronome chip in the header** on Play, Read and Pieces: start and stop, the beats, the tempo;
  its panel has − / +, tap tempo, "Piece tempo" in wait mode (the piece's tempo at the chosen
  percentage, in its meter) and a link to the page. A rhythm run or a latency calibration pauses
  the metronome, and the chip says so. Settings are kept in this browser.
- In the Apple app the metronome keeps the screen on while it runs and stops when the app goes to
  the background; in a browser a hidden tab keeps ticking.

### Scales (S1)

- A **Scales** page: major, natural, harmonic and melodic minor and chromatic scales in every key
  (one spelling each, as exam syllabuses list them), one to four octaves, right or left hand. The
  scale is drawn on the score with its key signature, accidentals up to double sharps, clef
  changes, 8va and 15ma lines and **Hanon's fingering** (The Virtuoso Pianist, Nos. 39 and 40,
  G. Schirmer 1900, transcribed twice and checked digit by digit; natural minor has none, as
  Hanon prints none).
- Play at your own tempo, no click: the run starts at the scale's first key and the next run
  starts when you play it again. Wrong, missed and extra notes are sorted out by aligning what you
  played with the scale, so one slip costs one note.
- **How even it was**: the spread of the time between notes, judged against your own tempo (a run
  that speeds up is not called uneven for it), as the literature measures it, against the
  professional pianists' 8–9 ms; hesitations apart; the tempo and whether it moved; each note's
  deviation from the line through its neighbours on a chart (with the fingering, the turn and the
  crossings), in a table and as colour on the score; where the thumb crossings run late or
  early; and, from a MIDI keyboard, accents and how even the loudness was. Runs are not saved yet
  (S2).
- The navigation gains a **More** menu for the items the header has no room for, fitted to the
  width in every language; below tablet width the header takes two rows.

### Scales hands together, and legato (S3)

- **Both hands**, an octave apart: the cursor waits for each pair of keys, the run starts at either
  tonic, and afterwards each hand has its figures and its chart. How far apart the hands were, and
  whether one comes ahead on average, judged so that chance in a loose player is not called a
  habit.
- **Legato**: how each key joins the next, from the releases recorded since S2 — held into the next
  or a gap, the notes where the line breaks (most often before the thumb), detached playing, and
  a word when the pedal joins the sound anyway. A new row on the chart.
- The hands-together alignment keeps to a band: a four-octave run takes about a millisecond instead
  of 20–35, and at most half a megabyte. Places over the runs of hands together are named at
  stricter thresholds, so a steady player is not told of problems twice as often.

### Scale records and progress (S2)

- Every scale run is kept (IndexedDB version 4): all its keys, their releases and the pedal, the
  raw data every figure is recomputed from. Scale sessions join the practice log, today's minutes
  and the streak.
- **This scale so far**: its runs, the latest and the best spread, the last day played, a chart of
  the timing spread over the last 30 days against the professional reference, and the places that
  come late or early every time over the last runs — the thumb passing under going up, say, or a
  note of the scale where there is no fingering. Places are judged by groups of notes over the
  runs, so a steady player is not told of problems that are only chance.
- **Your scales**: every scale played, least even first, with the one to play next.
- Export format 5 includes the scale runs; formats 1–4 still import.

### Focus mode and fingering on the keyboard

- **Focus mode** on a piece and on the Scales page: the header and the settings give way, and one
  row above the score keeps the way back, larger or smaller notes, the keyboard on or off,
  Settings (unfolds the controls), the metronome, full screen and Exit focus (or Escape). It is
  remembered in this browser.
- **Fingering on the keyboard.** Imported pieces with fingering show the finger on each key marked
  by Show keys. On the Scales page the keys to start on carry their finger, and **Show the next
  key** marks each next key with its finger and names a thumb crossing just ahead.
- In a browser, the screen now stays on during practice too, where it supports the Screen Wake
  Lock API.

### A year of practice on the Progress page

- The practice history can switch from the 30-day bars to a **year grid**: a column per week, a
  square per day, shaded from a little practice to 30 minutes or more, with the daily goal as the
  step between the palest shade and the next. Weeks start on Monday in Simplified Chinese and on
  Sunday otherwise; on a phone the grid scrolls and opens on today. "Show as a table" lists the
  months. The choice is remembered in this browser.

## 0.1.0 — 2026-09-25

The first release: the MVP described in [docs/MVP.md](docs/MVP.md). Export format version 1.

### Visual design

- "Engraved score" look: warm paper and ink, hairline rules, one urtext-blue accent, and a
  concert-hall dark theme in warm charcoal and ivory.
- Source Serif 4 and Source Sans 3, self-hosted (Latin subsets, about 78 KB); Chinese uses
  system Song and PingFang fonts.
- The flashcard is a sheet on a music stand, sized so a live session always fits on one screen;
  the on-screen piano is drawn as ivory and ebony keys under a felt strip.
- Refined Play, Progress, heatmap, Settings, banners and empty states.

### Scaffold (M1)

- Vite, React and TypeScript (strict) with pnpm; ESLint, Prettier, Vitest and a GitHub Actions
  workflow that runs typecheck, lint, tests and the build.
- English and Simplified Chinese from a typed dictionary: a missing or extra key is a compile
  error. The language follows the browser and can be changed in Settings.
- Play, Read, Progress and Settings routes; light and dark themes following the system, with a
  manual override.

### Input and live keyboard (M2)

- Web MIDI input with hot-plugging, the computer keyboard as a fallback (two rows like a piano,
  `Z`/`X` for the octave) and click or touch on the on-screen piano, all merged into one stream
  of notes.
- Play page: an 88-key piano with velocity shading, a sustain pedal indicator, the notes just
  played and the MIDI device status with help when something is missing.

### Sight-reading flashcards (M3)

- Seven levels, from middle C position (L1) to ledger lines (L6) and sharps and flats (L7).
- One whole note on a grand staff drawn with VexFlow 5 and the bundled Bravura font (no CDN).
- The key must be pressed in the right octave. Every first answer is scored with its reaction
  time, measured from the moment the card is painted.
- Cards are drawn by a weakness model: slow, often-missed and new notes come up more often.
- Optional letter-name hint, 10/20/50-card sessions, a summary with the slowest and missed
  notes, and a mastery rule (90 % correct, median under 2 s over the last 40 cards).

### Practice data and log (M4)

- Everything is saved in IndexedDB, with an in-memory fallback and a warning when storage is
  not available. Open tabs stay in step.
- Free play on the Play page is recorded as practice time.
- Progress page: today's minutes, the current and longest streak (5 minutes a day, by local
  date), a 30-day chart with a table view, and the list of sessions.
- Export all data and preferences to a JSON file; import it with validation, a preview and a
  merge that never drops existing data.

### Weakness heatmap (M5)

- Progress page: every practised note on a grand staff (wrapping into several systems on
  narrow screens) or on the keyboard, coloured by typical reaction time on a fixed scale around
  the 1.5 s target, with a bar for the wrong answers among the last 10.
- Notes with too few answers are marked as "not enough data" instead of being coloured.
- Details on hover, tap or keyboard focus (arrow keys move between notes), the three weakest
  notes by the same weight the card sampler uses, a filter by level and a sortable table.
- Updates live as you practise, in the same tab or another one.
