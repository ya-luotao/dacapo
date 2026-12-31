// @vitest-environment jsdom
import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import {
  decodeXml,
  musicXmlFromBytes,
  parseMusicXml,
  ScoreError,
  type ParseOptions,
} from './musicxml.ts';
import { performedNotes } from './playback.ts';
import { performanceOrder } from './repeats.ts';
import { buildSteps, TICKS_PER_QUARTER, type Score } from './score.ts';

const Q = TICKS_PER_QUARTER;
const domParse = (s: string) => new DOMParser().parseFromString(s, 'application/xml');

function parse(xml: string, options?: ParseOptions): Score {
  return parseMusicXml(domParse(xml), options);
}

/** One piano part; `measures` are the inner XML of each `<measure>`. */
function piano(measures: string[], attrs = '<divisions>2</divisions><staves>2</staves>'): string {
  const body = measures
    .map(
      (m, i) =>
        `<measure number="${i + 1}">${i === 0 ? `<attributes>${attrs}</attributes>` : ''}${m}</measure>`,
    )
    .join('');
  return `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${body}</part></score-partwise>`;
}

function note(pitch: string, duration: number, extra = ''): string {
  const [, step, alter, octave] = /^([A-G])(#|b)?(\d)$/.exec(pitch)!;
  const alterXml = alter ? `<alter>${alter === '#' ? 1 : -1}</alter>` : '';
  return `<note>${extra.includes('<chord/>') ? '<chord/>' : ''}<pitch><step>${step}</step>${alterXml}<octave>${octave}</octave></pitch><duration>${duration}</duration>${extra.replace('<chord/>', '')}</note>`;
}

const hide = (el: string) => el.replace('<note>', '<note print-object="no">');

/** Several parts, each `[name, staves, measure XML]`, one measure each. */
function score(parts: [name: string, staves: number, body: string, extra?: string][]): string {
  const list = parts
    .map(
      ([name, , , extra], i) =>
        `<score-part id="P${i + 1}"><part-name>${name}</part-name>${extra ?? ''}</score-part>`,
    )
    .join('');
  const body = parts
    .map(
      ([, staves, m], i) =>
        `<part id="P${i + 1}"><measure number="1"><attributes><divisions>1</divisions><staves>${staves}</staves></attributes>${m}</measure></part>`,
    )
    .join('');
  return `<score-partwise><part-list>${list}</part-list>${body}</score-partwise>`;
}

const midis = (s: Score, hands: 'right' | 'left' | 'both' = 'both') =>
  buildSteps(s, hands).map((step) => step.midis);

describe('parseMusicXml', () => {
  it('reads double bars and rehearsal marks, where phrases of a memorised piece begin (P7)', () => {
    const whole = note('C4', 8);
    const s = parse(
      piano(
        [
          whole,
          whole + '<barline location="right"><bar-style>light-light</bar-style></barline>',
          '<direction><direction-type><rehearsal>B</rehearsal></direction-type></direction>' +
            whole,
          whole,
          '<barline location="left"><bar-style>heavy-light</bar-style></barline>' + whole,
          whole + '<barline location="right"><bar-style>light-heavy</bar-style></barline>',
        ],
        '<divisions>2</divisions>',
      ),
    );
    expect(s.measures.map((m) => [m.doubleBar ?? false, m.rehearsal ?? ''])).toEqual([
      [false, ''],
      [true, ''],
      [false, 'B'],
      [true, ''],
      [false, ''],
      [true, ''],
    ]);
    expect('doubleBar' in s.measures[0]!).toBe(false);
  });

  it('reads onsets in ticks, chords, and staves as hands', () => {
    const s = parse(
      piano([
        note('C5', 2, '<staff>1</staff>') +
          note('D5', 2, '<staff>1</staff>') +
          `<backup><duration>4</duration></backup>` +
          note('C3', 4, '<staff>2</staff>') +
          note('E3', 4, '<chord/><staff>2</staff>') +
          note('G3', 4, '<chord/><staff>2</staff>'),
      ]),
    );
    expect(s.measures).toHaveLength(1);
    expect(s.measures[0]).toMatchObject({ start: 0, duration: 2 * Q, beats: 4, beatType: 4 });
    expect(s.notes.map((n) => [n.onset, n.midi, n.hand])).toEqual([
      [0, 72, 'right'],
      [0, 48, 'left'],
      [0, 52, 'left'],
      [0, 55, 'left'],
      [Q, 74, 'right'],
    ]);
    expect(midis(s)).toEqual([[48, 52, 55, 72], [74]]);
    expect(midis(s, 'right')).toEqual([[72], [74]]);
    expect(midis(s, 'left')).toEqual([[48, 52, 55]]);
    expect(s.parts).toEqual([
      { index: 0, id: 'P1', name: 'Piano', instrument: '', program: null, staves: 2 },
    ]);
  });

  it('keeps voices apart with backup and forward', () => {
    const s = parse(
      piano([
        note('E5', 4, '<voice>1</voice><staff>1</staff>') +
          `<backup><duration>4</duration></backup>` +
          `<forward><duration>2</duration><voice>2</voice><staff>1</staff></forward>` +
          note('C5', 2, '<voice>2</voice><staff>1</staff>'),
      ]),
    );
    expect(s.notes.map((n) => [n.onset, n.midi, n.voice])).toEqual([
      [0, 76, '1'],
      [Q, 72, '2'],
    ]);
  });

  it('does not ask for a tied continuation again, but reports it as held', () => {
    const s = parse(
      piano([
        note('G4', 8, '<tie type="start"/><staff>1</staff>'),
        note('G4', 4, '<tie type="stop"/><staff>1</staff>') +
          note('B4', 4, '<chord/><staff>1</staff>') +
          note('A4', 4, '<staff>1</staff>'),
      ]),
    );
    const steps = buildSteps(s, 'right');
    expect(steps.map((step) => step.midis)).toEqual([[67], [71], [69]]);
    expect(steps[1]!.heldIds).toHaveLength(1);
    expect(s.notes.filter((n) => n.tieStop)).toHaveLength(1);
  });

  it('accepts ties written only as <tied> notations', () => {
    const s = parse(
      piano([
        note('G4', 8, '<staff>1</staff><notations><tied type="start"/></notations>'),
        note('G4', 8, '<staff>1</staff><notations><tied type="stop"/></notations>'),
      ]),
    );
    expect(midis(s)).toEqual([[67]]);
  });

  it('follows a tie into another voice of its staff', async () => {
    const tied = (type: string, voice: number, staff = 1) =>
      `<tie type="${type}"/><voice>${voice}</voice><staff>${staff}</staff>`;
    const back = (duration: number) => `<backup><duration>${duration}</duration></backup>`;
    const upper = (duration: number) => note('C5', duration, '<voice>1</voice><staff>1</staff>');
    // As Schumann's "Auf einer Burg" ends: the middle voice goes on in the chord of the upper one.
    const across = parse(
      piano([
        upper(8) + back(8) + note('G4', 8, tied('start', 2)),
        note('G4', 4, tied('stop', 1)) + note('G4', 4, '<voice>1</voice><staff>1</staff>'),
      ]),
    );
    expect(midis(across)).toEqual([[67, 72], [67]]);
    expect(across.warnings).toEqual([]);
    expect(across.reread).toBe(true);
    // Within a bar the voice it comes from may be written after the one it goes to.
    const later = parse(
      piano([
        upper(4) + note('G4', 4, tied('stop', 1)) + back(8) + note('G4', 4, tied('start', 2)),
      ]),
    );
    expect(midis(later)).toEqual([[67, 72]]);
    // Even in the same voice when XML order puts the stop before the start via forward/backup;
    // the earlier XML-order parser asked for it again, so the checksum must update (`reread`).
    const reordered = parse(
      piano([
        '<forward><duration>4</duration></forward>' +
          note('G4', 4, tied('stop', 1)) +
          back(8) +
          note('G4', 4, tied('start', 1)),
        note('C5', 4, '<voice>1</voice><staff>1</staff>'),
      ]),
    );
    expect(midis(reordered)).toEqual([[67], [72]]);
    expect(reordered.warnings).toEqual([]);
    expect(reordered.reread).toBe(true);
    // The notes of a broken chord are held into the chord written after it.
    const broken = parse(
      piano([
        note('C4', 2, tied('start', 1)) +
          note('E4', 2, tied('start', 1)) +
          note('C4', 4, tied('stop', 1)) +
          note('E4', 4, `<chord/>${tied('stop', 1)}`) +
          note('G4', 4, '<chord/><voice>1</voice><staff>1</staff>'),
      ]),
    );
    expect(midis(broken)).toEqual([[60], [64], [67]]);
    expect(broken.reread).toBeUndefined();
    // Not where the notes do not meet, nor in the other hand's staff.
    for (const [until, staff] of [
      [2, 1],
      [4, 2],
    ] as const) {
      const apart = parse(
        piano([
          upper(4) +
            note('G4', 4, tied('stop', 1)) +
            back(8) +
            note('G4', until, tied('start', 5, staff)),
        ]),
      );
      expect(midis(apart)).toEqual([[67, 72], [67]]);
      expect(apart.warnings).toEqual(['tie-mismatch']);
    }
    // One tie start is consumed once: a cross-voice match also closes the original voice's tie,
    // and two tie stops at the same onset cannot share a single tie start.
    const consumed = parse(
      piano([
        note('G4', 2, tied('start', 1)) +
          note('G4', 2, tied('stop', 2)) +
          note('G4', 2, tied('stop', 1)),
      ]),
    );
    expect(midis(consumed)).toEqual([[67], [67]]);
    expect(consumed.warnings).toEqual(['tie-mismatch']);
    const duplicate = parse(
      piano([
        note('G4', 2, tied('start', 1)) +
          note('G4', 2, tied('stop', 2)) +
          back(2) +
          note('G4', 2, tied('stop', 3)),
      ]),
    );
    expect(midis(duplicate)).toEqual([[67], [67]]);
    expect(duplicate.warnings).toEqual(['tie-mismatch']);
    // A cross-voice tie in an unpractised accompaniment part is held, without moving the piano's
    // checksum.
    const { pieceChecksum } = await import('./pieceRecords.ts');
    const accompaniment = parse(
      score([
        ['Piano', 2, note('C5', 4, '<staff>1</staff>') + note('C3', 4, '<staff>2</staff>')],
        ['Violin', 1, note('G4', 2, tied('start', 1)) + note('G4', 2, tied('stop', 2))],
      ]),
    );
    const sameVoiceAccompaniment = parse(
      score([
        ['Piano', 2, note('C5', 4, '<staff>1</staff>') + note('C3', 4, '<staff>2</staff>')],
        ['Violin', 1, note('G4', 2, tied('start', 1)) + note('G4', 2, tied('stop', 1))],
      ]),
    );
    expect(accompaniment.warnings).toEqual([]);
    expect(accompaniment.notes.filter((n) => n.tieStop)).toHaveLength(1);
    expect(accompaniment.reread).toBeUndefined();
    expect(pieceChecksum(accompaniment)).toBe(pieceChecksum(sameVoiceAccompaniment));
  });

  it('follows a tie into the first and the second ending', () => {
    const start = '<tie type="start"/>';
    const stop = '<tie type="stop"/>';
    const left = (n: number) =>
      `<barline location="left"><ending number="${n}" type="start"/></barline>`;
    const right = (n: number, repeat = '') =>
      `<barline location="right"><ending number="${n}" type="stop"/>${repeat}</barline>`;
    const ending = (n: number, body: string, repeat = '') => left(n) + body + right(n, repeat);
    const s = parse(
      piano([
        note('A4', 4) + note('G4', 4, start),
        ending(1, note('G4', 4, stop) + note('B4', 4), '<repeat direction="backward"/>'),
        ending(2, note('G4', 8, stop)),
        note('G4', 8, stop),
      ]),
    );
    // The bar after the endings holds nothing: its tie comes from no note.
    expect(midis(s)).toEqual([[69], [67], [71], [69], [67], [67]]);
    expect(s.warnings).toEqual(['tie-mismatch']);

    // Later bars of a multi-bar ending do not look back before the first ending, even when the
    // first ending did not consume the pre-volta tie.
    const multiBar = parse(
      piano([
        note('A4', 4) + note('G4', 4, start),
        left(1) + note('G4', 4, stop) + note('B4', 4),
        note('G4', 8, stop) + right(1, '<repeat direction="backward"/>'),
        left(2) + note('G4', 4, stop) + note('C5', 4),
        note('G4', 8, stop) + right(2),
      ]),
    );
    expect(midis(multiBar)).toEqual([[69], [67], [71], [67], [69], [67], [72], [67]]);
    expect(multiBar.warnings).toEqual(['tie-mismatch']);
    expect(multiBar.reread).toBe(true);

    const untouchedMultiBar = parse(
      piano([
        note('A4', 4) + note('G4', 4, start),
        ending(1, note('A4', 8), '<repeat direction="backward"/>'),
        left(2) + note('C5', 8),
        note('G4', 8, stop) + right(2),
      ]),
    );
    expect(midis(untouchedMultiBar)).toEqual([[69], [67], [69], [69], [67], [72], [67]]);
    expect(untouchedMultiBar.warnings).toEqual(['tie-mismatch']);
    expect(untouchedMultiBar.reread).toBe(true);

    // A tie ending the first ending never crosses into the start of the second (same or other voice).
    // In the same voice, the earlier parser held it, so the piece gets a new checksum (`reread`).
    for (const [voice, reread] of [
      [1, true],
      [2, undefined],
    ] as const) {
      const crossEnding = parse(
        piano([
          note('A4', 8),
          ending(
            1,
            note('A4', 4) + note('G4', 4, `${start}<voice>${voice}</voice>`),
            '<repeat direction="backward"/>',
          ),
          ending(2, note('G4', 8, `${stop}<voice>1</voice>`)),
        ]),
      );
      expect(midis(crossEnding)).toEqual([[69], [69], [67], [69], [67]]);
      expect(crossEnding.warnings).toEqual(['tie-mismatch']);
      expect(crossEnding.reread).toBe(reread);
    }
  });

  it('plays a tie that ends on a note it did not start from, with a warning', () => {
    const s = parse(piano([note('G4', 4, '<tie type="stop"/><staff>1</staff>')]));
    expect(midis(s)).toEqual([[67]]);
    expect(s.warnings).toContain('tie-mismatch');
  });

  it('reads the printed finger, not an alternative or a substitution', () => {
    const fingering = (...marks: string[]) =>
      `<staff>1</staff><notations><technical>${marks.join('')}</technical></notations>`;
    const s = parse(
      piano([
        note('C5', 1, fingering('<fingering>1</fingering>')) +
          note(
            'D5',
            1,
            fingering('<fingering alternate="yes">4</fingering><fingering>2</fingering>'),
          ) +
          note('E5', 1, fingering('<fingering>3-1</fingering>')) +
          note('F5', 1, fingering('<fingering substitution="yes">2</fingering>')) +
          note('G5', 1, '<staff>1</staff>') +
          note('A5', 1, fingering('<fingering>x</fingering>')) +
          note(
            'B5',
            1,
            '<staff>1</staff><notations><slur type="start"/></notations>' +
              '<notations><technical><fingering>5</fingering></technical></notations>',
          ),
      ]),
    );
    // A note may carry several <notations>; the fingering can be in any of them.
    expect(s.notes.map((n) => n.finger)).toEqual([1, 2, 3, null, null, null, 5]);
  });

  it('keeps grace notes off the steps, skips rests and cue notes without losing time', () => {
    const s = parse(
      piano([
        `<note><grace/><pitch><step>B</step><octave>4</octave></pitch><staff>1</staff></note>` +
          `<note><rest/><duration>2</duration><staff>1</staff></note>` +
          `<note><cue/><pitch><step>D</step><octave>5</octave></pitch><duration>2</duration><staff>1</staff></note>` +
          note(
            'A4',
            4,
            '<staff>1</staff><notations><ornaments><trill-mark/></ornaments></notations>',
          ),
      ]),
    );
    expect(s.notes.map((n) => [n.onset, n.midi])).toEqual([[2 * Q, 69]]);
    expect(midis(s)).toEqual([[69]]);
    // Grace notes and ornaments are kept (docs/EXPRESSION.md): no warning.
    expect(s.warnings).toEqual([]);
    expect(s.notes[0]!.graces).toEqual([
      {
        id: 'g0.0.0',
        midi: 71,
        pitch: { step: 'B', alter: 0, octave: 4 },
        slash: false,
        chord: false,
      },
    ]);
    expect(s.notes[0]!.ornaments).toEqual([{ kind: 'trill', upper: 71, lower: 67 }]);
  });

  it('leaves out notes the score does not show, without losing their time', () => {
    // MuseScore scores often spell a trill out in hidden notes, for the playback alone.
    const slur = (type: string) => `<notations><slur type="${type}" number="1"/></notations>`;
    const s = parse(
      piano([
        note('G5', 2, '<voice>1</voice><staff>1</staff>') +
          note(
            'F5',
            2,
            '<voice>1</voice><staff>1</staff><notations><ornaments><trill-mark/></ornaments></notations>',
          ) +
          note('E5', 4, `<voice>1</voice><staff>1</staff>${slur('start')}`) +
          '<backup><duration>6</duration></backup>' +
          hide(
            '<note><grace/><pitch><step>A</step><octave>5</octave></pitch><voice>2</voice><staff>1</staff></note>',
          ) +
          hide(note('G5', 1, `<voice>2</voice><staff>1</staff>${slur('stop')}`)) +
          hide(note('F5', 1, '<voice>2</voice><staff>1</staff>')) +
          note('C5', 4, '<voice>2</voice><staff>1</staff>'),
      ]),
    );
    expect(s.notes.map((n) => [n.onset, n.midi])).toEqual([
      [0, 79],
      [Q, 77],
      [2 * Q, 72],
      [2 * Q, 76],
    ]);
    expect(midis(s)).toEqual([[79], [77], [72, 76]]);
    expect(s.measures[0]!.duration).toBe(4 * Q);
    expect(s.notes[1]!.ornaments).toHaveLength(1);
    expect(s.notes.every((n) => !n.graces)).toBe(true);
    expect(s.markings.slurs).toEqual([]);
    expect(s.warnings).toEqual([]);
  });

  it('gives a slur on the hidden copy of a shown note to the note shown', () => {
    // As in a Clair de lune: a second voice repeats a note of the first, hidden, to carry a slur.
    const slur = (type: string) => `<notations><slur type="${type}" number="1"/></notations>`;
    const s = parse(
      piano([
        note('E5', 4, '<voice>1</voice>') +
          note('C5', 4, '<voice>1</voice>') +
          '<backup><duration>8</duration></backup>' +
          hide(note('E5', 4, `<voice>2</voice>${slur('start')}`)) +
          note('A4', 4, `<voice>2</voice>${slur('stop')}`),
      ]),
    );
    expect(s.markings.slurs).toMatchObject([{ from: 'n0.0.0', to: 'n0.0.3' }]);
  });

  it('does not ask again for a note tied to the hidden copy of a shown one', () => {
    const copy = parse(
      piano([
        note('F4', 4, '<voice>1</voice>') +
          '<backup><duration>4</duration></backup>' +
          hide(note('F4', 4, '<tie type="start"/><voice>2</voice>')) +
          note('F4', 4, '<tie type="stop"/><voice>2</voice>'),
      ]),
    );
    expect(midis(copy)).toEqual([[65]]);
    expect(copy.warnings).toEqual([]);
    // Even when the shown note has a longer duration than the hidden copy carrying the tie.
    const differentDuration = parse(
      piano([
        note('F4', 8, '<voice>1</voice>') +
          '<backup><duration>8</duration></backup>' +
          hide(note('F4', 4, '<tie type="start"/><voice>2</voice>')) +
          note('F4', 4, '<tie type="stop"/><voice>2</voice>'),
      ]),
    );
    expect(midis(differentDuration)).toEqual([[65]]);
    expect(differentDuration.warnings).toEqual([]);
  });

  it('lets no tie begin, pass or end on a hidden note that is the copy of none', () => {
    const tied = (type: string) => `<tie type="${type}"/>`;
    const fromHidden = parse(
      piano([
        hide(note('C4', 2, tied('start'))) +
          note('C4', 2, tied('stop') + tied('start')) +
          note('C4', 2, tied('stop')),
      ]),
    );
    expect(midis(fromHidden)).toEqual([[60]]);
    expect(fromHidden.warnings).toEqual(['tie-mismatch']);
  });

  it('holds a note whose tie ends on its hidden copy, and sounds it to the end', () => {
    const s = parse(
      piano([
        note('F4', 8, '<tie type="start"/><voice>1</voice>'),
        hide(note('F4', 8, '<tie type="stop"/><tie type="start"/><voice>1</voice>')) +
          '<backup><duration>8</duration></backup>' +
          note('F4', 8, '<voice>2</voice>'),
        note('F4', 8, '<tie type="stop"/><voice>1</voice>'),
      ]),
    );
    expect(midis(s)).toEqual([[65]]);
    expect(s.warnings).toEqual([]);
    const played = performedNotes(s, performanceOrder(s.measures), () => true);
    expect(played.map((n) => [n.on, n.off])).toEqual([[0, 12 * Q]]);
  });

  it('gives the grace notes of a hidden note to the note shown, never to a later one', () => {
    const bar = (shown: string) =>
      piano([
        `${shown}<backup><duration>4</duration></backup>` +
          '<note><grace/><pitch><step>D</step><octave>5</octave></pitch><voice>2</voice></note>' +
          hide(note('E5', 4, '<voice>2</voice>')) +
          note('C4', 4, '<voice>2</voice>'),
      ]);
    const graced = (xml: string) =>
      parse(xml)
        .notes.filter((n) => n.graces)
        .map((n) => [n.midi, n.graces!.map((g) => g.midi)]);
    expect(graced(bar(note('E5', 4, '<voice>1</voice>')))).toEqual([[76, [74]]]);
    expect(graced(bar(note('G5', 4, '<voice>1</voice>')))).toEqual([]);
  });

  it('converts durations when divisions change, and handles triplets', () => {
    const s = parse(
      piano(
        [
          note('C4', 1) + note('D4', 1) + note('E4', 1) + note('F4', 9),
          `<attributes><divisions>1</divisions></attributes>` + note('G4', 4),
        ],
        '<divisions>3</divisions>',
      ),
    );
    // Three divisions per quarter: triplet eighths are a third of a quarter each.
    expect(s.notes.map((n) => n.onset)).toEqual([0, Q / 3, (2 * Q) / 3, Q, 4 * Q]);
    expect(s.measures[1]!.start).toBe(4 * Q);
    expect(s.warnings).toEqual([]);
  });

  it('rounds durations finer than the tick resolution, with a warning', () => {
    const s = parse(piano([note('C4', 1) + note('D4', 1)], '<divisions>7</divisions>'));
    expect(s.notes.map((n) => n.onset)).toEqual([0, Math.round(Q / 7)]);
    expect(s.warnings).toContain('finer-than-ticks');
  });

  it('lets the longest part decide the length of a measure', () => {
    const s = parse(
      score([
        ['Piano', 2, note('C5', 2, '<staff>1</staff>')],
        ['Violin', 1, note('G4', 4)],
      ]),
    );
    expect(s.measures[0]!.duration).toBe(4 * Q);
  });

  it('applies <transpose> to reach sounding pitch', () => {
    const s = parse(
      piano(
        [note('C4', 4)],
        '<divisions>1</divisions><transpose><chromatic>-2</chromatic></transpose>',
      ),
    );
    expect(s.notes[0]!.midi).toBe(58);
  });

  it('reads metadata and tempo', () => {
    const xml = piano([
      `<direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>96</per-minute></metronome></direction-type><sound tempo="96"/></direction>` +
        note('C4', 2),
    ]).replace(
      '<part-list>',
      '<work><work-title>Piece</work-title></work><identification><creator type="composer">Someone</creator></identification><part-list>',
    );
    expect(parse(xml)).toMatchObject({
      title: 'Piece',
      composer: 'Someone',
      tempos: [{ tick: 0, bpm: 96 }],
    });
    // A song from a collection: the movement title names it.
    const song = xml.replace(
      '<identification>',
      '<movement-title>Volkslied</movement-title><identification>',
    );
    expect(parse(song).title).toBe('Volkslied');
  });

  it('rejects what it cannot read', () => {
    const kind = (xml: string) => {
      try {
        parse(xml);
      } catch (error) {
        return error instanceof ScoreError ? error.kind : 'other';
      }
      return 'parsed';
    };
    expect(kind('<score-timewise/>')).toBe('timewise');
    expect(kind('<html/>')).toBe('not-musicxml');
    expect(kind('<score-partwise><part')).toBe('not-xml');
    expect(kind('<score-partwise><part-list/></score-partwise>')).toBe('no-parts');
  });

  it('ends a volta whose own end is missing at the next |:', () => {
    // As in a published Für Elise: the second ending is never closed, and the next section begins
    // in the bar after it, with endings of its own.
    const whole = note('C4', 8);
    const left = (inner: string) => `<barline location="left">${inner}</barline>`;
    const right = (inner: string) => `<barline location="right">${inner}</barline>`;
    const back = '<repeat direction="backward"/>';
    const volta = (n: number, type: string) => `<ending number="${n}" type="${type}"/>`;
    const s = parse(
      piano(
        [
          whole,
          left(volta(1, 'start')) + whole + right(volta(1, 'stop') + back),
          left(volta(2, 'start')) + whole,
          left('<repeat direction="forward"/>') + whole,
          left(volta(1, 'start')) + whole + right(volta(1, 'stop') + back),
          left(volta(2, 'start')) + whole + right(volta(2, 'discontinue')),
          whole,
        ],
        '<divisions>2</divisions>',
      ),
    );
    expect(s.measures.map((m) => m.repeat.ending)).toEqual([[], [1], [2], [], [1], [2], []]);
    expect(performanceOrder(s.measures).map((p) => p.measure)).toEqual([0, 1, 0, 2, 3, 4, 3, 5, 6]);
    expect(s.reread).toBe(true);
  });

  it('warns about D.C./D.S. and reads the score as written', () => {
    const s = parse(piano([note('C4', 4) + `<sound dacapo="yes"/>`]));
    expect(s.measures[0]!.jumps).toEqual(['dacapo']);
    expect(s.warnings).toContain('jumps');
  });
});

describe('markings', () => {
  const staff = (n: number) => `<staff>${n}</staff>`;
  const grace = (pitch: string, extra = '') => {
    const [, step, octave] = /^([A-G])(\d)$/.exec(pitch)!;
    return `<note>${extra.includes('<chord/>') ? '<chord/>' : ''}<grace${extra.includes('slash') ? ' slash="yes"' : ''}/><pitch><step>${step}</step><octave>${octave}</octave></pitch>${extra.includes('voice2') ? '<voice>2</voice>' : ''}<staff>1</staff></note>`;
  };
  const direction = (types: string, extra = '') =>
    `<direction><direction-type>${types}</direction-type>${extra}</direction>`;
  const withKey = (fifths: number) =>
    `<divisions>2</divisions><key><fifths>${fifths}</fifths></key><staves>2</staves>`;

  it('attaches grace notes to the next note of their voice, across a barline, chords too', () => {
    const s = parse(
      piano([
        note('C5', 6, staff(1)) + grace('D5', 'slash') + grace('F5', 'slash <chord/>'),
        note('E5', 8, staff(1)),
      ]),
    );
    expect(s.notes.map((n) => n.midi)).toEqual([72, 76]);
    expect(s.notes[1]!.graces?.map((g) => [g.midi, g.slash, g.chord])).toEqual([
      [74, true, false],
      [77, true, true],
    ]);
    // Only the principal notes are steps.
    expect(midis(s)).toEqual([[72], [76]]);
  });

  it('keeps grace notes out of the checksum and the steps', async () => {
    const { pieceChecksum } = await import('./pieceRecords.ts');
    const plain = parse(piano([note('C5', 4, staff(1)) + note('D5', 4, staff(1))]));
    const marked = parse(
      piano([
        direction('<dynamics><p/></dynamics>', staff(1)) +
          note(
            'C5',
            4,
            `${staff(1)}<notations><slur type="start"/><articulations><staccato/></articulations></notations>`,
          ) +
          grace('E5', 'slash') +
          note(
            'D5',
            4,
            `${staff(1)}<notations><slur type="stop"/><ornaments><trill-mark/></ornaments><fermata/></notations>`,
          ),
      ]),
    );
    expect(pieceChecksum(marked)).toBe(pieceChecksum(plain));
    const shape = (x: Score) => buildSteps(x, 'both').map((st) => [st.tick, st.midis]);
    expect(shape(marked)).toEqual(shape(plain));
  });

  it('reads dynamics from directions and notations, at their offset and staff', () => {
    const s = parse(
      piano([
        direction('<dynamics><p/></dynamics>', staff(1)) +
          note('C5', 4, staff(1)) +
          direction('<dynamics><mf/></dynamics>', `<offset>1</offset>${staff(1)}`) +
          note('D5', 4, `${staff(1)}<notations><dynamics><sfz/></dynamics></notations>`) +
          '<backup><duration>8</duration></backup>' +
          direction('<dynamics><other-dynamics>molto</other-dynamics><pp/></dynamics>', staff(2)) +
          note('C3', 8, staff(2)),
      ]),
    );
    expect(s.markings.dynamics.map((d) => [d.tick, d.staff, d.dynamic])).toEqual([
      [0, 1, 'p'],
      [0, 2, 'pp'],
      [2 * Q, 1, 'sfz'],
      [2 * Q + Q / 2, 1, 'mf'],
    ]);
  });

  it('reads hairpins, and cresc./dim. words to their dashes or the next dynamic', () => {
    const s = parse(
      piano([
        direction('<wedge type="crescendo"/>', staff(1)) +
          note('C5', 4, staff(1)) +
          direction('<wedge type="stop"/>', staff(1)) +
          direction('<words>poco cresc.</words>', staff(1)) +
          note('D5', 4, staff(1)),
        direction('<dynamics><f/></dynamics>', staff(2)) +
          note('E5', 2, staff(1)) +
          direction('<dynamics><ff/></dynamics>', staff(1)) +
          direction('<words>dim.</words>') +
          direction('<dashes type="start"/>') +
          note('F5', 2, staff(1)) +
          direction('<dashes type="stop"/>') +
          note('G5', 4, staff(1)),
      ]),
    );
    expect(s.markings.hairpins.map((h) => [h.kind, h.written, h.tick, h.end.tick])).toEqual([
      ['crescendo', 'wedge', 0, 2 * Q],
      // The next dynamic on its own staff, not the one below it.
      ['crescendo', 'words', 2 * Q, 5 * Q],
      ['diminuendo', 'words', 5 * Q, 6 * Q],
    ]);
    expect(s.markings.hairpins[1]!.end.measure).toBe(1);
  });

  it('reads slurs by number and voice, never ties, and moves a grace note’s end to its note', () => {
    const slur = (type: string, n = 1) => `<slur type="${type}" number="${n}"/>`;
    const s = parse(
      piano([
        note('C5', 2, `<voice>1</voice>${staff(1)}<notations>${slur('start')}</notations>`) +
          note(
            'D5',
            2,
            `<voice>1</voice>${staff(1)}<tie type="start"/><notations><tied type="start"/></notations>`,
          ) +
          note(
            'D5',
            2,
            `<voice>1</voice>${staff(1)}<tie type="stop"/><notations><tied type="stop"/>${slur('stop')}${slur('start')}</notations>`,
          ) +
          grace('A4', 'slash').replace(
            '</staff>',
            `</staff><notations>${slur('stop')}</notations>`,
          ) +
          note('B4', 2, `<voice>1</voice>${staff(1)}`) +
          '<backup><duration>8</duration></backup>' +
          note('C3', 4, `<voice>5</voice>${staff(2)}<notations>${slur('start')}</notations>`) +
          note('D3', 4, `<voice>5</voice>${staff(2)}<notations>${slur('stop')}</notations>`),
      ]),
    );
    const id = (midi: number) => s.notes.find((n) => n.midi === midi)!.id;
    const d5 = s.notes.filter((n) => n.midi === 74);
    expect(s.markings.slurs).toEqual([
      { part: 0, staff: 1, voice: '1', from: id(72), to: d5[1]!.id },
      { part: 0, staff: 1, voice: '1', from: d5[1]!.id, to: id(71) },
      { part: 0, staff: 2, voice: '5', from: id(48), to: id(50) },
    ]);
  });

  it('reads articulations, and fermatas on notes and rests', () => {
    const s = parse(
      piano([
        note(
          'C5',
          2,
          `${staff(1)}<notations><articulations><staccato/><accent/><breath-mark/></articulations></notations>`,
        ) +
          note(
            'D5',
            2,
            `${staff(1)}<notations><articulations><tenuto/></articulations><fermata/></notations>`,
          ) +
          `<note><rest/><duration>4</duration>${staff(1)}<notations><fermata type="inverted"/></notations></note>`,
      ]),
    );
    expect(s.notes.map((n) => n.articulations)).toEqual([['staccato', 'accent'], ['tenuto']]);
    expect(s.markings.fermatas.map((f) => [f.tick, f.staff])).toEqual([
      [Q, 1],
      [2 * Q, 1],
    ]);
  });

  it('reads the pedal marks, the sostenuto apart, and una corda / tre corde', () => {
    const pedal = (attrs: string) => direction(`<pedal ${attrs}/>`, staff(2));
    const s = parse(
      piano([
        pedal('type="start" line="yes"') +
          direction('<words>una corda</words>', staff(2)) +
          note('C5', 2, staff(1)) +
          pedal('type="sostenuto" number="2"') +
          pedal('type="change" line="yes"') +
          note('D5', 2, staff(1)) +
          pedal('type="stop" number="2"') +
          pedal('type="stop" line="yes"') +
          direction('<words>tre corde</words>', staff(2)) +
          note('E5', 4, staff(1)),
      ]),
    );
    expect(s.markings.pedals.map((p) => [p.tick, p.pedal, p.type, p.line])).toEqual([
      [0, 'sustain', 'start', true],
      [0, 'una-corda', 'start', false],
      [Q, 'sostenuto', 'start', false],
      [Q, 'sustain', 'change', true],
      [2 * Q, 'sostenuto', 'stop', false],
      [2 * Q, 'sustain', 'stop', true],
      [2 * Q, 'una-corda', 'stop', false],
    ]);
  });

  it('reads a bracket ended and started again at one place as a change', () => {
    const pedal = (type: string) => direction(`<pedal type="${type}" line="yes"/>`, staff(2));
    const s = parse(
      piano([
        pedal('start') +
          note('C3', 2, staff(2)) +
          pedal('stop') +
          pedal('start') +
          note('D3', 2, staff(2)) +
          pedal('stop') +
          note('E3', 2, staff(2)) +
          pedal('start') +
          note('F3', 2, staff(2)),
      ]),
    );
    expect(s.markings.pedals.map((p) => [p.tick, p.type])).toEqual([
      [0, 'start'],
      [Q, 'change'],
      [2 * Q, 'stop'],
      [3 * Q, 'start'],
    ]);
  });

  it('gives ornaments their neighbours from the key, the bar and the accidentals shown', () => {
    const ornament = (inner: string) => `<notations><ornaments>${inner}</ornaments></notations>`;
    const s = parse(
      piano(
        [
          // G major: a mordent on G5 goes down to F♯5.
          note('G5', 1, `${staff(1)}${ornament('<mordent/>')}`) +
            // An F natural earlier in the bar (octave 4) holds for a turn on E4 …
            note('F4', 1, staff(1)) +
            note('E4', 1, `${staff(1)}${ornament('<turn/>')}`) +
            // … but not for a trill on E5, an octave higher.
            note('E5', 1, `${staff(1)}${ornament('<trill-mark/><wavy-line type="start"/>')}`) +
            // A sharp printed above the trill; a long inverted mordent.
            note(
              'B4',
              2,
              `${staff(1)}${ornament('<trill-mark/><accidental-mark placement="above">sharp</accidental-mark>')}`,
            ) +
            note('D5', 2, `${staff(1)}${ornament('<inverted-mordent long="yes"/>')}`),
        ],
        withKey(1),
      ),
    );
    expect(s.notes.map((n) => n.ornaments)).toEqual([
      [{ kind: 'mordent', upper: 81, lower: 78 }],
      undefined,
      [{ kind: 'turn', upper: 65, lower: 62 }],
      [{ kind: 'trill', upper: 78, lower: 74, wavyLine: true }],
      [{ kind: 'trill', upper: 73, lower: 69 }],
      [{ kind: 'inverted-mordent', upper: 76, lower: 72, long: true }],
    ]);
  });

  it('transposes grace notes and ornaments with their part', () => {
    const s = parse(
      piano(
        [
          grace('D5') +
            note('C5', 4, `${staff(1)}<notations><ornaments><mordent/></ornaments></notations>`),
        ],
        '<divisions>2</divisions><transpose><chromatic>-2</chromatic></transpose>',
      ),
    );
    expect(s.notes[0]).toMatchObject({
      midi: 70,
      graces: [{ midi: 72 }],
      ornaments: [{ kind: 'mordent', upper: 72, lower: 69 }],
    });
  });

  it('lays markings out through the repeats, a hairpin ending where the order jumps', async () => {
    const { performedMarks, performedSpans } = await import('./markings.ts');
    const { performanceOrder } = await import('./repeats.ts');
    const s = parse(
      piano([
        '<barline location="left"><repeat direction="forward"/></barline>' +
          direction('<dynamics><p/></dynamics>', staff(1)) +
          note('C5', 4, staff(1)) +
          direction('<wedge type="crescendo"/>', staff(1)) +
          note('D5', 4, staff(1)),
        note('E5', 4, staff(1)) +
          direction('<wedge type="stop"/>', staff(1)) +
          note('F5', 4, staff(1)) +
          '<barline location="right"><repeat direction="backward"/></barline>',
      ]),
    );
    const order = performanceOrder(s.measures);
    const bar = 4 * Q;
    expect(performedMarks(s.markings.dynamics, s.measures, order).map((d) => d.at)).toEqual([
      0,
      2 * bar,
    ]);
    expect(
      performedSpans(s.markings.hairpins, s.measures, order).map((h) => [h.at, h.end]),
    ).toEqual([
      [2 * Q, bar + 2 * Q],
      [2 * bar + 2 * Q, 3 * bar + 2 * Q],
    ]);
  });
});

describe('chord symbols (<harmony>)', () => {
  const staff = (n: number) => `<staff>${n}</staff>`;
  const harmony = (root: string, kind: string, extra = '') => {
    const [, step, sign] = /^([A-G])(#|b)?$/.exec(root)!;
    const alter = sign ? `<root-alter>${sign === '#' ? 1 : -1}</root-alter>` : '';
    return `<harmony><root><root-step>${step}</root-step>${alter}</root>${kind}${extra}</harmony>`;
  };
  const bass = (step: string, alter = 0) =>
    `<bass><bass-step>${step}</bass-step>${alter ? `<bass-alter>${alter}</bass-alter>` : ''}</bass>`;

  it('reads root, kind, bass and degrees at the cursor and offset, with the text printed', () => {
    const s = parse(
      piano([
        harmony('C', '<kind text="">major</kind>', staff(1)) +
          note('E5', 4, staff(1)) +
          harmony('G', '<kind text="7">dominant</kind>', `${bass('B')}<offset>2</offset>`) +
          note('D5', 4, staff(1)),
        harmony('B', '<kind text="m7♭5">half-diminished</kind>', staff(1)) +
          note('C5', 2, staff(1)) +
          harmony('D', '<kind>major</kind>', bass('F', 1)) +
          note('C5', 2, staff(1)) +
          harmony('C', '<kind text="add9">major</kind>') +
          '<harmony><root><root-step>C</root-step></root><kind>major</kind><degree><degree-value>9</degree-value><degree-alter>0</degree-alter><degree-type>add</degree-type></degree></harmony>' +
          note('E5', 4, staff(1)),
      ]),
    );
    const read = (s.harmonies ?? []).map((h) => [h.measure, h.tick, h.staff, h.text, h.kind]);
    expect(read).toEqual([
      [0, 0, 1, 'C', 'major'],
      [0, 3 * Q, 1, 'G7/B', 'dominant'],
      [1, 4 * Q, 1, 'Bm7♭5', 'half-diminished'],
      [1, 5 * Q, 1, 'D/F♯', 'major'],
      [1, 6 * Q, 1, 'Cadd9', 'major'],
      [1, 6 * Q, 1, 'Cadd9', 'major'],
    ]);
    const harmonies = s.harmonies!;
    expect(harmonies[1]).toMatchObject({
      root: { step: 'G', alter: 0 },
      bass: { step: 'B', alter: 0 },
      symbol: { root: { step: 'G', alter: 0 }, quality: 'dom7', bass: { step: 'B', alter: 0 } },
    });
    expect(harmonies[2]!.symbol?.quality).toBe('hdim7');
    expect(harmonies[3]!.bass).toEqual({ step: 'F', alter: 1 });
    // A 9th added by a degree is add9; the `text` attribute alone is only what is printed.
    expect(harmonies[4]!.symbol?.quality).toBe('maj');
    expect(harmonies[5]!.degrees).toEqual([{ value: 9, alter: 0, type: 'add' }]);
    expect(harmonies[5]!.symbol?.quality).toBe('add9');
    expect(s.warnings).toEqual([]);
  });

  it('keeps a kind the app has no symbol for, without a symbol', () => {
    const s = parse(
      piano([
        harmony('C', '<kind>dominant-ninth</kind>') +
          harmony('E', '<kind text="sus">suspended-fourth</kind>', bass('E')) +
          '<harmony><numeral><numeral-root>5</numeral-root></numeral><kind>dominant</kind></harmony>' +
          note('C5', 8, staff(1)),
      ]),
    );
    expect(s.harmonies!.map((h) => [h.text, h.symbol])).toEqual([
      ['C dominant-ninth', null],
      // A bass that is the root is no slash chord of the app's.
      ['Esus/E', null],
    ]);
  });

  it('is absent when the score has none, and leaves the notes and the checksum alone', async () => {
    const { pieceChecksum } = await import('./pieceRecords.ts');
    const plain = parse(piano([note('C5', 4, staff(1)) + note('D5', 4, staff(1))]));
    const symbols = parse(
      piano([
        harmony('C', '<kind>major</kind>') +
          note('C5', 4, staff(1)) +
          harmony('G', '<kind>dominant</kind>') +
          note('D5', 4, staff(1)),
      ]),
    );
    expect(plain.harmonies).toBeUndefined();
    expect(symbols.harmonies).toHaveLength(2);
    expect(pieceChecksum(symbols)).toBe(pieceChecksum(plain));
    expect(symbols.notes).toEqual(plain.notes);
  });

  it('lays the symbols out through the repeats, like the markings', async () => {
    const { performedMarks } = await import('./markings.ts');
    const { performanceOrder } = await import('./repeats.ts');
    const s = parse(
      piano([
        '<barline location="left"><repeat direction="forward"/></barline>' +
          harmony('C', '<kind>major</kind>') +
          note('C5', 8, staff(1)),
        harmony('G', '<kind>dominant</kind>') +
          note('B4', 8, staff(1)) +
          '<barline location="right"><repeat direction="backward"/></barline>',
        harmony('C', '<kind>major</kind>') + note('C5', 8, staff(1)),
      ]),
    );
    const order = performanceOrder(s.measures);
    const performed = performedMarks(s.harmonies!, s.measures, order);
    expect(performed.map((p) => [p.at / Q, p.mark.text])).toEqual([
      [0, 'C'],
      [4, 'G7'],
      [8, 'C'],
      [12, 'G7'],
      [16, 'C'],
    ]);
  });
});

describe('piano part detection', () => {
  const hands = (s: Score) => s.notes.map((n) => [n.midi, n.hand]);

  it('practises the two-staff part and leaves a voice above it as accompaniment', () => {
    const s = parse(
      score([
        ['Voice', 1, note('A4', 4)],
        [
          'Pianoforte',
          2,
          note('E5', 4, '<staff>1</staff>') +
            '<backup><duration>4</duration></backup>' +
            note('C3', 4, '<staff>2</staff>'),
        ],
      ]),
    );
    expect(s.hands).toEqual({ '0.1': null, '1.1': 'right', '1.2': 'left' });
    expect(hands(s)).toEqual([
      [69, null],
      [76, 'right'],
      [48, 'left'],
    ]);
    expect(midis(s)).toEqual([[48, 76]]);
    expect(s.warnings).toEqual([]);
  });

  it('prefers a piano-like part among several two-staff parts', () => {
    const s = parse(
      score([
        ['Harp', 2, note('C4', 4, '<staff>1</staff>')],
        ['Pno.', 2, note('D4', 4, '<staff>1</staff>')],
      ]),
    );
    expect(s.hands).toMatchObject({ '0.1': null, '0.2': null, '1.1': 'right', '1.2': 'left' });
  });

  it('passes over a piano part without a note', () => {
    const empty = '<note><rest/><duration>4</duration></note>';
    const played = note('E5', 4, '<staff>1</staff>') + note('C3', 4, '<staff>2</staff>');
    const s = parse(
      score([
        ['Piano', 2, empty],
        ['Strings', 2, played],
      ]),
    );
    expect(midis(s, 'right')).toEqual([[76]]);
    expect(midis(s, 'left')).toEqual([[48]]);
    // Cue notes are none to play either.
    const cue = note('E5', 4).replace('<note>', '<note><cue/>');
    const cued = parse(
      score([
        ['Piano', 2, cue],
        ['Strings', 2, played],
      ]),
    );
    expect(midis(cued)).toEqual([[76], [48]]);
    // The empty staves can still be chosen; with no note anywhere the piano is the piano.
    expect(s.hands).toMatchObject({ '0.1': null, '0.2': null });
    expect(
      parse(
        score([
          ['Violin', 1, empty],
          ['Piano', 2, empty],
        ]),
      ).hands,
    ).toMatchObject({
      '1.1': 'right',
      '1.2': 'left',
    });
    // An empty two-staff piano part never pairs as one hand with single-staff parts.
    const onePiano = parse(
      score([
        ['Piano', 2, empty],
        ['Piano', 1, note('E5', 4)],
      ]),
    );
    expect(onePiano.hands).toEqual({ '0.1': null, '0.2': null, '1.1': 'right' });
    expect(onePiano.warnings).toEqual([]);
    const nonPiano = parse(
      score([
        ['Piano', 2, empty],
        ['Violin', 1, note('E5', 4)],
        ['Cello', 1, note('C3', 4)],
      ]),
    );
    expect(nonPiano.hands).toEqual({ '0.1': null, '0.2': null, '1.1': 'right', '2.1': 'left' });
    expect(nonPiano.warnings).toContain('hands-guessed');
  });

  it('takes two single-staff piano parts as right and left hand', () => {
    const program = (n: number) =>
      `<score-instrument id="I"><instrument-name>Acoustic Grand</instrument-name></score-instrument><midi-instrument id="I"><midi-program>${n}</midi-program></midi-instrument>`;
    const s = parse(
      score([
        ['Flute', 1, note('G5', 4), program(74)],
        ['Right', 1, note('E5', 4), program(1)],
        ['Left', 1, note('C3', 4), program(1)],
      ]),
    );
    expect(s.hands).toEqual({ '0.1': null, '1.1': 'right', '2.1': 'left' });
    expect(s.parts[1]).toMatchObject({ instrument: 'Acoustic Grand', program: 1 });
    // A study for the left hand leaves the right hand's part empty: it stays the left hand's.
    const study = parse(
      score([
        ['Piano', 1, '<note><rest/><duration>4</duration></note>'],
        ['Piano', 1, note('C3', 4)],
      ]),
    );
    expect(study.hands).toEqual({ '0.1': 'right', '1.1': 'left' });
    // With three single-staff piano parts, an empty one is passed over for the two that play.
    const threePianos = parse(
      score([
        ['Piano', 1, '<note><rest/><duration>4</duration></note>'],
        ['Piano', 1, note('E5', 4)],
        ['Piano', 1, note('C3', 4)],
      ]),
    );
    expect(threePianos.hands).toEqual({ '0.1': null, '1.1': 'right', '2.1': 'left' });
    expect(threePianos.warnings).toEqual([]);
  });

  it('guesses the first two parts when nothing looks like a piano, and says so', () => {
    const s = parse(
      score([
        ['A', 1, note('E5', 4)],
        ['B', 1, note('C3', 4)],
        ['C', 1, ''],
      ]),
    );
    expect(s.hands).toEqual({ '0.1': 'right', '1.1': 'left', '2.1': null });
    expect(s.warnings).toContain('hands-guessed');
  });

  it('reads a one-staff piece as the right hand, without a warning', () => {
    const s = parse(score([['Melody', 1, note('E5', 4)]]));
    expect(s.hands).toEqual({ '0.1': 'right' });
    expect(s.warnings).toEqual([]);
  });

  it('applies a hand override per staff and drops the guess warning', () => {
    const xml = score([
      ['A', 1, note('E5', 4)],
      ['B', 1, note('C3', 4)],
    ]);
    const s = parse(xml, { hands: { '0.1': 'left', '1.1': 'right', '9.1': 'left' } });
    expect(s.hands).toEqual({ '0.1': 'left', '1.1': 'right' });
    expect(hands(s)).toEqual([
      [76, 'left'],
      [48, 'right'],
    ]);
    expect(s.warnings).not.toContain('hands-guessed');
    const none = parse(xml, { hands: { '1.1': null } });
    expect(midis(none)).toEqual([[76]]);
  });
});

describe('file handling', () => {
  const xml = piano([note('C4', 4)], '<divisions>1</divisions>');

  it('reads a compressed .mxl through its container', () => {
    const container = `<?xml version="1.0"?><container><rootfiles><rootfile full-path="score/piece.xml"/></rootfiles></container>`;
    const zip = zipSync({
      mimetype: strToU8('application/vnd.recordare.musicxml'),
      'META-INF/container.xml': strToU8(container),
      'score/piece.xml': strToU8(xml),
    });
    expect(musicXmlFromBytes(zip, domParse)).toBe(xml);
  });

  it('falls back to the first score file without a container', () => {
    const zip = zipSync({ 'piece.musicxml': strToU8(xml) });
    expect(musicXmlFromBytes(zip, domParse)).toBe(xml);
  });

  it('rejects a damaged or empty archive', () => {
    expect(() => musicXmlFromBytes(new Uint8Array([0x50, 0x4b, 1, 2]), domParse)).toThrow(
      ScoreError,
    );
    expect(() => musicXmlFromBytes(zipSync({ 'a.txt': strToU8('x') }), domParse)).toThrow(
      /no-score-in-zip/,
    );
  });

  it('decodes UTF-16 with a byte-order mark', () => {
    const text = '<a>é</a>';
    const le = new Uint8Array(2 + text.length * 2);
    le.set([0xff, 0xfe]);
    for (let i = 0; i < text.length; i++) le[2 + i * 2] = text.charCodeAt(i);
    expect(decodeXml(le)).toBe(text);
    expect(decodeXml(strToU8(text))).toBe(text);
  });
});
