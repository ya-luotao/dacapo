# dacapo

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) ·
[한국어](README.ko.md) · [Deutsch](README.de.md)

[![CI](https://github.com/ya-luotao/dacapo/actions/workflows/ci.yml/badge.svg)](https://github.com/ya-luotao/dacapo/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-25497b)](LICENSE)
[![Live demo](https://img.shields.io/badge/demo-live-25497b)](https://playdacapo.com/)

_Da capo_ — "from the beginning."

**Read the staff. Find the key.** Practise piano with real sheet music and Ruby, the white cat
who coaches you as you play. Use a MIDI keyboard, your computer keys or the on-screen piano.
dacapo is free and open source. Your practice stays on your device unless you choose to sync it.

**[Play with Ruby →](https://playdacapo.com/)** No installation or account needed.

[![Ruby perched on a grand piano above the first note and a playable keyboard](docs/images/ruby-home.webp)](https://playdacapo.com/)

## Try your first three notes

Choose **Quiz me** on your first visit. Play the three notes one at a time, then listen to them
ring together as a C major chord. On a computer, press **D**, **G**, then **A**.

Open [the keyboard lesson](https://playdacapo.com/#/learn/keyboard) and choose **Practise with Ruby**.
If you get stuck, **Show me** marks a key without answering for you. In reading practice, Ruby
shows you which way to move and suggests a missed note to revisit. After a minute of active
practice, open **Ruby** on the home screen to give her a daisy. Pet her to hear her purr.

## What it does

- **Read.** One note at a time on a real grand staff, in graded levels; then intervals, key
  signatures, chords, rhythms tapped in time, and short music never seen before to sight-read.
  Every answer is timed, and the next card favours the ones you are slow on.
- **Pieces.** Forty public-domain works from Initial to about grade 5, or your own
  MusicXML. The score waits for the right keys, or moves in time and shows where you rushed;
  loops, one hand at a time, a tempo ladder, memory mode and a review schedule.
- **Scales and technique.** Every scale and arpeggio with Hanon's fingering, and his exercises as
  printed, measured note by note for evenness in time, loudness and legato.
- **Ear and harmony.** Intervals, chords, melodies and rhythms by ear; chord symbols to play;
  progressions in any key; improvising over a backing.
- **A plan and a record.** Fifteen lessons for beginners and a 63-term music glossary, a Free
  Play desk with live staff and phrase recording, a plan for the day made from your own records,
  a weakness heatmap, a practice log with shareable cards, and assignments a teacher can send as
  a link or QR code.

See [a rhythm review](docs/images/pieces-rhythm-sheet.webp), [a note heatmap](docs/images/heatmap-staff.webp)
or the [full feature guide](docs/FEATURES.md).

## Principles

- **Real notation, not falling notes.** The point is to read music as it is printed: engraved
  with Verovio and VexFlow in the Bravura font.
- **Measured, then explained.** Advice after a run is made by rules from what was measured, and
  says why ([docs/ADVICE.md](docs/ADVICE.md)). Nothing is sent to a model.
- **Your data is yours.** Stored in your browser (IndexedDB), exported as a file whenever you
  like, synced between your own devices only if you sign in ([docs/SYNC.md](docs/SYNC.md)). The
  site counts visits without cookies; nothing about your practice leaves the device unasked.
- **Works without a network** once opened ([docs/OFFLINE.md](docs/OFFLINE.md)), and loads
  nothing from a CDN.
- **Six languages**, each with its own terms for the staff and the keyboard and its own fonts:
  English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch.

## Requirements

- **Browser:** Chrome or Edge on desktop, for [Web MIDI](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API).
  Other browsers work with the computer keyboard or the on-screen piano.
- **MIDI keyboard:** recommended, not required. One with fewer than 88 keys works: say which
  keys it has under Settings → Sound → Your keyboard.
- **Sound:** your instrument plays over MIDI, or the built-in sampled grand (Salamander Grand
  Piano) when it has no MIDI output. Avoid Bluetooth headphones: their delay varies too much to
  calibrate.

## Recommended app

For a standalone metronome on iPhone or iPad, try
[Keeptime: Metronome](https://apps.apple.com/app/keeptime-metronome/id6832189111) on the App Store.
It has a mechanical-style pendulum, works offline and keeps ticking with the screen locked.

[Explore Keeptime](https://rubycat.co/products/keeptime/)

[![Download Keeptime on the App Store](public/badges/app-store-en.svg)](https://apps.apple.com/app/keeptime-metronome/id6832189111)

## Status

Version 0.3.0. See [CHANGELOG.md](CHANGELOG.md) for released changes. Known limitations:

- Touch velocity and sustain pedal polarity can be calibrated per MIDI keyboard under Settings →
  Sound; articulation duration thresholds and uncalibrated defaults remain provisional.
- The Japanese, Korean and Traditional Chinese texts await review by native speakers, and further
  review of the German edition is welcome.
- The Apple app ([docs/APPLE.md](docs/APPLE.md)) is built from the same code and is not in the
  App Store yet.

What is open is listed with each specification in `docs/` (its Status line and its
Clarifications). Bug reports are welcome.

## Development

You need [Node.js](https://nodejs.org/) 22.13 or newer (the CI uses the version in `.nvmrc`)
and [pnpm](https://pnpm.io/). The pnpm version is pinned in `packageManager` in `package.json`;
install that version with `npm install -g pnpm@10.34.5`, or let
[Corepack](https://nodejs.org/api/corepack.html) pick it up if you have it enabled.

```sh
pnpm install
pnpm dev
```

Then open the URL Vite prints (usually http://localhost:5173).

### Scripts

| Script              | What it does                                                        |
| ------------------- | ------------------------------------------------------------------- |
| `pnpm dev`          | Start the dev server with hot reload                                |
| `pnpm build`        | Type-check and build for production into `dist/`                    |
| `pnpm preview`      | Serve the production build locally                                  |
| `pnpm typecheck`    | Run the TypeScript compiler without emitting                        |
| `pnpm lint`         | Run ESLint                                                          |
| `pnpm format`       | Format all files with Prettier                                      |
| `pnpm format:check` | Check formatting without writing                                    |
| `pnpm test`         | Run all unit tests once with Vitest                                 |
| `pnpm test:smoke`   | Run the Chromium browser smoke suite with Playwright                |
| `pnpm check`        | Typecheck, lint, test and build — run with `test:smoke` before a PR |

The app uses hash-based routes (`/#/read`), so the `dist/` folder can be served by any
static file host without rewrite rules. To serve it below the site root, build with the path in
`BASE_PATH`, for example `BASE_PATH=/dacapo/ pnpm build`. The build also writes `sw.js`, the
worker that keeps the app on the device ([docs/OFFLINE.md](docs/OFFLINE.md)): serve it without
caching, so that a new release reaches browsers at their next visit. The official site,
[playdacapo.com](https://playdacapo.com/), is `pnpm build:site` served by a Cloudflare Worker
(`wrangler.jsonc`), deployed by Cloudflare Workers Builds on every push to `main`.

## Contributing

Contributions of every size are welcome, and several need no programming:

- **Encode a public-domain piece** for the library (Beyer, Czerny, Gurlitt, Burgmüller …): the
  tools in `scripts/pieces/` check every note against an independent source. Open a
  [piece request](https://github.com/ya-luotao/dacapo/issues/new?template=piece_request.yml)
  first.
- **Proofread a built-in piece** against its public-domain scan.
- **Review a translation** in a language you speak natively, or add a new one — see
  [docs/TRANSLATING.md](docs/TRANSLATING.md) and open a
  [translation issue](https://github.com/ya-luotao/dacapo/issues/new?template=translation.yml).
- **Report what breaks** with your browser and MIDI keyboard.

Issues labelled
[good first issue](https://github.com/ya-luotao/dacapo/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
are a good place to start. [CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the rules, and
everyone takes part under the [Code of Conduct](CODE_OF_CONDUCT.md).

## Contributors

Thanks to everyone who has contributed to dacapo
([full list](https://github.com/ya-luotao/dacapo/graphs/contributors)), including:

- **[Martin Leitner-Ankerl](https://github.com/martinus)** (`martinus`) — German edition and German
  note names, rendering long pieces to the end, MusicXML import fixes, and Linux MIDI output
  handling.
- **[Benedetto Marotta](https://github.com/b-marotta)** (`b-marotta`) — compact landscape Read
  layouts for short mobile screens and localised README screenshots.
- **[Jacky](https://github.com/newbdez33)** (`newbdez33`) — fixing lesson demonstrations when
  manual key sounds are turned off.

## License

[MIT](LICENSE)

Notation is drawn with [VexFlow](https://github.com/vexflow/vexflow) (MIT) and the
[Bravura](https://github.com/steinbergmedia/bravura) music font (SIL Open Font License 1.1) on the
Read page, and with [Verovio](https://www.verovio.org) (LGPL-3.0-or-later, shipped unmodified as
separate files) on the Pieces and Scales pages. The scale fingering and Hanon's technique
exercises (Nos. 1–20 and 42–53) are transcribed from _The Virtuoso Pianist_ (G. Schirmer, 1900;
public domain). Some built-in pieces are CC0 encodings
from the [PDMX](https://zenodo.org/records/15571083) dataset (CC BY 4.0). Everything is part of the
build, so the app never loads anything from a CDN. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
for every licence and source.
