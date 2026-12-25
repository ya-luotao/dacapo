// The built-in pieces: public-domain works in encodings we may redistribute, with where each one
// comes from. The MusicXML is loaded only when a piece is opened.

import type { PieceFacts } from '../../core/pieceRecords.ts';
import { BUILT_IN_IDS, type BuiltInId } from './ids.ts';

/** 0 = Initial; 1–5 = the usual graded-exam steps, roughly. */
export type PieceLevel = 0 | 1 | 2 | 3 | 4 | 5;

// The ids are in a file of their own (ids.ts), for what needs no more than them.
export { BUILT_IN_IDS, type BuiltInId };

export interface BuiltInPiece {
  id: BuiltInId;
  level: PieceLevel;
  /** English, as in the file. */
  composer: string;
  work: string;
  /** The edition the notes were taken from. */
  source: string;
  sourceUrl: string;
  encoder: string;
  licence: string;
  /**
   * A lead sheet (docs/HARMONY.md, "Lead sheets (H3)"): a melody on the treble staff with chord
   * symbols of our own, the bass staff empty for a left hand made from the symbols; absent for a
   * piece written out for both hands. The Pieces page lists the lead sheets under their own
   * heading.
   */
  leadSheet?: true;
  /** Checksum and bar counts, for the library without loading the file (locked by a test). */
  facts: PieceFacts;
}

export const BUILT_IN: readonly BuiltInPiece[] = [
  {
    id: 'turk-aller-anfang',
    level: 0,
    composer: 'Daniel Gottlob Türk',
    work: 'Sechzig Handstücke für angehende Klavierspieler, part 1, No. 1: Aller Anfang ist schwer',
    source:
      'Sechzig Handstücke für angehende Klavierspieler, part 1, 2nd edition (Leipzig and Halle, 1797); scan of the Bayerische Staatsbibliothek',
    sourceUrl: 'https://www.digitale-sammlungen.de/en/view/bsb00086024?page=9',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '09efdf72',
      bars: { right: 8, left: 8, both: 8 },
      notes: { play: 35, skip: 35 },
      keys: [48, 79],
    },
  },
  {
    id: 'beethoven-ode-to-joy',
    level: 0,
    composer: 'Ludwig van Beethoven',
    work: 'Symphony No. 9 in D minor, Op. 125, finale: theme (“Ode to Joy”), arranged in C major',
    source:
      'The theme of the Ninth Symphony’s finale, transposed to C; left hand and fingering by the dacapo project',
    sourceUrl: 'https://imslp.org/wiki/Symphony_No.9,_Op.125_(Beethoven,_Ludwig_van)',
    encoder: 'dacapo project',
    licence: 'Public-domain work; arrangement and encoding MIT',
    facts: {
      checksum: '7a47ee21',
      bars: { right: 16, left: 16, both: 16 },
      notes: { play: 85, skip: 85 },
      keys: [43, 67],
    },
  },
  {
    id: 'czerny-op599-no11',
    level: 0,
    composer: 'Carl Czerny',
    work: 'Practical Method for Beginners on the Pianoforte, Op. 599, No. 11',
    source:
      'G. Schirmer (New York, 1893), edited and fingered by Giuseppe Buonamici; scan on IMSLP',
    sourceUrl: 'https://imslp.org/wiki/Practical_Exercises_for_Beginners,_Op.599_(Czerny,_Carl)',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'a2c6a2a0',
      bars: { right: 16, left: 16, both: 16 },
      notes: { play: 232, skip: 116 },
      keys: [59, 79],
    },
  },
  {
    id: 'turk-muntere-knabe',
    level: 0,
    composer: 'Daniel Gottlob Türk',
    work: 'Sechzig Handstücke für angehende Klavierspieler, part 1, No. 3: Der muntere Knabe',
    source:
      'Sechzig Handstücke für angehende Klavierspieler, part 1, 2nd edition (Leipzig and Halle, 1797); scan of the Bayerische Staatsbibliothek',
    sourceUrl: 'https://www.digitale-sammlungen.de/en/view/bsb00086024?page=9',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '6be48d2b',
      bars: { right: 8, left: 8, both: 8 },
      notes: { play: 42, skip: 42 },
      keys: [48, 81],
    },
  },
  {
    id: 'beyer-kinderlied',
    level: 0,
    composer: 'Ferdinand Beyer',
    work: 'Vorschule im Klavierspiel, Op. 101, No. 24: Kinderlied',
    source: 'Edition Peters No. 2721, revised by Adolf Ruthardt (Leipzig, c. 1895); scan on IMSLP',
    sourceUrl: 'https://imslp.org/wiki/Vorschule_im_Klavierspiel,_Op.101_(Beyer,_Ferdinand)',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '12d399be',
      bars: { right: 12, left: 12, both: 12 },
      notes: { play: 79, skip: 79 },
      keys: [60, 79],
    },
  },
  {
    id: 'turk-hans-ohne-sorgen',
    level: 0,
    composer: 'Daniel Gottlob Türk',
    work: 'Sechzig Handstücke für angehende Klavierspieler, part 1, No. 4: Hans ohne Sorgen',
    source:
      'Sechzig Handstücke für angehende Klavierspieler, part 1, 2nd edition (Leipzig and Halle, 1797); scan of the Bayerische Staatsbibliothek',
    sourceUrl: 'https://www.digitale-sammlungen.de/en/view/bsb00086024?page=10',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'b8164335',
      bars: { right: 8, left: 8, both: 8 },
      notes: { play: 52, skip: 52 },
      keys: [43, 74],
    },
  },
  {
    id: 'turk-matt-und-krank',
    level: 0,
    composer: 'Daniel Gottlob Türk',
    work: 'Sechzig Handstücke für angehende Klavierspieler, part 1, No. 9: Ich bin so matt und krank',
    source:
      'Sechzig Handstücke für angehende Klavierspieler, part 1, 2nd edition (Leipzig and Halle, 1797); scan of the Bayerische Staatsbibliothek',
    sourceUrl: 'https://www.digitale-sammlungen.de/en/view/bsb00086024?page=11',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '7c04d493',
      bars: { right: 9, left: 8, both: 9 },
      notes: { play: 32, skip: 32 },
      keys: [40, 72],
    },
  },
  {
    id: 'turk-bey-der-wiege',
    level: 1,
    composer: 'Daniel Gottlob Türk',
    work: 'Sechzig Handstücke für angehende Klavierspieler, part 1, No. 5: Bey der Wiege zu singen',
    source:
      'Sechzig Handstücke für angehende Klavierspieler, part 1, 2nd edition (Leipzig and Halle, 1797); scan of the Bayerische Staatsbibliothek',
    sourceUrl: 'https://www.digitale-sammlungen.de/en/view/bsb00086024?page=10',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'a0ae966d',
      bars: { right: 9, left: 9, both: 9 },
      notes: { play: 55, skip: 55 },
      keys: [41, 72],
    },
  },
  {
    id: 'beyer-abendlied',
    level: 1,
    composer: 'Ferdinand Beyer',
    work: 'Vorschule im Klavierspiel, Op. 101, No. 58: Abendlied',
    source: 'Edition Peters No. 2721, revised by Adolf Ruthardt (Leipzig, c. 1895); scan on IMSLP',
    sourceUrl: 'https://imslp.org/wiki/Vorschule_im_Klavierspiel,_Op.101_(Beyer,_Ferdinand)',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'b1609557',
      bars: { right: 13, left: 13, both: 13 },
      notes: { play: 98, skip: 98 },
      keys: [55, 76],
    },
  },
  {
    id: 'beyer-op101-no66',
    level: 1,
    composer: 'Ferdinand Beyer',
    work: 'Vorschule im Klavierspiel, Op. 101, No. 66',
    source: 'Edition Peters No. 2721, revised by Adolf Ruthardt (Leipzig, c. 1895); scan on IMSLP',
    sourceUrl: 'https://imslp.org/wiki/Vorschule_im_Klavierspiel,_Op.101_(Beyer,_Ferdinand)',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'a4109d0e',
      bars: { right: 20, left: 20, both: 20 },
      notes: { play: 278, skip: 174 },
      keys: [47, 76],
    },
  },
  {
    id: 'schumann-melodie',
    level: 1,
    composer: 'Robert Schumann',
    work: 'Album für die Jugend, Op. 68 No. 1: Melodie',
    source:
      'J. Schuberth & Co. (Leipzig, 1867), fingered by Karl Klauser; scan at the Internet Archive',
    sourceUrl: 'https://archive.org/details/b26976821/page/n2/',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'b99b28f6',
      bars: { right: 20, left: 20, both: 20 },
      notes: { play: 303, skip: 254 },
      keys: [55, 81],
    },
  },
  {
    id: 'petzold-minuet-in-g',
    level: 1,
    composer: 'Christian Petzold (attr.)',
    work: 'Minuet in G major, BWV Anh. 114',
    source:
      'Bach-Gesellschaft vol. 43.2 (1894), as typeset for the Mutopia Project (piece 75); fingering from First Lessons in Bach, Book I, ed. Walter Carroll (Edward Schuberth & Co., c. 1911; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=75',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'b80fe0e1',
      bars: { right: 32, left: 32, both: 32 },
      notes: { play: 406, skip: 203 },
      keys: [43, 83],
    },
  },
  {
    id: 'burgmuller-arabesque',
    level: 3,
    composer: 'Friedrich Burgmüller',
    work: '25 Études faciles et progressives, Op. 100 No. 2: Arabesque',
    source:
      'MuseScore upload by PianoXML, via PDMX; fingering from G. Schirmer’s Library Vol. 500, ed. Louis Oesterle (New York, 1903; Sibley Music Library)',
    sourceUrl: 'https://musescore.com/user/9292486/scores/5849868',
    encoder: 'PianoXML (uploader fingering replaced with Oesterle 1903 by the dacapo project)',
    licence: 'CC0 1.0; PDMX dataset CC BY 4.0',
    facts: {
      checksum: '7db61cc9',
      bars: { right: 31, left: 33, both: 33 },
      notes: { play: 480, skip: 271 },
      keys: [45, 93],
    },
  },
  {
    id: 'schumann-soldiers-march',
    level: 2,
    composer: 'Robert Schumann',
    work: 'Album für die Jugend, Op. 68 No. 2: Soldatenmarsch',
    source:
      'MuseScore upload by jadr, via PDMX; fingering from Album für die Jugend, Edition Peters (plate 7000, c. 1887), ed. Alfred Dörffel & Richard Schmidt (Sibley Music Library)',
    sourceUrl: 'https://musescore.com/user/31901603/scores/5860733',
    encoder:
      'jadr (uploader fingering replaced with Dörffel & Schmidt c. 1887 by the dacapo project)',
    licence: 'CC0 1.0; PDMX dataset CC BY 4.0',
    facts: {
      checksum: '3deaa5fc',
      bars: { right: 32, left: 32, both: 32 },
      notes: { play: 312, skip: 212 },
      keys: [48, 79],
    },
  },
  {
    id: 'beethoven-fur-elise',
    level: 3,
    composer: 'Ludwig van Beethoven',
    work: 'Bagatelle in A minor, WoO 59 (“Für Elise”): A section',
    source:
      'Breitkopf & Härtel 1888, as typeset for the Mutopia Project (piece 931); fingering from Thirty-Two Sonatinas and Rondos, G. Schirmer’s Library Vol. 693, ed. Richard Kleinmichel (New York, 1902; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=931',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '2718f11a',
      bars: { right: 25, left: 20, both: 25 },
      notes: { play: 293, skip: 146 },
      keys: [33, 88],
    },
  },
  {
    id: 'bach-prelude-in-c',
    level: 5,
    composer: 'Johann Sebastian Bach',
    work: 'The Well-Tempered Clavier I, Prelude in C major, BWV 846',
    source:
      'The Open Well-Tempered Clavier score (MuseScore upload by OpenGoldberg), via PDMX; fingering from Das Wohltemperirte Klavier I, C. F. Peters (plate 2635), ed. Carl Czerny & F. A. Roitzsch (Sibley Music Library)',
    sourceUrl: 'https://musescore.com/user/9836/scores/719631',
    encoder: 'OpenGoldberg (Open WTC); Czerny & Roitzsch fingering added by the dacapo project',
    licence: 'CC0 1.0; PDMX dataset CC BY 4.0',
    facts: {
      checksum: 'aaa8934c',
      bars: { right: 35, left: 35, both: 35 },
      notes: { play: 549, skip: 549 },
      keys: [36, 81],
    },
  },
  {
    id: 'petzold-minuet-in-g-minor',
    level: 1,
    composer: 'Christian Petzold (attr.)',
    work: 'Minuet in G minor, BWV Anh. 115',
    source:
      'Bach-Gesellschaft, as typeset for the Mutopia Project (piece 76); fingering from First Lessons in Bach, Book I, ed. Walter Carroll (Edward Schuberth & Co., c. 1911; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=76',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '1bd02b28',
      bars: { right: 32, left: 32, both: 32 },
      notes: { play: 398, skip: 199 },
      keys: [43, 82],
    },
  },
  {
    id: 'bach-musette-in-d',
    level: 2,
    composer: 'Johann Sebastian Bach (attr.)',
    work: 'Musette in D major, BWV Anh. 126',
    source:
      'Bach-Gesellschaft, as typeset for the Mutopia Project (piece 79); fingering from First Lessons in Bach, Book I, ed. Walter Carroll (Edward Schuberth & Co., c. 1911; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=79',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '57131154',
      bars: { right: 20, left: 20, both: 20 },
      notes: { play: 342, skip: 171 },
      keys: [38, 81],
    },
  },
  {
    id: 'burgmuller-candeur',
    level: 2,
    composer: 'Friedrich Burgmüller',
    work: '25 Études faciles et progressives, Op. 100 No. 1: La Candeur',
    source:
      'Collection Litolff, as typeset for the Mutopia Project (piece 202); fingering from G. Schirmer’s Library Vol. 500, ed. Louis Oesterle (New York, 1903; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=202',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '77bc647c',
      bars: { right: 23, left: 22, both: 23 },
      notes: { play: 408, skip: 235 },
      keys: [47, 84],
    },
  },
  {
    id: 'tchaikovsky-old-french-song',
    level: 2,
    composer: 'Pyotr Ilyich Tchaikovsky',
    work: 'Album for the Young, Op. 39 No. 16: Old French Song',
    source: 'Schirmer (1904), as typeset for the Mutopia Project (piece 2080)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2080',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'f8a3c552',
      bars: { right: 33, left: 32, both: 33 },
      notes: { play: 188, skip: 188 },
      keys: [43, 77],
    },
  },
  {
    id: 'tchaikovsky-morning-prayer',
    level: 3,
    composer: 'Pyotr Ilyich Tchaikovsky',
    work: 'Album for the Young, Op. 39 No. 1: Morning Prayer',
    source:
      'G. Schirmer’s Library Vol. 816 (1904), edited and fingered by Adolf Ruthardt, as typeset for the Mutopia Project (piece 2032)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2032',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '9e16a928',
      bars: { right: 24, left: 24, both: 24 },
      notes: { play: 246, skip: 246 },
      keys: [42, 79],
    },
  },
  {
    id: 'chopin-prelude-in-c-minor',
    level: 4,
    composer: 'Frédéric Chopin',
    work: 'Prelude in C minor, Op. 28 No. 20',
    source:
      'Edition Peters, as typeset for the Mutopia Project (piece 472); fingering from Préludes & rondos, ed. Claude Debussy (A. Durand & Fils, Paris, 1915; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=472',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '842bdcd3',
      bars: { right: 13, left: 13, both: 13 },
      notes: { play: 286, skip: 286 },
      keys: [24, 75],
    },
  },
  {
    id: 'satie-gymnopedie-1',
    level: 4,
    composer: 'Erik Satie',
    work: 'Gymnopédie No. 1',
    source: 'Dover reprint of the original edition, as typeset for the Mutopia Project (piece 37)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=37',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'db34d100',
      bars: { right: 38, left: 47, both: 47 },
      notes: { play: 455, skip: 228 },
      keys: [33, 81],
    },
  },
  {
    id: 'burgmuller-la-pastorale',
    level: 2,
    composer: 'Friedrich Burgmüller',
    work: '25 Études faciles et progressives, Op. 100 No. 3: La Pastorale',
    source:
      'Collection Litolff, as typeset for the Mutopia Project (piece 218); fingering from G. Schirmer’s Library Vol. 500, ed. Louis Oesterle (New York, 1903; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=218',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '938ce2ae',
      bars: { right: 29, left: 27, both: 29 },
      notes: { play: 458, skip: 346 },
      keys: [43, 91],
    },
  },
  {
    id: 'chopin-prelude-in-a',
    level: 3,
    composer: 'Frédéric Chopin',
    work: 'Prelude in A major, Op. 28 No. 7',
    source:
      'Edition Peters, as typeset for the Mutopia Project (piece 470); fingering from Préludes & rondos, ed. Claude Debussy (A. Durand & Fils, Paris, 1915; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=470',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '26427367',
      bars: { right: 17, left: 16, both: 17 },
      notes: { play: 167, skip: 167 },
      keys: [33, 85],
    },
  },
  {
    id: 'grieg-arietta',
    level: 3,
    composer: 'Edvard Grieg',
    work: 'Lyric Pieces, Book I, Op. 12 No. 1: Arietta',
    source:
      'Lyrische Stückchen, Op. 12, Edition Peters No. 1269 (plate 8460, p. 3), edited and fingered by Adolf Ruthardt; Sibley Music Library scan',
    sourceUrl: 'https://hdl.handle.net/1802/22702',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '7ba04735',
      bars: { right: 23, left: 23, both: 23 },
      notes: { play: 256, skip: 256 },
      keys: [39, 79],
    },
  },
  {
    id: 'chopin-prelude-in-e-minor',
    level: 4,
    composer: 'Frédéric Chopin',
    work: 'Prelude in E minor, Op. 28 No. 4',
    source:
      'Edition Peters (1879), as typeset for the Mutopia Project (piece 468); fingering from Préludes & rondos, ed. Claude Debussy (A. Durand & Fils, Paris, 1915; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=468',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'bafb8c8e',
      bars: { right: 26, left: 25, both: 26 },
      notes: { play: 598, skip: 598 },
      keys: [28, 84],
    },
  },
  {
    id: 'bach-invention-in-d-minor',
    level: 4,
    composer: 'Johann Sebastian Bach',
    work: 'Two-Part Invention No. 4 in D minor, BWV 775',
    source:
      'Bach-Gesellschaft, as typeset for the Mutopia Project (piece 67); fingering from Fifteen Two-Voice Inventions, ed. Ebenezer Prout (Oliver Ditson Edition No. 231, Boston, 1908; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=67',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: 'f2dfdb3e',
      bars: { right: 50, left: 46, both: 52 },
      notes: { play: 443, skip: 443 },
      keys: [36, 82],
    },
  },
  {
    id: 'mendelssohn-venetian-boat-song',
    level: 5,
    composer: 'Felix Mendelssohn',
    work: 'Songs Without Words, Op. 30 No. 6: Venetianisches Gondellied',
    source:
      'Breitkopf & Härtel (1874–1877), as typeset for the Mutopia Project (piece 1741); fingering from Songs Without Words, ed. Percy Goetschius (Oliver Ditson Edition No. 98, Boston, 1906; Sibley Music Library)',
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1741',
    encoder: 'dacapo project',
    licence: 'Public-domain work; encoding MIT',
    facts: {
      checksum: '08840668',
      bars: { right: 46, left: 56, both: 56 },
      notes: { play: 817, skip: 575 },
      keys: [33, 88],
    },
  },
  {
    id: 'trad-twinkle-twinkle',
    level: 0,
    composer: 'Traditional (French air)',
    work: 'Twinkle, Twinkle, Little Star (Ah ! vous dirai-je, maman)',
    source:
      'Franklin Square Song Collection (Harper & Brothers, 1881), p. 95; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/franklinsquares04mccagoog/page/n99/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: 'eeb5c6ad',
      bars: { right: 24, left: 0, both: 24 },
      notes: { play: 42, skip: 42 },
      keys: [67, 76],
    },
  },
  {
    id: 'trad-frere-jacques',
    level: 0,
    composer: 'Traditional (French)',
    work: 'Frère Jacques (a round), first voice',
    source:
      'J.-B. Weckerlin, Chansons et rondes enfantines (Garnier frères, 1885), p. 85; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/chansonsetronde00weck/page/n102/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: '778fec8a',
      bars: { right: 20, left: 0, both: 20 },
      notes: { play: 44, skip: 44 },
      keys: [60, 77],
    },
  },
  {
    id: 'lyte-row-your-boat',
    level: 1,
    composer: 'E. O. Lyte',
    work: 'Row Your Boat (a round)',
    source:
      'Franklin Square Song Collection (Harper & Brothers, 1881), p. 69; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/franklinsquares04mccagoog/page/n73/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: 'f8cdf8f2',
      bars: { right: 8, left: 0, both: 8 },
      notes: { play: 27, skip: 27 },
      keys: [62, 74],
    },
  },
  {
    id: 'trad-amazing-grace',
    level: 1,
    composer: 'Traditional (American hymn tune)',
    work: 'Amazing Grace (the tune New Britain; words by John Newton)',
    source:
      'Coronation Hymns, ed. E. O. Excell (1910), No. 282, the soprano line; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/coronationhymns0000eoex_f0r6/page/n281/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: '45518e37',
      bars: { right: 15, left: 0, both: 15 },
      notes: { play: 35, skip: 35 },
      keys: [62, 74],
    },
  },
  {
    id: 'pierpont-jingle-bells',
    level: 1,
    composer: 'James Lord Pierpont',
    work: 'Jingle Bells (One Horse Open Sleigh): first verse and chorus',
    source:
      'Heart Songs Dear to the American People (Chapple, 1909), pp. 148–149, transposed from A♭ to G major; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/heartsongsdearto00chap/page/n163/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: '19fc9bb3',
      bars: { right: 16, left: 0, both: 16 },
      notes: { play: 98, skip: 98 },
      keys: [62, 76],
    },
  },
  {
    id: 'foster-oh-susanna',
    level: 2,
    composer: 'Stephen Foster',
    work: 'Oh! Susanna: verse and chorus',
    source:
      'Heart Songs Dear to the American People (Chapple, 1909), pp. 172–173; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/heartsongsdearto00chap/page/n187/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: 'f1e65c83',
      bars: { right: 25, left: 0, both: 25 },
      notes: { play: 110, skip: 85 },
      keys: [67, 76],
    },
  },
  {
    id: 'trad-auld-lang-syne',
    level: 2,
    composer: 'Traditional (Scottish)',
    work: 'Auld Lang Syne: verse and chorus',
    source:
      'Franklin Square Song Collection (Harper & Brothers, 1881), p. 104; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/franklinsquares04mccagoog/page/n108/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: '1fc67ba5',
      bars: { right: 18, left: 0, both: 18 },
      notes: { play: 84, skip: 56 },
      keys: [62, 76],
    },
  },
  {
    id: 'trad-swing-low',
    level: 2,
    composer: 'Traditional (African American spiritual)',
    work: 'Swing Low, Sweet Chariot: refrain, verse and refrain',
    source:
      'Heart Songs Dear to the American People (Chapple, 1909), p. 251, the soprano line; chord symbols by the dacapo project',
    sourceUrl: 'https://archive.org/details/heartsongsdearto00chap/page/n272/',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: 'ec992a8e',
      bars: { right: 24, left: 0, both: 24 },
      notes: { play: 100, skip: 100 },
      keys: [60, 74],
    },
  },
  {
    id: 'trad-god-rest-ye-merry',
    level: 2,
    composer: 'Traditional (English carol)',
    work: 'God Rest You Merry, Gentlemen',
    source:
      'Christmas Carols, New and Old, First Series, ed. H. R. Bramley & John Stainer (Novello, Ewer & Co., 1884), No. 1, p. 2, the soprano line (Sibley Music Library); chord symbols by the dacapo project',
    sourceUrl: 'https://hdl.handle.net/1802/17609',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: '712044d6',
      bars: { right: 20, left: 0, both: 20 },
      notes: { play: 67, skip: 67 },
      keys: [62, 76],
    },
  },
  {
    id: 'trad-greensleeves',
    level: 3,
    composer: 'Traditional (English)',
    work: 'Greensleeves (“What Child Is This?”)',
    source:
      'Christmas Carols, New and Old, First Series, ed. H. R. Bramley & John Stainer (Novello, Ewer & Co., 1884), No. 14, pp. 32–33, soprano line transposed from E minor to G minor (Sibley Music Library); chord symbols by the dacapo project',
    sourceUrl: 'https://hdl.handle.net/1802/17609',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: 'f920cd16',
      bars: { right: 17, left: 0, both: 17 },
      notes: { play: 71, skip: 71 },
      keys: [62, 77],
    },
  },
  {
    id: 'trad-all-through-the-night',
    level: 4,
    composer: 'Traditional (Welsh air)',
    work: 'All Through the Night (Ar Hyd y Nos)',
    source:
      'All Through the Night (Welsh Air), arr. Peter Christian Lutkin (The H. W. Gray Co., Modern Series No. 50, 1914), pp. 1–3, solo voice line (Sibley Music Library); chord symbols by the dacapo project',
    sourceUrl: 'https://hdl.handle.net/1802/22011',
    encoder: 'dacapo project',
    licence: 'Public-domain melody; chord symbols and encoding MIT',
    leadSheet: true,
    facts: {
      checksum: 'f7bfd8d0',
      bars: { right: 16, left: 0, both: 16 },
      notes: { play: 52, skip: 52 },
      keys: [62, 76],
    },
  },
];

const FILES = import.meta.glob<string>('./*.musicxml', { query: '?raw', import: 'default' });

export function isBuiltInId(id: string): id is BuiltInId {
  return (BUILT_IN_IDS as readonly string[]).includes(id);
}

export function builtInPiece(id: string): BuiltInPiece | undefined {
  return BUILT_IN.find((p) => p.id === id);
}

/** The MusicXML of a built-in piece. */
export function loadBuiltIn(id: BuiltInId): Promise<string> {
  const load = FILES[`./${id}.musicxml`];
  if (!load) return Promise.reject(new Error(`No file for built-in piece ${id}`));
  return load();
}
