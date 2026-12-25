// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { passSteps } from '../../core/assignments.ts';
import { encodeShare, parseAssignment, shareLink } from '../../core/assignmentShare.ts';
import { parseMusicXml } from '../../core/musicxml.ts';
import { pieceChecksum } from '../../core/pieceRecords.ts';
import { encodeQr } from '../../core/qr.ts';
import { en } from '../../i18n/en.ts';
import { isBuiltInId, loadBuiltIn } from '../../pieces/library/index.ts';
import { ASSIGNMENT_TEMPLATE_IDS, buildAssignmentTemplate } from './templates.ts';

const t = (key: keyof typeof en) => en[key];

describe('assignment templates', () => {
  it.each(ASSIGNMENT_TEMPLATE_IDS)(
    'template %s builds a valid, link- and QR-shareable assignment matching real scores',
    async (id) => {
      const draft = buildAssignmentTemplate(id, t);
      expect(draft.title.trim()).not.toBe('');
      expect(draft.note.trim()).not.toBe('');
      expect(draft.tasks.length).toBeGreaterThanOrEqual(4);

      const now = 1_770_000_000_000;
      const assignment = {
        id: `template-${id}`,
        title: draft.title,
        note: draft.note,
        teacher: 'Teacher',
        start: '2026-10-05' as const,
        due: '2026-10-11' as const,
        tasks: draft.tasks,
        createdAt: now,
        updatedAt: now,
      };
      const parsed = parseAssignment(assignment);
      expect(parsed).toEqual(assignment);

      // Every piece task matches its real library MusicXML score (checksum, labels, pass steps).
      for (const task of draft.tasks) {
        if (task.kind !== 'piece') continue;
        expect(isBuiltInId(task.piece.id)).toBe(true);
        if (!isBuiltInId(task.piece.id)) continue;
        const xml = await loadBuiltIn(task.piece.id);
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const score = parseMusicXml(doc);
        expect(task.piece.checksum).toBe(pieceChecksum(score));
        const loop = task.bars ? { from: task.bars.from, to: task.bars.to } : null;
        if (task.bars) {
          expect(task.bars.fromLabel).toBe(score.measures[task.bars.from]!.number);
          expect(task.bars.toLabel).toBe(score.measures[task.bars.to]!.number);
        }
        expect(task.pass).toEqual(passSteps(score, task.hands, loop));
      }

      // Must deflate into a link and fit in a scannable QR code.
      const data = encodeShare({ kind: 'assignment', assignment: parsed!, pieces: [] });
      expect(data).not.toBeNull();
      const qr = encodeQr(shareLink('https://playdacapo.com/', data!));
      expect(qr).not.toBeNull();
      expect(qr!.version).toBeLessThanOrEqual(22);
    },
  );
});
