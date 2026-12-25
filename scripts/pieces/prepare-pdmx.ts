// Turns a CC0 MuseScore export from the PDMX dataset into a built-in piece: uploader fingering
// of unknown origin is always removed, provenance is written into <identification>, the piece is
// optionally cut to one movement, and if the manifest declares audited fingering from a
// public-domain edition (editor >70 years post mortem, proofread blind against the scan), that
// fingering is applied with a per-note pitch check. The music is otherwise left exactly as
// exported.
//
//   node --experimental-strip-types scripts/pieces/prepare-pdmx.ts <id> <file.mxl>
//   node --experimental-strip-types scripts/pieces/prepare-pdmx.ts --apply-fingering [id ...]
//   node --experimental-strip-types scripts/pieces/prepare-pdmx.ts --check
//
// Reads scripts/pieces/pdmx/<id>.json and writes src/pieces/library/<id>.musicxml.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { musicXmlFromBytes, parseMusicXml } from '../../src/core/musicxml.ts';
import { parseXml, serializeXml } from './dom.ts';

interface FingerEntry {
  pitch: string;
  finger: string;
  placement?: 'above' | 'below';
}

interface ManifestFingering {
  /** Public-domain edition and editor from which the fingering was read. */
  edition: string;
  /** Permanent URL to the public-domain scan. */
  sourceUrl: string;
  /** Verification note (e.g. blind second reading against the same scan). */
  verifiedBy: string;
  /** 0-based measure index -> 0-based <note> child index -> expected pitch & finger. */
  notes: Record<string, Record<string, FingerEntry>>;
}

interface Manifest {
  pdmx: number;
  zenodoPath: string;
  sha256: string;
  title: string;
  workNumber: string;
  composer: string;
  uploader: string;
  url: string;
  checkedAgainst: string;
  /** Keep measures up to this index (inclusive), in every part. */
  cutAfterMeasure: number | null;
  /** Drop <direction>s whose text contains any of these (dedications that are not music). */
  removeDirections: string[];
  /** Audited public-domain edition fingering applied after stripping uploader fingering. */
  fingering?: ManifestFingering;
}

const PDMX =
  'the PDMX dataset (Long, Novack, McAuley and Berg-Kirkpatrick, 2025; ' +
  'https://zenodo.org/records/15571083, CC BY 4.0)';

const here = new URL('.', import.meta.url);
const pdmxDir = new URL('pdmx/', here);

const children = (el: Element, name: string) =>
  [...el.children].filter((c) => c.localName === name);

/** Removes `el` and the indentation before it, so no blank line is left behind. */
function remove(el: Element) {
  const before = el.previousSibling;
  if (before && before.nodeType === before.TEXT_NODE && !before.textContent?.trim())
    before.remove();
  el.remove();
}

function make(
  doc: Document,
  name: string,
  text?: string,
  attrs: Record<string, string> = {},
): Element {
  const el = doc.createElement(name);
  if (text !== undefined) el.textContent = text;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

/** Appends `items` to `parent`, each on its own line at `depth` levels of indentation. */
function indented(doc: Document, parent: Element, depth: number, items: Element[]): Element {
  for (const item of items) parent.append(doc.createTextNode(`\n${'  '.repeat(depth)}`), item);
  // MuseScore puts the closing tag at the children's indentation; so do we.
  parent.append(doc.createTextNode(`\n${'  '.repeat(depth)}`));
  return parent;
}

function notePitchString(note: Element): string | null {
  const pitch = children(note, 'pitch')[0];
  if (!pitch) return null;
  const step = children(pitch, 'step')[0]?.textContent?.trim() ?? '';
  const alter = Number(children(pitch, 'alter')[0]?.textContent?.trim() ?? '0');
  const octave = children(pitch, 'octave')[0]?.textContent?.trim() ?? '';
  const acc = alter > 0 ? '#'.repeat(alter) : alter < 0 ? 'b'.repeat(-alter) : '';
  return `${step}${acc}${octave}`;
}

function stripFingering(doc: Document): number {
  const all = (name: string) => [...doc.getElementsByTagName(name)];
  let removed = 0;
  for (const el of all('fingering')) {
    remove(el);
    removed++;
  }
  for (const name of ['technical', 'notations'])
    for (const el of all(name)) if (el.children.length === 0) remove(el);
  return removed;
}

function applyAuditedFingering(doc: Document, manifest: Manifest): number {
  if (!manifest.fingering) return 0;
  const root = doc.documentElement;
  const parts = children(root, 'part');
  if (parts.length === 0) throw new Error('no <part> in document');
  const measures = children(parts[0]!, 'measure');
  let added = 0;
  for (const [miStr, byNote] of Object.entries(manifest.fingering.notes)) {
    const mi = Number(miStr);
    const measure = measures[mi];
    if (!measure) throw new Error(`measure index ${mi} out of range (${measures.length})`);
    const notes = children(measure, 'note');
    for (const [niStr, entry] of Object.entries(byNote)) {
      const ni = Number(niStr);
      const note = notes[ni];
      if (!note) throw new Error(`m${mi} note index ${ni} out of range (${notes.length})`);
      const actualPitch = notePitchString(note);
      if (actualPitch !== entry.pitch)
        throw new Error(`m${mi} #${ni}: expected pitch ${entry.pitch}, found ${actualPitch}`);
      if (!/^[1-5](?:-[1-5])?$/.test(entry.finger))
        throw new Error(`m${mi} #${ni}: invalid finger ${entry.finger}`);
      const staff = children(note, 'staff')[0]?.textContent?.trim() ?? '1';
      const placement = entry.placement ?? (staff === '1' ? 'above' : 'below');
      const fingeringEl = make(doc, 'fingering', entry.finger, { placement });
      let notations = children(note, 'notations')[0];
      if (!notations) {
        const technical = indented(doc, make(doc, 'technical'), 6, [fingeringEl]);
        notations = indented(doc, make(doc, 'notations'), 5, [technical]);
        // Insert before trailing whitespace inside <note>.
        const last = note.lastChild;
        if (last && last.nodeType === last.TEXT_NODE && !last.textContent?.trim()) {
          note.insertBefore(notations, last);
          note.insertBefore(doc.createTextNode('\n        '), notations);
        } else {
          note.append(
            doc.createTextNode('\n        '),
            notations,
            doc.createTextNode('\n        '),
          );
        }
      } else {
        let technical = children(notations, 'technical')[0];
        if (!technical) {
          technical = indented(doc, make(doc, 'technical'), 6, [fingeringEl]);
          const last = notations.lastChild;
          if (last && last.nodeType === last.TEXT_NODE && !last.textContent?.trim()) {
            notations.insertBefore(technical, last);
            notations.insertBefore(doc.createTextNode('\n          '), technical);
          } else {
            notations.append(
              doc.createTextNode('\n          '),
              technical,
              doc.createTextNode('\n          '),
            );
          }
        } else {
          const last = technical.lastChild;
          if (last && last.nodeType === last.TEXT_NODE && !last.textContent?.trim()) {
            technical.insertBefore(fingeringEl, last);
            technical.insertBefore(doc.createTextNode('\n            '), fingeringEl);
          } else {
            technical.append(
              doc.createTextNode('\n            '),
              fingeringEl,
              doc.createTextNode('\n            '),
            );
          }
        }
      }
      added++;
    }
  }
  return added;
}

function buildProvenance(
  doc: Document,
  manifest: Manifest,
  removedSummary: string,
  addedFingers: number,
) {
  const root = doc.documentElement;
  const all = (name: string) => [...doc.getElementsByTagName(name)];
  const supports = all('supports');
  for (const name of ['work', 'identification']) for (const el of children(root, name)) remove(el);
  // Remove existing top-level comments before rewriting provenance comment.
  for (const node of [...doc.childNodes])
    if (node.nodeType === node.COMMENT_NODE) node.parentNode?.removeChild(node);

  const work = indented(doc, make(doc, 'work'), 2, [
    make(doc, 'work-number', manifest.workNumber),
    make(doc, 'work-title', manifest.title),
  ]);
  const encoding = indented(doc, make(doc, 'encoding'), 3, [
    make(doc, 'encoder', manifest.uploader),
    make(doc, 'software', 'MuseScore 3.6.2'),
    make(doc, 'software', 'dacapo scripts/pieces/prepare-pdmx.ts'),
    make(doc, 'encoding-date', '2025-01-14'),
    ...supports,
  ]);
  const fingeringRights = manifest.fingering
    ? `Uploader fingering removed by the dacapo project. Fingering as printed in ${manifest.fingering.edition} (${manifest.fingering.sourceUrl}).`
    : 'Fingering removed by the dacapo project.';
  const fingeringSource = manifest.fingering
    ? ` Fingering from ${manifest.fingering.edition} (${manifest.fingering.sourceUrl}); ${manifest.fingering.verifiedBy}.`
    : '';
  const identification = indented(doc, make(doc, 'identification'), 2, [
    make(doc, 'creator', manifest.composer, { type: 'composer' }),
    make(
      doc,
      'rights',
      `Music: public domain. This encoding: ${manifest.uploader}, dedicated to the public domain ` +
        `(CC0 1.0) on MuseScore (${manifest.url}); from ${PDMX}. ${fingeringRights}`,
    ),
    encoding,
    make(
      doc,
      'source',
      `MuseScore score ${manifest.pdmx} (${manifest.url}), as exported in ${PDMX}, file ` +
        `${manifest.zenodoPath} (sha256 ${manifest.sha256}). Checked note for note against ` +
        `${manifest.checkedAgainst}.${fingeringSource}`,
    ),
  ]);
  const first = root.firstElementChild;
  root.insertBefore(work, first);
  root.insertBefore(doc.createTextNode('\n  '), first);
  root.insertBefore(identification, first);
  root.insertBefore(doc.createTextNode('\n  '), first);

  const fingeringComment = manifest.fingering
    ? `; ${addedFingers} audited fingerings applied from ${manifest.fingering.edition}`
    : '';
  const cutComment =
    manifest.cutAfterMeasure !== null
      ? `, cut after measure index ${manifest.cutAfterMeasure}`
      : '';
  const comment = doc.createComment(
    ` ${manifest.composer}, ${manifest.title} (${manifest.workNumber}). CC0 encoding by ` +
      `${manifest.uploader}, via PDMX; prepared for dacapo by scripts/pieces/prepare-pdmx.ts ` +
      `(${removedSummary}${cutComment}${fingeringComment}). `,
  );
  doc.insertBefore(comment, root);
}

function serialize(doc: Document): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n${serializeXml(doc)
    .replace(/><!--/, '>\n<!--')
    .replace(/--><score-partwise/, '-->\n<score-partwise')
    .replace(/(<score-partwise[^>]*>)\s*<work>/, '$1\n  <work>')}\n`;
}

function loadManifest(id: string): Manifest {
  return JSON.parse(readFileSync(new URL(`pdmx/${id}.json`, here), 'utf8')) as Manifest;
}

function prepareFromMxl(id: string, input: string): { out: string; summary: string } {
  const manifest = loadManifest(id);
  const bytes = readFileSync(input);
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== manifest.sha256)
    throw new Error(`${input}: sha256 ${hash}, expected ${manifest.sha256}`);

  const doc = parseXml(musicXmlFromBytes(new Uint8Array(bytes), parseXml));
  const root = doc.documentElement;
  const all = (name: string) => [...doc.getElementsByTagName(name)];

  const removed = stripFingering(doc);

  // One movement only.
  if (manifest.cutAfterMeasure !== null) {
    for (const part of children(root, 'part')) {
      const measures = children(part, 'measure');
      for (const m of measures.slice(manifest.cutAfterMeasure + 1)) remove(m);
      const lastMeasure = measures[manifest.cutAfterMeasure]!;
      for (const b of children(lastMeasure, 'barline'))
        if (b.getAttribute('location') === 'right') remove(b);
      const barline = indented(doc, make(doc, 'barline', undefined, { location: 'right' }), 4, [
        make(doc, 'bar-style', 'light-heavy'),
      ]);
      lastMeasure.append(barline, doc.createTextNode('\n      '));
    }
  }

  for (const direction of all('direction'))
    if (manifest.removeDirections.some((text) => direction.textContent?.includes(text)))
      remove(direction);

  // Title blocks on the page: the app shows the title itself.
  for (const el of children(root, 'credit')) remove(el);
  for (const name of ['movement-title', 'movement-number'])
    for (const el of children(root, name)) remove(el);

  const added = applyAuditedFingering(doc, manifest);
  buildProvenance(doc, manifest, `${removed} fingerings removed`, added);
  const out = serialize(doc);
  const score = parseMusicXml(parseXml(out));
  if (!manifest.fingering && /<fingering\b/.test(out)) throw new Error('fingering left behind');
  return {
    out,
    summary:
      `${score.measures.length} measures, ${score.notes.length} notes, ` +
      `${removed} uploader fingerings removed, ${added} audited fingerings applied`,
  };
}

function reapplyFingering(id: string): { out: string; summary: string } {
  const manifest = loadManifest(id);
  const target = new URL(`../../src/pieces/library/${id}.musicxml`, here);
  const existing = readFileSync(target, 'utf8');
  // Preserve the original uploader-fingering-removed count from the existing file comment.
  const removedMatch = /(\d+ fingerings removed)/.exec(existing);
  const removedSummary = removedMatch ? removedMatch[1]! : 'uploader fingerings removed';

  const doc = parseXml(existing);
  stripFingering(doc);
  const added = applyAuditedFingering(doc, manifest);
  buildProvenance(doc, manifest, removedSummary, added);
  const out = serialize(doc);
  const score = parseMusicXml(parseXml(out));
  const actualCount = (out.match(/<fingering\b/g) ?? []).length;
  if (actualCount !== added)
    throw new Error(`${id}: expected ${added} <fingering> elements, found ${actualCount}`);
  return {
    out,
    summary: `${score.measures.length} measures, ${score.notes.length} notes, ${added} audited fingerings applied`,
  };
}

const args = process.argv.slice(2);
if (args[0] === '--check') {
  const ids = readdirSync(pdmxDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5))
    .sort();
  const stale: string[] = [];
  for (const id of ids) {
    const target = new URL(`../../src/pieces/library/${id}.musicxml`, here);
    const committed = readFileSync(target, 'utf8');
    const { out } = reapplyFingering(id);
    if (committed !== out) stale.push(`${id}.musicxml`);
  }
  if (stale.length > 0) {
    console.error(`out of date: ${stale.join(', ')}`);
    process.exit(1);
  }
  console.log(`up to date: ${ids.join(', ')}`);
} else if (args[0] === '--apply-fingering') {
  const ids =
    args.length > 1
      ? args.slice(1)
      : readdirSync(pdmxDir)
          .filter((f) => f.endsWith('.json'))
          .map((f) => f.slice(0, -5))
          .sort();
  for (const id of ids) {
    const { out, summary } = reapplyFingering(id);
    const target = new URL(`../../src/pieces/library/${id}.musicxml`, here);
    writeFileSync(target, out);
    console.log(`wrote src/pieces/library/${id}.musicxml: ${summary}`);
  }
} else {
  const [id, input] = args;
  if (!id || !input) {
    console.error('usage: prepare-pdmx.ts <id> <file.mxl> | --apply-fingering [id ...] | --check');
    process.exit(2);
  }
  const { out, summary } = prepareFromMxl(id, input);
  const target = new URL(`../../src/pieces/library/${id}.musicxml`, here);
  writeFileSync(target, out);
  console.log(`wrote src/pieces/library/${id}.musicxml: ${summary}`);
}
