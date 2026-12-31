import { describe, expect, it, vi } from 'vitest';
import { bars, note, Q, score } from '../../core/scoreFixtures.ts';
import { loadEngraver } from '../../site/score.ts';
import {
  chordNamesIn,
  drawingXml,
  drawScore,
  layoutOptions,
  layoutPiece,
  loadPiece,
  mapNotes,
  measureIdsOf,
  MAX_TALL_ZOOM,
  scaleFor,
  type Toolkit,
} from './verovio.ts';

describe('scaleFor', () => {
  it('follows the width alone when no height is given', () => {
    expect(scaleFor(375)).toBe(34);
    expect(scaleFor(700)).toBe(38);
    expect(scaleFor(1340)).toBe(42);
  });

  it('keeps the base size for laptop and iPad landscape frames (measured in the app)', () => {
    expect(scaleFor(979, 358)).toBe(42); // Mac window 1280×820
    expect(scaleFor(979, 570)).toBe(42); // iPad Pro 13" landscape viewport, 1376×1000
    expect(scaleFor(992, 613)).toBe(42); // the same during a run
    expect(scaleFor(1000, 650)).toBe(42);
  });

  it('grows with a taller frame, up to a limit (iPad portrait)', () => {
    expect(scaleFor(1000, 780)).toBe(50);
    expect(scaleFor(992, 938)).toBe(Math.round(42 * MAX_TALL_ZOOM)); // iPad Pro 13" portrait
    expect(scaleFor(760, 2000)).toBe(Math.round(38 * MAX_TALL_ZOOM));
  });

  it('lays the page out at the given scale', () => {
    expect(layoutOptions(1000, 50)).toMatchObject({ scale: 50, pageWidth: 2000 });
    expect(layoutOptions(1000)).toMatchObject({ scale: 42 });
  });

  it('sets the engraving every time, so one page cannot leave its own to the next', () => {
    // The toolkit keeps options it is not given: the defaults must be sent, not left out.
    expect(layoutOptions(1000)).toMatchObject({
      minLastJustification: 0.8,
      octaveAlternativeSymbols: false,
    });
    expect(layoutOptions(1000, 42, { lastJustification: 0.5, ottavaText: true })).toMatchObject({
      minLastJustification: 0.5,
      octaveAlternativeSymbols: true,
    });
    // Verovio's spacing unless a rhythm line asks for its own.
    expect(layoutOptions(1000)).toMatchObject({ spacingLinear: 0.25, spacingNonLinear: 0.6 });
    expect(layoutOptions(1000, 42, { rhythm: true })).toMatchObject({
      spacingLinear: 0.15,
      spacingNonLinear: 0.9,
    });
    // A fragment's phrases each on a system of their own, where the page is wide enough.
    expect(layoutOptions(1000)).toMatchObject({ breaks: 'auto' });
    expect(layoutOptions(1000, 42, { phrases: true })).toMatchObject({ breaks: 'encoded' });
    expect(layoutOptions(360, 34, { phrases: true })).toMatchObject({ breaks: 'auto' });
  });
});

describe('layoutPiece', () => {
  it('lays out again when only the scale changes, and not when nothing does', () => {
    const setOptions = vi.fn();
    const loadData = vi.fn(() => true);
    const redoLayout = vi.fn();
    const tk = { setOptions, loadData, redoLayout, getLog: () => '' } as unknown as Toolkit;
    expect(layoutPiece(tk, '<score-partwise/>', 1000, 42)).toBe(true);
    expect(layoutPiece(tk, '<score-partwise/>', 1000, 42)).toBe(false);
    expect(redoLayout).not.toHaveBeenCalled();
    expect(layoutPiece(tk, '<score-partwise/>', 1000, 58)).toBe(false);
    expect(redoLayout).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenLastCalledWith(expect.objectContaining({ scale: 58 }));
    expect(loadData).toHaveBeenCalledTimes(1);
  });
});

describe('drawScore', () => {
  it('draws the pages of a piece too long for one, each bar once', async () => {
    const tk = await loadEngraver();
    const attributes =
      '<attributes><divisions>1</divisions><clef><sign>G</sign><line>2</line></clef></attributes>';
    const quarter =
      '<note><pitch><step>C</step><octave>5</octave></pitch><duration>1</duration><type>quarter</type></note>';
    const bars = Array.from(
      { length: 700 },
      (_, i) =>
        `<measure number="${i + 1}">${i === 0 ? attributes : ''}${quarter.repeat(4)}</measure>`,
    );
    loadPiece(
      tk,
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${bars.join('')}</part></score-partwise>`,
      280,
    );
    expect(tk.getPageCount()).toBeGreaterThan(1);
    const svg = drawScore(tk);
    expect(measureIdsOf(svg)).toHaveLength(700);
    expect(new Set(measureIdsOf(svg)).size).toBe(700);
    // The pages share a document: a glyph's id must mean the same on each of them.
    const defined = [...svg.matchAll(/<path id="(E[^"]+)"[^>]*>/g)];
    expect(new Set(defined.map((m) => m[1])).size).toBe(new Set(defined.map((m) => m[0])).size);
  });
});

describe('drawingXml', () => {
  it('draws every bar of a multi-bar rest, so a drawn bar is a bar of the score', () => {
    const style = (inner: string) =>
      `<attributes><measure-style>${inner}</measure-style></attributes>`;
    expect(drawingXml(style('<multiple-rest>2</multiple-rest>'))).toBe(style(''));
    expect(drawingXml(style('<multiple-rest use-symbols="yes"> 12 </multiple-rest>'))).toBe(
      style(''),
    );
    expect(drawingXml(style('<multiple-rest>2<!-- bars --></multiple-rest>'))).toBe(style(''));
    expect(drawingXml(style('<multiple-rest/>'))).toBe(style(''));
    const commented = style('<!-- <multiple-rest>2</multiple-rest> -->');
    expect(drawingXml(commented)).toBe(commented);
    const slash = style('<slash type="start"/>');
    expect(drawingXml(slash)).toBe(slash);
  });
});

describe('the engine itself', () => {
  it('draws a two-bar rest as two bars', async () => {
    const tk = await loadEngraver();
    const rest = '<note><rest measure="yes"/><duration>4</duration></note>';
    const whole =
      '<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><type>whole</type></note>';
    const style = '<measure-style><multiple-rest>2</multiple-rest></measure-style>';
    const xml =
      '<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">' +
      `<measure number="1"><attributes><divisions>1</divisions>${style}</attributes>${rest}</measure>` +
      `<measure number="2">${rest}</measure><measure number="3">${whole}</measure></part></score-partwise>`;
    loadPiece(tk, xml, 1000);
    expect(measureIdsOf(tk.renderToSVG(1))).toHaveLength(3);
  });
});

describe('mapNotes', () => {
  it('points at the note shown, not at a hidden one on the same key', () => {
    const attrs: Record<string, Record<string, string>> = {
      hidden: { visible: 'false' },
      shown: {},
    };
    const tk = {
      renderToTimemap: () => [{ qstamp: 0, measureOn: 'm1', on: ['hidden', 'shown'] }],
      getMIDIValuesForElement: () => ({ pitch: 60 }),
      getElementAttr: (id: string) => attrs[id]!,
    } as unknown as Toolkit;
    const shown = note(0, 0, Q, 60);
    expect(mapNotes(tk, score(bars(1), [shown]), ['m1']).notes.get(shown.id)).toBe('shown');
  });
});

describe('chordNamesIn', () => {
  const harmony = (inner: string, attrs = '') =>
    `<harmony${attrs}>${inner}<kind>major</kind></harmony>`;

  it('prints a root or a bass on B natural as H in German, and changes nothing else', () => {
    const b = harmony('<root><root-step>B</root-step></root>');
    expect(chordNamesIn(b, 'de')).toBe(harmony('<root><root-step text="H">B</root-step></root>'));
    expect(chordNamesIn(b, 'en')).toBe(b);
    const bass = harmony(
      '<root><root-step>G</root-step></root><bass><bass-step>B</bass-step></bass>',
    );
    expect(chordNamesIn(bass, 'de')).toContain('<bass-step>H</bass-step>');
    const flat = harmony(
      '<root><root-step>B</root-step>\n <root-alter>-1</root-alter></root><bass><bass-step>D</bass-step></bass>',
    );
    expect(chordNamesIn(flat, 'de')).toBe(flat);
  });

  it('handles tag attributes, XML comments, sharps, custom display text, and multiple harmonies', () => {
    const rootColor = harmony('<root><root-step color="#000000">B</root-step></root>');
    expect(chordNamesIn(rootColor, 'de')).toBe(
      harmony('<root><root-step color="#000000" text="H">B</root-step></root>'),
    );

    const rootSpaced = harmony('<root><root-step >B</root-step></root>');
    expect(chordNamesIn(rootSpaced, 'de')).toBe(
      harmony('<root><root-step text="H">B</root-step></root>'),
    );

    const bassColor = harmony(
      '<root><root-step>G</root-step></root><bass><bass-step color="#000000">B</bass-step></bass>',
    );
    expect(chordNamesIn(bassColor, 'de')).toBe(
      harmony(
        '<root><root-step>G</root-step></root><bass><bass-step color="#000000">H</bass-step></bass>',
      ),
    );

    const flatWithAttrAndComment = harmony(
      '<root><root-step>B</root-step><!-- flat --><root-alter print-object="yes">-1</root-alter></root>' +
        '<bass><bass-step>B</bass-step><!-- flat --><bass-alter print-object="yes">-1</bass-alter></bass>',
    );
    expect(chordNamesIn(flatWithAttrAndComment, 'de')).toBe(flatWithAttrAndComment);

    const commentedFlat = harmony(
      '<root><root-step>B</root-step><!-- <root-alter>-1</root-alter> --></root>',
    );
    expect(chordNamesIn(commentedFlat, 'de')).toBe(
      harmony('<root><root-step text="H">B</root-step><!-- <root-alter>-1</root-alter> --></root>'),
    );

    const customText = harmony('<root><root-step text="Bb">B</root-step></root>');
    expect(chordNamesIn(customText, 'de')).toBe(customText);

    const commentedHarmony = `<!-- ${harmony('<root><root-step>B</root-step></root>')} -->`;
    expect(chordNamesIn(commentedHarmony, 'de')).toBe(commentedHarmony);

    const sharpAndMixed = [
      '<harmony/>',
      harmony(
        '<root><root-step>B</root-step><root-alter>1</root-alter></root>' +
          '<bass><bass-step>B</bass-step><bass-alter>1</bass-alter></bass>',
        ' default-y="40"',
      ),
      harmony('<root><root-step>C</root-step></root>'),
      harmony(
        '<root><root-step>B</root-step><root-alter>-1</root-alter></root>' +
          '<bass><bass-step>B</bass-step></bass>',
      ),
    ].join('');
    expect(chordNamesIn(sharpAndMixed, 'de')).toBe(
      [
        '<harmony/>',
        harmony(
          '<root><root-step text="H">B</root-step><root-alter>1</root-alter></root>' +
            '<bass><bass-step>H</bass-step><bass-alter>1</bass-alter></bass>',
          ' default-y="40"',
        ),
        harmony('<root><root-step>C</root-step></root>'),
        harmony(
          '<root><root-step>B</root-step><root-alter>-1</root-alter></root>' +
            '<bass><bass-step>H</bass-step></bass>',
        ),
      ].join(''),
    );
    expect(chordNamesIn(sharpAndMixed, 'en')).toBe(sharpAndMixed);
  });
});
