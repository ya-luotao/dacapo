// Pure ISO/IEC 18004 QR Code (Model 2, Versions 1–40, Byte mode) encoder and SVG path builder.
// Zero browser or React dependencies so it runs identically in Node tests and offline clients.

export type QrEcc = 'L' | 'M' | 'Q' | 'H';

export interface QrMatrix {
  /** QR version 1–40. */
  version: number;
  /** Error correction level used. */
  ecc: QrEcc;
  /** Width and height in modules (`4 * version + 17`). */
  size: number;
  /** Row-major bit array of length `size * size`: 1 is dark, 0 is light. */
  modules: Uint8Array;
}

// ISO/IEC 18004 Table 9: EC codewords per block and total EC blocks per (ECC, version 1..40).
// Indices 0..3 correspond to L, M, Q, H; index 0 in each row is unused so version is 1-based.
const ECC_INDEX: Record<QrEcc, number> = { L: 0, M: 1, Q: 2, H: 3 };
/** Format-information 2-bit ECC indicator (ISO/IEC 18004 Table 12). */
const ECC_FORMAT_BITS: Record<QrEcc, number> = { L: 1, M: 0, Q: 3, H: 2 };

const ECC_CODEWORDS_PER_BLOCK: readonly (readonly number[])[] = [
  // L
  [
    -1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30,
    30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  // M
  [
    -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  // Q
  [
    -1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30,
    30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  // H
  [
    -1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
];

const NUM_ECC_BLOCKS: readonly (readonly number[])[] = [
  // L
  [
    -1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14,
    15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  // M
  [
    -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23,
    25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  // Q
  [
    -1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34,
    34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  // H
  [
    -1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35,
    37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
];

// --- Galois Field GF(2^8) with primitive polynomial 0x11d ----------------------------------------

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]!;
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

/** Generator polynomial of degree `degree` (leading term 1 omitted; length = `degree`). */
function rsDivisor(degree: number): Uint8Array {
  const poly = new Uint8Array(degree);
  poly[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      poly[j] = gfMul(poly[j]!, root);
      if (j + 1 < degree) poly[j]! ^= poly[j + 1]!;
    }
    root = gfMul(root, 2);
  }
  return poly;
}

/** Reed-Solomon remainder of `data` divided by the generator polynomial `divisor`. */
function rsRemainder(data: Uint8Array, divisor: Uint8Array): Uint8Array {
  const result = new Uint8Array(divisor.length);
  for (const byte of data) {
    const factor = byte ^ result[0]!;
    result.copyWithin(0, 1);
    result[divisor.length - 1] = 0;
    if (factor !== 0) {
      for (let i = 0; i < divisor.length; i++) result[i]! ^= gfMul(divisor[i]!, factor);
    }
  }
  return result;
}

// --- QR Geometry & Capacity ----------------------------------------------------------------------

const MIN_VERSION = 1;
const MAX_VERSION = 40;

/** Total raw data + EC modules (bits) available in a QR symbol of `version`. */
function rawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

/** Number of data codewords (excluding EC codewords) for `version` and `ecc`. */
export function qrDataCapacity(version: number, ecc: QrEcc): number {
  const idx = ECC_INDEX[ecc];
  return (
    Math.floor(rawDataModules(version) / 8) -
    ECC_CODEWORDS_PER_BLOCK[idx]![version]! * NUM_ECC_BLOCKS[idx]![version]!
  );
}

/** Byte-mode payload capacity in UTF-8 bytes for `version` and `ecc`. */
export function qrByteCapacity(version: number, ecc: QrEcc): number {
  const dataBits = qrDataCapacity(version, ecc) * 8;
  // 4-bit mode indicator + 8-bit (v1..9) or 16-bit (v10..40) character count indicator.
  const headerBits = 4 + (version < 10 ? 8 : 16);
  return Math.floor((dataBits - headerBits) / 8);
}

/** Alignment pattern center coordinates for `version` (empty for version 1). */
function alignmentPositions(version: number): number[] {
  if (version === 1) return [];
  const numAlign = Math.floor(version / 7) + 2;
  const size = 4 * version + 17;
  const step = version === 32 ? 26 : Math.ceil((size - 13) / (2 * numAlign - 2)) * 2;
  const result = [6];
  for (let pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
  return result;
}

// --- Data Encoding & Interleaving ----------------------------------------------------------------

function pushBits(bits: number[], value: number, count: number): void {
  for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
}

function encodeDataCodewords(bytes: Uint8Array, version: number, ecc: QrEcc): Uint8Array {
  const capacity = qrDataCapacity(version, ecc);
  const bits: number[] = [];
  // Byte mode indicator: 0100
  pushBits(bits, 0b0100, 4);
  pushBits(bits, bytes.length, version < 10 ? 8 : 16);
  for (const byte of bytes) pushBits(bits, byte, 8);
  // Terminator (up to 4 zero bits) and pad to byte boundary.
  const capacityBits = capacity * 8;
  pushBits(bits, 0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = new Uint8Array(capacity);
  const byteCount = bits.length / 8;
  for (let i = 0; i < byteCount; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j]!;
    codewords[i] = b;
  }
  // Pad remaining capacity with alternating 0xEC, 0x11.
  for (let i = byteCount, pad = 0; i < capacity; i++, pad ^= 1) {
    codewords[i] = pad === 0 ? 0xec : 0x11;
  }
  return codewords;
}

function addEccAndInterleave(data: Uint8Array, version: number, ecc: QrEcc): Uint8Array {
  const idx = ECC_INDEX[ecc];
  const numBlocks = NUM_ECC_BLOCKS[idx]![version]!;
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[idx]![version]!;
  const rawCodewords = Math.floor(rawDataModules(version) / 8);
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);

  const blocks: Uint8Array[] = [];
  const divisor = rsDivisor(blockEccLen);
  let offset = 0;
  for (let i = 0; i < numBlocks; i++) {
    const dataLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1);
    const chunk = data.subarray(offset, offset + dataLen);
    offset += dataLen;
    const ec = rsRemainder(chunk, divisor);
    const block = new Uint8Array(shortBlockLen + 1);
    block.set(chunk, 0);
    // Keep ECC aligned at the tail so interleaving is uniform across short & long blocks.
    block.set(ec, shortBlockLen - blockEccLen + 1);
    blocks.push(block);
  }

  const out = new Uint8Array(rawCodewords);
  let k = 0;
  const maxDataLen = shortBlockLen - blockEccLen + 1;
  for (let i = 0; i < maxDataLen; i++) {
    for (let j = 0; j < blocks.length; j++) {
      if (i === shortBlockLen - blockEccLen && j < numShortBlocks) continue;
      out[k++] = blocks[j]![i]!;
    }
  }
  for (let i = maxDataLen; i < shortBlockLen + 1; i++) {
    for (let j = 0; j < blocks.length; j++) {
      out[k++] = blocks[j]![i]!;
    }
  }
  return out;
}

// --- Matrix Construction & Masking ---------------------------------------------------------------

class Grid {
  readonly version: number;
  readonly size: number;
  readonly modules: Uint8Array;
  readonly isFunction: Uint8Array;

  constructor(version: number) {
    this.version = version;
    this.size = 4 * version + 17;
    this.modules = new Uint8Array(this.size * this.size);
    this.isFunction = new Uint8Array(this.size * this.size);
  }

  get(x: number, y: number): number {
    return this.modules[y * this.size + x]!;
  }

  setFunction(x: number, y: number, dark: boolean): void {
    const i = y * this.size + x;
    this.modules[i] = dark ? 1 : 0;
    this.isFunction[i] = 1;
  }

  drawFunctionPatterns(): void {
    const { size, version } = this;
    // Timing patterns
    for (let i = 0; i < size; i++) {
      this.setFunction(6, i, i % 2 === 0);
      this.setFunction(i, 6, i % 2 === 0);
    }
    // Three finder patterns + white separators
    this.drawFinder(3, 3);
    this.drawFinder(size - 4, 3);
    this.drawFinder(3, size - 4);

    // Alignment patterns
    const align = alignmentPositions(version);
    const n = align.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
        this.drawAlignment(align[i]!, align[j]!);
      }
    }

    // Reserve format info (placeholder mask 0) and version info
    this.drawFormatBits('L', 0);
    if (version >= 7) this.drawVersionBits();
  }

  private drawFinder(cx: number, cy: number): void {
    const { size } = this;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        this.setFunction(x, y, dist !== 2 && dist !== 4);
      }
    }
  }

  private drawAlignment(cx: number, cy: number): void {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        this.setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  drawFormatBits(ecc: QrEcc, mask: number): void {
    const data = (ECC_FORMAT_BITS[ecc] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;

    const { size } = this;
    for (let i = 0; i <= 5; i++) this.setFunction(8, i, ((bits >>> i) & 1) !== 0);
    this.setFunction(8, 7, ((bits >>> 6) & 1) !== 0);
    this.setFunction(8, 8, ((bits >>> 7) & 1) !== 0);
    this.setFunction(7, 8, ((bits >>> 8) & 1) !== 0);
    for (let i = 9; i < 15; i++) this.setFunction(14 - i, 8, ((bits >>> i) & 1) !== 0);

    for (let i = 0; i < 8; i++) this.setFunction(size - 1 - i, 8, ((bits >>> i) & 1) !== 0);
    for (let i = 8; i < 15; i++) this.setFunction(8, size - 15 + i, ((bits >>> i) & 1) !== 0);
    // Fixed dark module
    this.setFunction(8, size - 8, true);
  }

  private drawVersionBits(): void {
    const { version, size } = this;
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      this.setFunction(a, b, dark);
      this.setFunction(b, a, dark);
    }
  }

  drawCodewords(codewords: Uint8Array): void {
    const { size } = this;
    let bitIndex = 0;
    const totalBits = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          const idx = y * size + x;
          if (this.isFunction[idx]) continue;
          const dark =
            bitIndex < totalBits &&
            ((codewords[bitIndex >>> 3]! >>> (7 - (bitIndex & 7))) & 1) !== 0;
          this.modules[idx] = dark ? 1 : 0;
          bitIndex++;
        }
      }
    }
  }

  applyMask(mask: number): void {
    const { size } = this;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        if (this.isFunction[idx]) continue;
        let invert = false;
        switch (mask) {
          case 0:
            invert = (x + y) % 2 === 0;
            break;
          case 1:
            invert = y % 2 === 0;
            break;
          case 2:
            invert = x % 3 === 0;
            break;
          case 3:
            invert = (x + y) % 3 === 0;
            break;
          case 4:
            invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
            break;
          case 5:
            invert = ((x * y) % 2) + ((x * y) % 3) === 0;
            break;
          case 6:
            invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
            break;
          case 7:
            invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
            break;
        }
        if (invert) this.modules[idx]! ^= 1;
      }
    }
  }

  /** ISO/IEC 18004 section 7.8.3.1 mask evaluation penalty score. */
  penaltyScore(): number {
    const { size } = this;
    let penalty = 0;

    // N1 + N3 on rows
    for (let y = 0; y < size; y++) {
      let runColor = this.get(0, y);
      let runLen = 1;
      const runs: number[] = [];
      for (let x = 1; x < size; x++) {
        const c = this.get(x, y);
        if (c === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runs.push(runLen);
          runColor = c;
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
      runs.push(runLen);
      penalty += finderPenalty(runs, this.get(0, y));
    }

    // N1 + N3 on columns
    for (let x = 0; x < size; x++) {
      let runColor = this.get(x, 0);
      let runLen = 1;
      const runs: number[] = [];
      for (let y = 1; y < size; y++) {
        const c = this.get(x, y);
        if (c === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runs.push(runLen);
          runColor = c;
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
      runs.push(runLen);
      penalty += finderPenalty(runs, this.get(x, 0));
    }

    // N2: 2x2 blocks of the same colour
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const c = this.get(x, y);
        if (c === this.get(x + 1, y) && c === this.get(x, y + 1) && c === this.get(x + 1, y + 1)) {
          penalty += 3;
        }
      }
    }

    // N4: dark module ratio balance
    let dark = 0;
    for (const m of this.modules) dark += m;
    const total = size * size;
    const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    penalty += Math.max(0, k) * 10;

    return penalty;
  }
}

/** Counts ISO 18004 N3 finder-like patterns (`1:1:3:1:1` preceded or followed by 4 light modules). */
function finderPenalty(runs: readonly number[], firstColor: number): number {
  let count = 0;
  // Pattern starts at a dark run `i`: runs[i..i+4] = [n, n, 3n, n, n]
  for (let i = firstColor === 1 ? 0 : 1; i + 4 < runs.length; i += 2) {
    const n = runs[i]!;
    if (
      n > 0 &&
      runs[i + 1] === n &&
      runs[i + 2] === 3 * n &&
      runs[i + 3] === n &&
      runs[i + 4] === n
    ) {
      const before = i === 0 ? 4 * n : runs[i - 1]!;
      const after = i + 5 === runs.length ? 4 * n : runs[i + 5]!;
      if (before >= 4 * n || after >= 4 * n) count++;
    }
  }
  return count * 40;
}

// --- Public API ----------------------------------------------------------------------------------

export interface EncodeQrOptions {
  /** Fixed error correction level; omitted chooses M up to version 14, then L up to maxVersion. */
  ecc?: QrEcc;
  /** Highest QR version allowed (1–40, default 40). */
  maxVersion?: number;
}

/**
 * Encodes UTF-8 `text` into a QR Code matrix using the smallest version that fits, or returns null
 * if the text exceeds capacity (up to 2,953 UTF-8 bytes at version 40, ECC L).
 */
export function encodeQr(text: string, options: EncodeQrOptions = {}): QrMatrix | null {
  const bytes = new TextEncoder().encode(text);
  const maxVersion = Math.min(
    MAX_VERSION,
    Math.max(MIN_VERSION, options.maxVersion ?? MAX_VERSION),
  );

  let ecc: QrEcc | null = null;
  let version = 0;
  if (options.ecc) {
    for (let v = MIN_VERSION; v <= maxVersion; v++) {
      if (bytes.length <= qrByteCapacity(v, options.ecc)) {
        ecc = options.ecc;
        version = v;
        break;
      }
    }
  } else {
    // Prefer Medium error correction while the matrix stays uncrowded (<= v14, 73x73), then Low
    // so longer assignment links stay easy to scan on a phone or printed sheet.
    const mediumLimit = Math.min(14, maxVersion);
    for (let v = MIN_VERSION; v <= mediumLimit; v++) {
      if (bytes.length <= qrByteCapacity(v, 'M')) {
        ecc = 'M';
        version = v;
        break;
      }
    }
    if (ecc === null) {
      for (let v = MIN_VERSION; v <= maxVersion; v++) {
        if (bytes.length <= qrByteCapacity(v, 'L')) {
          ecc = 'L';
          version = v;
          break;
        }
      }
    }
  }

  if (ecc === null || version === 0) return null;

  const data = encodeDataCodewords(bytes, version, ecc);
  const codewords = addEccAndInterleave(data, version, ecc);
  const grid = new Grid(version);
  grid.drawFunctionPatterns();
  grid.drawCodewords(codewords);

  let bestMask = 0;
  let bestPenalty = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    grid.applyMask(mask);
    grid.drawFormatBits(ecc, mask);
    const score = grid.penaltyScore();
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMask = mask;
    }
    grid.applyMask(mask); // XOR is self-inverse
  }

  grid.applyMask(bestMask);
  grid.drawFormatBits(ecc, bestMask);

  return { version, ecc, size: grid.size, modules: grid.modules };
}

/**
 * Compact SVG path data (`d` attribute) for the dark modules of `matrix`, offset by `quiet`
 * modules (ISO 18004 requires a quiet zone of at least 4 modules). Adjacent dark modules on the
 * same row are merged into a single horizontal rectangle to keep the SVG small and crisp.
 */
export function qrSvgPath(matrix: QrMatrix, quiet = 4): string {
  const { size, modules } = matrix;
  const parts: string[] = [];
  for (let y = 0; y < size; y++) {
    const row = y * size;
    let x = 0;
    while (x < size) {
      if (modules[row + x] === 0) {
        x++;
        continue;
      }
      const start = x;
      while (x < size && modules[row + x] === 1) x++;
      parts.push(`M${start + quiet} ${y + quiet}h${x - start}v1h-${x - start}z`);
    }
  }
  return parts.join('');
}

/**
 * Standalone black-on-white SVG markup for downloading or printing a QR code. Always uses `#000`
 * modules on `#fff` paper with a 4-module quiet zone so scanners read it reliably regardless of
 * screen theme or print background settings.
 */
export function qrSvgMarkup(matrix: QrMatrix, quiet = 4): string {
  const dim = matrix.size + quiet * 2;
  const path = qrSvgPath(matrix, quiet);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges">` +
    `<rect width="${dim}" height="${dim}" fill="#ffffff"/>` +
    `<path d="${path}" fill="#000000"/>` +
    `</svg>\n`
  );
}
