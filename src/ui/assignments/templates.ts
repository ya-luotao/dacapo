import type { KnownTask } from '../../core/assignmentRecords.ts';
import type { MessageKey } from '../../i18n/index.ts';
import { BUILT_IN } from '../../pieces/library/index.ts';

export type AssignmentTemplateId = 'beginner' | 'reading' | 'repertoire';

export const ASSIGNMENT_TEMPLATE_IDS: readonly AssignmentTemplateId[] = [
  'beginner',
  'reading',
  'repertoire',
];

export interface AssignmentTemplateDraft {
  id: AssignmentTemplateId;
  title: string;
  note: string;
  tasks: KnownTask[];
}

type Translator = (key: MessageKey) => string;

function builtInPiece(id: string) {
  const meta = BUILT_IN.find((piece) => piece.id === id);
  if (!meta) throw new Error(`Unknown built-in piece in assignment template: ${id}`);
  return meta;
}

/**
 * Practical starting templates for teachers and self-learners. Every built-in piece's checksum
 * and `pass` step count is verified against the library MusicXML by `templates.test.ts`.
 */
export function buildAssignmentTemplate(
  id: AssignmentTemplateId,
  t: Translator,
): AssignmentTemplateDraft {
  switch (id) {
    case 'beginner': {
      const ode = builtInPiece('beethoven-ode-to-joy');
      return {
        id,
        title: t('assignments.template.beginner.title'),
        note: t('assignments.template.beginner.note'),
        tasks: [
          { kind: 'lesson', id: 't1', slug: 'staff' },
          { kind: 'level', id: 't2', family: 'notes', level: 'L1', goal: 3 },
          { kind: 'scale', id: 't3', exercise: 'major:C:1:right', click: null, runs: 3 },
          {
            kind: 'piece',
            id: 't4',
            piece: {
              id: ode.id,
              title: t('library.beethoven-ode-to-joy.title'),
              composer: t('library.beethoven-ode-to-joy.composer'),
              checksum: ode.facts.checksum,
            },
            bars: { from: 0, to: 3, fromLabel: '1', toLabel: '4' },
            hands: 'right',
            mode: 'wait',
            tempo: 100,
            runs: 3,
            pass: { play: 15, skip: 15 },
          },
          { kind: 'minutes', id: 't5', minutes: 10, days: 5 },
        ],
      };
    }
    case 'reading':
      return {
        id,
        title: t('assignments.template.reading.title'),
        note: t('assignments.template.reading.note'),
        tasks: [
          { kind: 'level', id: 't1', family: 'notes', level: 'L3', goal: 3 },
          { kind: 'level', id: 't2', family: 'rhythm', level: 'R2', goal: 3 },
          { kind: 'level', id: 't3', family: 'sight', level: 'F1', goal: 2 },
          { kind: 'level', id: 't4', family: 'interval', level: 'I1', goal: 2 },
          { kind: 'minutes', id: 't5', minutes: 15, days: 5 },
        ],
      };
    case 'repertoire': {
      const minuet = builtInPiece('petzold-minuet-in-g');
      const piece = {
        id: minuet.id,
        title: t('library.petzold-minuet-in-g.title'),
        composer: t('library.petzold-minuet-in-g.composer'),
        checksum: minuet.facts.checksum,
      };
      const bars = { from: 0, to: 7, fromLabel: '1', toLabel: '8' };
      return {
        id,
        title: t('assignments.template.repertoire.title'),
        note: t('assignments.template.repertoire.note'),
        tasks: [
          {
            kind: 'scale',
            id: 't1',
            exercise: 'major:G:1:both',
            click: { bpm: 60, perBeat: 2 },
            runs: 3,
          },
          {
            kind: 'piece',
            id: 't2',
            piece,
            bars,
            hands: 'right',
            mode: 'wait',
            tempo: 100,
            runs: 3,
            goal: { measure: 'right', percent: 90 },
            pass: { play: 32, skip: 32 },
          },
          {
            kind: 'piece',
            id: 't3',
            piece,
            bars,
            hands: 'left',
            mode: 'wait',
            tempo: 100,
            runs: 3,
            goal: { measure: 'right', percent: 90 },
            pass: { play: 15, skip: 15 },
          },
          {
            kind: 'piece',
            id: 't4',
            piece,
            bars,
            hands: 'both',
            mode: 'rhythm',
            tempo: 80,
            runs: 2,
            goal: { measure: 'inTime', percent: 85 },
            pass: { play: 36, skip: 36 },
          },
          { kind: 'minutes', id: 't5', minutes: 20, days: 5 },
        ],
      };
    }
  }
}
