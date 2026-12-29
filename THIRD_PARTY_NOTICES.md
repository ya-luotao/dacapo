# Third-party notices

dacapo itself is released under the [MIT License](LICENSE). It ships the software, fonts, sounds and
music listed here, each under its own licence. Nothing is loaded from a CDN: everything below is part of
the build or of this repository.

The app shows these credits on its About page (`#/about`, linked from Settings), with the licence
texts it ships in [`public/licenses/`](public/licenses/): copies of each package's own licence
file (a test keeps them equal), Verovio's texts, and the notices of the libraries Verovio contains
(`public/licenses/verovio/THIRD-PARTY.txt`).

## App artwork

- **App Store badges** in `public/badges/` are Apple's unmodified black download badges, from
  [App Store Marketing Tools](https://toolbox.marketingtools.apple.com/app-store/), in English,
  Simplified Chinese, Traditional Chinese, Japanese and Korean. The source endpoint is
  `https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/`
  followed by `en-us`, `zh-cn`, `zh-tw`, `ja-jp` or `ko-kr`. They are used under Apple's
  [marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/), not the
  project's MIT licence. Apple and the Apple logo are trademarks of Apple Inc., registered in
  the U.S. and other countries and regions. App Store is a service mark of Apple Inc.
- **Keeptime's icon** in `public/keeptime/icon.webp` is Luo Tao's app artwork, from its
  [App Store listing](https://apps.apple.com/app/keeptime-metronome/id6832189111), resized to
  192 × 192 and encoded as WebP for the recommendation. It is not covered by dacapo's MIT licence.

## Software shipped in the app

### Verovio 6.5.0: LGPL-3.0-or-later

[Verovio](https://www.verovio.org) draws the score on the Pieces pages. Copyright © Laurent Pugin
and the Verovio contributors, RISM Digital Center.

- **Licence:** GNU Lesser General Public License, version 3 or later. The texts ship with the app
  in [`public/licenses/verovio/`](public/licenses/verovio/): `COPYING.LESSER` (LGPL-3.0) and
  `COPYING` (GPL-3.0, which the LGPL builds on). Both are copied from Verovio's repository at the
  tag `version-6.5.0`.
- **Source:** <https://github.com/rism-digital/verovio/tree/version-6.5.0>. The npm package we use
  is [`verovio@6.5.0`](https://www.npmjs.com/package/verovio/v/6.5.0).
- **Unmodified, as its own files.** The app loads two files of the npm package by URL, only on the
  Pieces pages. The build copies them byte for byte into `dist/assets/`, with a content hash in the
  name. They are never re-minified or merged into dacapo's own code:

  | npm file                                                    | Built as                           | SHA-256                                                            |
  | ----------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------ |
  | `dist/verovio.mjs` (the toolkit wrapper)                    | `assets/verovio-<hash>.mjs`        | `911d51e1dd6b7a9946ca7a402e10145fd427b0aa9d986ac112932918975be2d0` |
  | `dist/verovio-module.mjs` (the engine, WebAssembly inlined) | `assets/verovio-module-<hash>.mjs` | `4fc4601c14bce512c83089eb08d1f955a58c3134924fb553f1740114cf96f15f` |

- **Using your own build.** Replace those two files in `dist/assets/` with a build of Verovio 6.5.0
  (or a compatible modified version), keeping the file names. Or change the `verovio` dependency in
  `package.json` and run `pnpm build`.
- **Libraries inside the engine.** Verovio contains pugixml (MIT), nlohmann/json (MIT),
  tuning-library (MIT), zip_file (MIT), midifile (BSD-2-Clause), HarfBuzz (Old MIT), woff2 (MIT),
  Brotli (MIT) and a public-domain CRC module. Their notices, taken from the tag `version-6.5.0`,
  are in [`public/licenses/verovio/THIRD-PARTY.txt`](public/licenses/verovio/THIRD-PARTY.txt).
- **Fonts inside the engine.** The module embeds the music fonts Verovio ships (Leipzig and Bravura)
  and the Tinos text font. All of them are under the SIL Open Font License 1.1 (see Verovio's
  [`fonts/README.md`](https://github.com/rism-digital/verovio/blob/version-6.5.0/fonts/README.md)
  and
  [`data/fonts/README.md`](https://github.com/rism-digital/verovio/blob/version-6.5.0/data/fonts/README.md)).
  dacapo sets `smuflTextFont` to `embedded`, so no font is fetched from verovio.org.

### VexFlow 5: MIT

[VexFlow](https://github.com/vexflow/vexflow) draws the flashcards on the Read page. Copyright ©
Mohit Muthanna Cheppudira and the VexFlow contributors. MIT License.

### Other libraries

- [React](https://react.dev) 19 (`react`, `react-dom`): MIT, © Meta Platforms, Inc. and affiliates
- [wouter](https://github.com/molefrog/wouter): The Unlicense
- [idb](https://github.com/jakearchibald/idb): ISC, © Jake Archibald
- [fflate](https://github.com/101arrowz/fflate), for reading `.mxl` files: MIT, © Arjun Barrett

### Anatomy: MIT

[Anatomy](https://github.com/wheresryan22/anatomy) is the drawing kit of the grand piano section in
the lesson Inside the piano. Copyright © 2026 Ryan. MIT License. Its kit is in
[`scripts/figures/anatomy/`](scripts/figures/anatomy/) as it was at commit `689dcf9`, and
`scripts/figures/grand-piano.mjs` draws `public/learn/grand-piano.svg` with it. The functions that
move the drawing in the app (`src/ui/learn/grandPiano/draw.ts`) are ported from it.

## Fonts

- **Fraunces** and **DM Sans**, Latin variable fonts from Fontsource (`@fontsource-variable/fraunces`
  5.3.2 and `@fontsource-variable/dm-sans` 5.3.1). Copyright 2020 The Fraunces Project Authors
  and 2014 The DM Sans Project Authors. SIL Open Font License 1.1, shipped in
  [fraunces](public/licenses/fraunces/LICENSE.txt) and [dm-sans](public/licenses/dm-sans/LICENSE.txt).
- **Bravura**, the music font of the Read page (`@vexflow-fonts/bravura`). Copyright © 2019
  Steinberg Media Technologies GmbH. SIL Open Font License 1.1.
- **dacapo Accidentals** (`src/ui/fonts/accidentals.woff2`), the ♭ ♮ ♯ 𝄪 𝄫 in the text: a
  subset of **Bravura Text** by Steinberg Media Technologies GmbH, renamed because "Bravura" is a
  Reserved Font Name. SIL Open Font License 1.1.

## Sounds

- **Ruby’s purr** in `src/ui/art/purr.mp3` is a filtered mono excerpt of
  [Purring cat](https://commons.wikimedia.org/wiki/File:Purring_cat.oga), a recording released
  into the public domain by Mysid.

- **Salamander Grand Piano V3** (the FreePats edition of 2020-06-02), a Yamaha C5 recorded by
  Alexander Holm. [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/);
  the legal code and the sound bank's own README ship in
  [`public/licenses/salamander/`](public/licenses/salamander/). Source:
  <https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html>.
- **Changes:** the dacapo project took three of its sixteen velocity layers (4, 9 and 13), trimmed
  each sample to its start, shortened it with a fade-out and encoded it as MP3
  (`public/piano/`); the tuning comes from the bank's retuned SFZ. `scripts/piano/build.ts` makes
  them from the original files (see `scripts/piano/README.md`).

## Music (built-in pieces)

All built-in works are in the public domain. Each file in `src/pieces/library/` records its own source
in `<identification>`.

- **Encoded by the dacapo project, MIT:** _Ode to Joy_ (our own C-major arrangement and beginner
  fingering), plus nine classical works taken from public-domain editions typeset by the
  [Mutopia Project](https://www.mutopiaproject.org): Petzold's _Minuet in G major_ (piece 75) and
  _Minuet in G minor_ (piece 76), Bach's _Musette in D major_ (piece 79), Beethoven's _Für Elise_
  (piece 931), Burgmüller's _La Candeur_ (piece 202), Tchaikovsky's _Old French Song_ (piece 2080)
  and _Morning Prayer_ (piece 2032), Chopin's _Prelude in C minor_ (piece 472) and Satie's
  _Gymnopédie No. 1_ (piece 37). Seven of those nine carry fingering read from public-domain
  editions whose editors died more than seventy years ago (blind-proofread by a second reader):
  Walter Carroll (1869–1955), _First Lessons in Bach_, Book I (Edward Schuberth & Co., c. 1911;
  Sibley Music Library, <https://hdl.handle.net/1802/27959>) for the two Petzold minuets and the
  Musette; Louis Oesterle (1854–1932), G. Schirmer's Library Vol. 500 (New York, 1903, plate 14104;
  Sibley Music Library, <https://hdl.handle.net/1802/25365>) for _La Candeur_; Richard Kleinmichel
  (1846–1901), _Thirty-Two Sonatinas and Rondos_, G. Schirmer's Library Vol. 693 (New York, 1902;
  Sibley Music Library, <https://hdl.handle.net/1802/22615>) for _Für Elise_; Adolf Ruthardt
  (1849–1934), G. Schirmer's Library Vol. 816 (1904, via Mutopia piece 2032) for _Morning Prayer_;
  and Claude Debussy (1862–1918), _Préludes & rondos_, A. Durand & Fils No. 9706 (Paris, 1915;
  Sibley Music Library, <https://hdl.handle.net/1802/29956>) for Chopin's _Prelude in C minor_.
  _Old French Song_ and _Gymnopédie No. 1_ remain unfingered.
- **Encoded by the dacapo project, MIT, with the edition's fingering:** ten first pieces read
  from scans of public-domain editions, whose fingering they carry on the notes where the
  edition prints it. Five of Daniel Gottlob Türk's _Sechzig Handstücke für angehende
  Klavierspieler_, part 1 (second edition, Leipzig and Halle, 1797; the copy of the Bayerische
  Staatsbibliothek, <https://www.digitale-sammlungen.de/en/view/bsb00086024>, public domain
  mark): Türk's own fingering. Ferdinand Beyer's _Vorschule im Klavierspiel_, Op. 101, Nos. 24,
  58 and 66 (Edition Peters No. 2721, revised by Adolf Ruthardt, 1849–1934; IMSLP #81208,
  <https://imslp.org/wiki/Vorschule_im_Klavierspiel,_Op.101_(Beyer,_Ferdinand)>). Carl Czerny's
  Op. 599 No. 11 (G. Schirmer, New York, 1893, edited and fingered by Giuseppe Buonamici,
  1846–1914; IMSLP, <https://imslp.org/wiki/Practical_Exercises_for_Beginners,_Op.599_(Czerny,_Carl)>).
  Robert Schumann's _Melodie_, Op. 68 No. 1 (J. Schuberth & Co., Leipzig, 1867, fingered by Karl
  Klauser, 1823–1905; <https://archive.org/details/b26976821>).
- **CC0 encodings from MuseScore, via PDMX.** Each was dedicated to the public domain by its
  uploader; `scripts/pieces/prepare-pdmx.ts` strips all uploader fingering and applies audited
  public-domain edition fingering (blind-proofread against the scan):
  - Burgmüller's _Arabesque_, Op. 100 No. 2, by PianoXML:
    <https://musescore.com/user/9292486/scores/5849868> (fingering from Louis Oesterle, G. Schirmer
    Vol. 500, 1903, <https://hdl.handle.net/1802/25365>)
  - Schumann's _Soldatenmarsch_, Op. 68 No. 2, by jadr:
    <https://musescore.com/user/31901603/scores/5860733> (fingering from Alfred Dörffel, 1821–1905,
    and Richard Schmidt, 1832–1903, Edition Peters plate 7000, c. 1887,
    <https://hdl.handle.net/1802/21003>)
  - Bach's Prelude in C major, BWV 846 (the prelude only), from the Open Well-Tempered Clavier
    score by OpenGoldberg: <https://musescore.com/user/9836/scores/719631> (fingering from Carl
    Czerny, 1791–1857, and F. A. Roitzsch, 1805–1889, C. F. Peters plate 2635,
    <https://hdl.handle.net/1802/26606>)

  They come from the **PDMX** dataset: Phillip Long, Zachary Novack, Julian McAuley and Taylor
  Berg-Kirkpatrick, _PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music
  Processing_, <https://zenodo.org/records/15571083>. It is licensed under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Music (the fingering of the scales, and Hanon's exercises)

The fingering shown on the Scales page is Charles-Louis Hanon's, from _The Virtuoso Pianist_,
Nos. 39 (the major and minor scales), 40 (the chromatic scales) and 41 (the arpeggios on the
triads), and the technique exercises Hanon Nos. 1–20 (Part I), the sevenths (Nos. 42 and 43),
the repeated notes (Nos. 44, 45 and 47), the trill (No. 46), the thirds (No. 50) and the octaves
(Nos. 51 and 53) are his, notes and fingering, from the same edition: G. Schirmer, New York,
n.d. [1900], plate 15538, in the public domain (IMSLP #91547,
<https://imslp.org/wiki/The_Virtuoso_Pianist_(Hanon,_Charles-Louis)>). The dacapo project
transcribed them note by note and digit by digit; the transcriptions, their checks and the
corrections are in `scripts/scales/hanon/`.

## Checks only, never shipped

The Mutopia MIDI files that the built-in pieces were checked against (see
`scripts/pieces/README.md`) are not part of the repository or the app. Two of them, Schumann Op. 68
Nos. 1 and 2, are CC BY-SA and were used only for comparison.
