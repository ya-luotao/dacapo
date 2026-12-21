// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';
import {
  drawGrandStaff,
  drawGrandStaffNotes,
  drawMelody,
  drawTheoryCard,
  ONE_STAFF_HEIGHT,
  ONE_STAFF_WIDTH,
  STAFF_HEIGHT,
  STAFF_WIDTH,
} from './draw.ts';

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = (() => ({
    measureText: () => ({ width: 8 }),
  })) as unknown as HTMLCanvasElement['getContext'];
});

function expectCssSized(host: HTMLElement, width: number, height: number) {
  expect(host.style.width).toBe('');
  expect(host.style.height).toBe('');
  const svg = host.querySelector('svg');
  expect(svg).not.toBeNull();
  expect(svg!.getAttribute('width')).toBeNull();
  expect(svg!.getAttribute('height')).toBeNull();
  expect(svg!.getAttribute('style')).toBeNull();
  expect(svg!.getAttribute('viewBox')).toBe(`0 0 ${width} ${height}`);
  expect(svg!.getAttribute('aria-hidden')).toBe('true');
  expect(svg!.getAttribute('focusable')).toBe('false');
}

describe('staff SVG sizing', () => {
  it('clears VexFlow inline host and SVG dimensions on every drawing entry point', () => {
    const host = document.createElement('div');

    drawGrandStaff(host, { letter: 'C', accidental: 0, octave: 4 }, 'treble');
    expectCssSized(host, STAFF_WIDTH, STAFF_HEIGHT);

    drawGrandStaffNotes(host, [[{ letter: 'C', accidental: 0, octave: 4 }]]);
    expectCssSized(host, STAFF_WIDTH, STAFF_HEIGHT);

    drawTheoryCard(host, { kind: 'signature', fifths: 1 });
    expectCssSized(host, STAFF_WIDTH, STAFF_HEIGHT);

    drawTheoryCard(host, {
      kind: 'notes',
      clef: 'treble',
      columns: [[{ step: 'C', alter: 0, octave: 4 }]],
    });
    expectCssSized(host, ONE_STAFF_WIDTH, ONE_STAFF_HEIGHT);

    const melody = drawMelody(host, {
      fifths: 0,
      notes: [{ pitch: { step: 'C', alter: 0, octave: 4 }, accidental: null, right: false }],
      wrong: null,
    });
    expectCssSized(host, melody.width, melody.height);
  });
});
