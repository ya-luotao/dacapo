import { describe, expect, it } from 'vitest';
import { sampleAssignment } from '../storage/fixtures.ts';
import { encodeShare, shareLink } from './assignmentShare.ts';
import { encodeQr, qrByteCapacity, qrDataCapacity, qrSvgMarkup, qrSvgPath } from './qr.ts';

describe('QR code encoder', () => {
  it('matches ISO/IEC 18004 data capacities across versions and ECC levels', () => {
    expect(qrDataCapacity(1, 'L')).toBe(19);
    expect(qrDataCapacity(1, 'M')).toBe(16);
    expect(qrDataCapacity(1, 'Q')).toBe(13);
    expect(qrDataCapacity(1, 'H')).toBe(9);
    expect(qrDataCapacity(7, 'M')).toBe(124);
    expect(qrDataCapacity(10, 'L')).toBe(274);
    expect(qrDataCapacity(20, 'L')).toBe(861);
    expect(qrDataCapacity(40, 'L')).toBe(2956);
    expect(qrDataCapacity(40, 'H')).toBe(1276);
    // Byte mode capacity subtracts 4-bit mode + 8/16-bit length header.
    expect(qrByteCapacity(1, 'L')).toBe(17);
    expect(qrByteCapacity(10, 'L')).toBe(271);
    expect(qrByteCapacity(40, 'L')).toBe(2953);
  });

  it('draws valid finder, timing, dark module and quiet-zone SVG markup', () => {
    const qr = encodeQr('https://playdacapo.com/', { ecc: 'M' })!;
    expect(qr.version).toBe(2);
    expect(qr.size).toBe(25);
    expect(qr.modules.length).toBe(25 * 25);

    const at = (x: number, y: number) => qr.modules[y * qr.size + x];
    // Top-left 7x7 finder outer border and 3x3 center are dark, ring at distance 2 is light.
    for (let i = 0; i < 7; i++) {
      expect(at(i, 0)).toBe(1);
      expect(at(0, i)).toBe(1);
      expect(at(i, 6)).toBe(1);
      expect(at(6, i)).toBe(1);
    }
    expect(at(3, 3)).toBe(1);
    expect(at(1, 1)).toBe(0);
    // White separator around top-left finder
    for (let i = 0; i < 8; i++) {
      expect(at(7, i)).toBe(0);
      expect(at(i, 7)).toBe(0);
    }
    // Fixed dark module at (8, 4 * version + 9)
    expect(at(8, 4 * qr.version + 9)).toBe(1);

    const svg = qrSvgMarkup(qr);
    expect(svg).toContain('viewBox="0 0 33 33"');
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#000000"');
    expect(qrSvgPath(qr, 4)).toMatch(/^M4 4h7v1h-7z/);
  });

  it('encodes real assignment links with automatic ECC fallback and rejects oversized payloads', () => {
    const data = encodeShare({ kind: 'assignment', assignment: sampleAssignment(1), pieces: [] })!;
    const url = shareLink('https://playdacapo.com/', data);
    const qr = encodeQr(url);
    expect(qr).not.toBeNull();
    expect(qr!.size).toBe(4 * qr!.version + 17);

    // Fits ECC M below version 15, switches to ECC L above that.
    const shortQr = encodeQr('a'.repeat(100))!;
    expect(shortQr.ecc).toBe('M');
    const longQr = encodeQr('a'.repeat(600))!;
    expect(longQr.ecc).toBe('L');

    // Beyond version 40 byte capacity returns null rather than throwing.
    expect(encodeQr('a'.repeat(3000))).toBeNull();
    expect(encodeQr('a'.repeat(50), { maxVersion: 1 })).toBeNull();
  });

  it('handles UTF-8 multibyte text cleanly', () => {
    const qr = encodeQr('钢琴练习 · dacapo ♪', { ecc: 'M' });
    expect(qr).not.toBeNull();
    expect(qr!.version).toBe(2);
  });
});
