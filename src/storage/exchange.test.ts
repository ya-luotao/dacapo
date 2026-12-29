import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { recoverEarSummary, type EarAnswer } from '../core/earSession.ts';
import type { GoalHistory } from '../core/goal.ts';
import type { SessionRecord } from '../core/log.ts';
import { takeChunkId } from '../core/takes.ts';
import { tunePrompt } from '../core/tunes.ts';
import { openDacapoDB, type DacapoDB } from './db.ts';
import {
  buildExport,
  EXPORT_VERSION,
  MAX_IMPORT_LESSONS,
  exportFileName,
  exportText,
  parseImport,
  planImport,
  type ExportFile,
  type ParsedImport,
  type Preferences,
} from './exchange.ts';
import {
  resetIndexedDB,
  sampleAnswer,
  sampleAssignment,
  sampleData,
  sampleEarSession,
  sampleEchoAnswer,
  sampleHeadline,
  sampleNamedAnswer,
  samplePiece,
  sampleRhythmRun,
  sampleRun,
  sampleScaleSession,
  sampleTake,
  sampleCadenceSession,
  sampleChordSymbolAnswers,
  sampleHarmonySession,
  sampleTheoryAnswers,
  sampleTheorySession,
  sampleRhythmAnswers,
  sampleRhythmSession,
  sampleSightSession,
  sampleImprovSession,
  sampleKeyboardRun,
  sampleRhythmEarChoice,
  sampleRhythmEarSession,
  sampleRhythmEarTaps,
  sampleReport,
  sampleStoredAssignment,
  sampleStoredReport,
  sampleTuneSession,
  T0,
} from './fixtures.ts';
import { createIndexedDbRepository, type PracticeRepository } from './repository.ts';
import { validateLesson, validatePieceStep, validateSession } from './validate.ts';
import { validatePieceSession21, validatePieceStep21 } from './validate21.ts';

const PREFS: Preferences = { locale: 'zh-CN', theme: 'dark' };
const NOW = Date.UTC(2026, 8, 25, 8, 30);

let dbs: DacapoDB[] = [];

async function freshRepository(): Promise<PracticeRepository> {
  resetIndexedDB();
  const db = await openDacapoDB();
  dbs.push(db);
  return createIndexedDbRepository(db);
}

async function exportOf(repo: PracticeRepository, now = NOW): Promise<ExportFile> {
  const data = await repo.load();
  const [pieceSteps, scaleRuns, takes] = await Promise.all([
    repo.allPieceSteps(),
    repo.allScaleRuns(),
    repo.allTakes(),
  ]);
  return buildExport({ ...data, pieceSteps, scaleRuns, takes }, PREFS, {
    now,
    appVersion: '0.0.0',
  });
}

function parsed(text: string): ParsedImport {
  const result = parseImport(text);
  if (!result.ok) throw new Error(`Import failed: ${result.error.kind}`);
  return result.value;
}

function fileWith(patch: Record<string, unknown>): string {
  const { sessions, attempts } = sampleData();
  return JSON.stringify({
    format: 'dacapo',
    version: 1,
    exportedAt: new Date(NOW).toISOString(),
    app: { version: '0.0.0' },
    preferences: PREFS,
    sessions,
    attempts,
    noteStats: [],
    ...patch,
  });
}

beforeEach(() => {
  dbs = [];
});

afterEach(() => {
  for (const db of dbs) db.close();
});

describe('export', () => {
  it('writes the versioned file with preferences and every record', async () => {
    const repo = await freshRepository();
    const { sessions, attempts } = sampleData();
    await repo.merge({
      sessions,
      attempts,
      pieces: [],
      pieceSteps: [],
      scaleRuns: [],
      answers: [],
      takes: [],
      assignments: [],
      lessons: [],
    });
    const file = await exportOf(repo);
    expect(file).toMatchObject({
      format: 'dacapo',
      version: EXPORT_VERSION,
      exportedAt: '2026-09-25T08:30:00.000Z',
      app: { version: '0.0.0' },
      preferences: PREFS,
    });
    expect(file.sessions.map((s) => s.id)).toEqual(['s1', 's2', 'f1']);
    expect(file.attempts).toEqual(attempts);
    expect(file.pieces).toEqual([]);
    expect(file.noteStats.map((s) => s.key)).toEqual([
      'C4@treble',
      'D4@treble',
      'E4@treble',
      'F4@treble',
      'G4@treble',
    ]);
    expect(JSON.parse(JSON.stringify(file))).toEqual(file);
  });

  it('names the file after the local date', () => {
    const lateEvening = Date.UTC(2026, 8, 24, 23, 30);
    expect(exportFileName(lateEvening, 'UTC')).toBe('dacapo-2026-09-24.json');
    expect(exportFileName(lateEvening, 'Asia/Shanghai')).toBe('dacapo-2026-09-25.json');
  });
});

describe('export → import', () => {
  it('round-trips into an empty database exactly', async () => {
    const source = await freshRepository();
    const { sessions, attempts } = sampleData();
    for (const attempt of attempts) await source.addAttempt(attempt);
    for (const session of sessions) await source.putSession(session);
    await source.putPiece(samplePiece(2, { hands: { '0.1': 'left' }, warnings: ['ornaments'] }));
    await source.putPiece(samplePiece(1));
    const runs = [
      sampleRun('r1', 6),
      sampleRun('r2', 4, { pieceId: 'p1', hands: 'both' }),
      sampleRhythmRun('r3', 5),
    ];
    for (const { steps, session } of runs) {
      for (const step of steps) await source.addPieceStep(step, null);
      await source.putSession({
        ...session,
        loop: { from: 2, to: 3, fromLabel: '3', toLabel: '4' },
      });
    }
    const scales = [
      sampleScaleSession('k1', 3),
      sampleScaleSession('k2', 2, { exercise: 'harmonicMinor:G#:2:left', startedAt: T0 - 90_000 }),
    ];
    for (const { runs, session } of scales) {
      for (const run of runs) await source.addScaleRun(run, session);
    }
    const takes = [
      sampleTake('r1', 0),
      sampleTake('r1', 1),
      sampleTake('r3', 0, { mode: 'rhythm', latency: 23, startedAt: T0 - 5000 }),
    ];
    for (const chunk of takes) await source.addTake(chunk);
    const exported = await exportOf(source);
    expect(exported.takes.map((c) => c.id)).toEqual(['r3:take:000', 'r1:take:000', 'r1:take:001']);
    expect(exported.pieces.map((p) => p.id)).toEqual(['p1', 'p2']);
    expect(exported.pieceSteps).toHaveLength(15);
    expect(exported.pieceSteps.filter((s) => s.mode === 'rhythm')).toHaveLength(5);
    expect(exported.sessions.filter((s) => s.kind === 'piece')).toHaveLength(3);
    expect(exported.sessions.filter((s) => s.kind === 'scale')).toHaveLength(2);
    expect(exported.scaleRuns.map((r) => r.id)).toEqual(['k2:0', 'k2:1', 'k1:0', 'k1:1', 'k1:2']);

    const target = await freshRepository();
    // Numbers stay on one line in the file (a take's events above all), and it reads the same.
    const text = exportText(exported);
    expect(text).toContain('[0,64,127]');
    expect(JSON.parse(text)).toEqual(exported);
    const file = parsed(text);
    expect(file.invalid).toEqual([]);
    expect(file.preferences).toEqual(PREFS);
    expect(await target.merge(file)).toEqual({
      sessions: 8,
      attempts: attempts.length,
      pieces: 2,
      pieceSteps: 15,
      scaleRuns: 5,
      answers: 0,
      takes: 3,
      assignments: 0,
      lessons: 0,
    });
    expect(await exportOf(target)).toEqual(exported);
    expect(await target.load()).toEqual(await source.load());
    expect(await target.allPieceSteps()).toEqual(await source.allPieceSteps());
    expect(await target.allScaleRuns()).toEqual(await source.allScaleRuns());
    expect(await target.allTakes()).toEqual(await source.allTakes());
  });

  it('importing the same file twice changes nothing', async () => {
    const repo = await freshRepository();
    const text = fileWith({});
    const file = parsed(text);
    await repo.merge(file);
    const once = await repo.load();
    expect(await repo.merge(file)).toEqual({
      sessions: 0,
      attempts: 0,
      pieces: 0,
      pieceSteps: 0,
      scaleRuns: 0,
      answers: 0,
      takes: 0,
      assignments: 0,
      lessons: 0,
    });
    expect(await repo.load()).toEqual(once);
  });

  it('rebuilds note stats from the attempts instead of trusting the file', async () => {
    const repo = await freshRepository();
    const forged = [
      {
        key: 'C4@treble',
        attempts: 999,
        correct: 999,
        errors: 0,
        ewmaMs: 1,
        lastSeen: 0,
        recent: [],
      },
    ];
    const file = parsed(fileWith({ noteStats: forged }));
    await repo.merge(file);
    const { stats } = await repo.load();
    expect(stats['C4@treble']!.attempts).toBe(
      sampleData().attempts.filter((a) => a.note === 'C4@treble').length,
    );
  });
});

describe('parseImport', () => {
  it('refuses text that is not JSON', () => {
    expect(parseImport('{"format": "dacapo",')).toEqual({
      ok: false,
      error: { kind: 'malformed' },
    });
    expect(parseImport('')).toEqual({ ok: false, error: { kind: 'malformed' } });
  });

  it.each([
    ['an array', '[]'],
    ['another format', fileWith({ format: 'other-app' })],
    ['no format', fileWith({ format: undefined })],
    ['a version that is not a number', fileWith({ version: '1' })],
    ['version 0', fileWith({ version: 0 })],
    ['a fractional version', fileWith({ version: 1.5 })],
    ['no sessions', fileWith({ sessions: undefined })],
    ['attempts that are not a list', fileWith({ attempts: {} })],
  ])('refuses %s as the wrong format', (_name, text) => {
    expect(parseImport(text)).toEqual({ ok: false, error: { kind: 'wrong-format' } });
  });

  it('refuses a file from a newer version', () => {
    expect(parseImport(fileWith({ version: EXPORT_VERSION + 1 }))).toEqual({
      ok: false,
      error: { kind: 'future-version', version: EXPORT_VERSION + 1 },
    });
  });

  it('keeps the good records and reports every bad one with its position and field', () => {
    const { sessions, attempts } = sampleData();
    const text = fileWith({
      sessions: [
        sessions[0],
        { ...sessions[1], level: 'L9' },
        'not a session',
        { ...sessions[2], kind: 'jam' },
        { ...sessions[2], endedAt: sessions[2]!.startedAt - 1 },
        sessions[2],
        sessions[2],
      ],
      attempts: [
        attempts[0],
        { ...attempts[1], note: 'H4@treble' },
        { ...attempts[2], ms: -5 },
        { ...attempts[3], correct: !attempts[3]!.correct },
        { ...attempts[4], target: 61 },
        { ...attempts[5], id: '' },
        null,
        attempts[6],
      ],
    });
    const file = parsed(text);
    expect(file.sessions.map((s) => s.id)).toEqual(['s1', 'f1']);
    expect(file.attempts).toEqual([attempts[0], attempts[6]]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'record', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'kind', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'endedAt', problem: 'invalid' },
      { collection: 'sessions', index: 6, field: 'id', problem: 'duplicate' },
      { collection: 'attempts', index: 1, field: 'note', problem: 'invalid' },
      { collection: 'attempts', index: 2, field: 'ms', problem: 'invalid' },
      { collection: 'attempts', index: 3, field: 'correct', problem: 'invalid' },
      { collection: 'attempts', index: 4, field: 'target', problem: 'invalid' },
      { collection: 'attempts', index: 5, field: 'id', problem: 'invalid' },
      { collection: 'attempts', index: 6, field: 'record', problem: 'invalid' },
    ]);
  });

  it('drops unknown fields from valid records', () => {
    const { attempts } = sampleData();
    const file = parsed(fileWith({ attempts: [{ ...attempts[0], secret: 'x' }] }));
    expect(file.attempts).toEqual([attempts[0]]);
  });

  it('reports invalid preferences and leaves them out', () => {
    const file = parsed(fileWith({ preferences: { locale: 'fr', theme: 'dark' } }));
    expect(file.preferences).toBeNull();
    expect(file.invalid).toEqual([
      { collection: 'preferences', index: 0, field: 'locale', problem: 'invalid' },
    ]);
    expect(
      parsed(fileWith({ preferences: { locale: null, theme: 'system' } })).preferences,
    ).toEqual({ locale: null, theme: 'system' });
    expect(parsed(fileWith({ preferences: undefined })).preferences).toBeNull();
  });

  it.each(['en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'de'])(
    'accepts the %s locale in preferences',
    (locale) => {
      const file = parsed(fileWith({ preferences: { locale, theme: 'light' } }));
      expect(file.preferences).toEqual({ locale, theme: 'light' });
      expect(file.invalid).toEqual([]);
    },
  );

  // The daily goal (docs/PERSONAL.md): its changes go with the preferences, each with its day.
  it('exports the daily goal with the preferences and reads it back', async () => {
    const repo = await freshRepository();
    const data = await repo.load();
    const records = { ...data, pieceSteps: [], scaleRuns: [], takes: [] };
    const goal: GoalHistory = [
      ['2026-09-10', 20],
      ['2026-09-24', 10],
    ];
    const file = buildExport(records, { ...PREFS, goal }, { now: NOW, appVersion: '0.0.0' });
    expect(file.preferences).toEqual({ ...PREFS, goal });
    const back = parsed(exportText(file));
    expect(back.preferences).toEqual({ ...PREFS, goal });
    expect(back.invalid).toEqual([]);
    // No goal chosen: the file says so, as a history without a change.
    const none = buildExport(records, { ...PREFS, goal: [] }, { now: NOW, appVersion: '0.0.0' });
    expect(parsed(exportText(none)).preferences).toEqual({ ...PREFS, goal: [] });
    // The file's version is the one it had: an older build reads the language and the theme.
    expect(file.version).toBe(EXPORT_VERSION);
  });

  it('reads a file from before the goal could be chosen as saying nothing of it', () => {
    const file = parsed(fileWith({}));
    expect(file.preferences).toEqual(PREFS);
    expect(file.preferences).not.toHaveProperty('goal');
    expect(file.invalid).toEqual([]);
  });

  it('reads the goal’s changes in order, and lists a goal it cannot read', () => {
    const outOfOrder = parsed(
      fileWith({
        preferences: {
          ...PREFS,
          goal: [
            ['2026-09-24', 10],
            ['2026-09-10', 20],
          ],
        },
      }),
    );
    expect(outOfOrder.preferences?.goal).toEqual([
      ['2026-09-10', 20],
      ['2026-09-24', 10],
    ]);
    for (const goal of [[['2026-09-10', 25]], [['2026-02-30', 20]], 20, null, 'twenty']) {
      const file = parsed(fileWith({ preferences: { ...PREFS, goal } }));
      expect(file.preferences, JSON.stringify(goal)).toBeNull();
      expect(file.invalid).toEqual([
        { collection: 'preferences', index: 0, field: 'goal', problem: 'invalid' },
      ]);
    }
  });

  it('keeps the note names with the preferences, and writes them back', () => {
    const nothing = {
      sessions: [],
      attempts: [],
      stats: {},
      pieces: [],
      pieceSteps: [],
      scaleRuns: [],
      answers: [],
      takes: [],
      assignments: [],
      lessons: [],
    };
    for (const noteNames of ['letters', 'solfege'] as const) {
      const prefs = { locale: 'ja', theme: 'dark', noteNames } as const;
      const file = parsed(fileWith({ preferences: prefs }));
      expect(file.preferences).toEqual(prefs);
      expect(file.invalid).toEqual([]);
      const written = buildExport(nothing, prefs, { now: NOW, appVersion: '0.1.0' });
      expect(written.preferences).toEqual(prefs);
      expect(parsed(exportText(written)).preferences).toEqual(prefs);
    }
  });

  it('reads a file from before the note names as it always did: none, which means letters', () => {
    const file = parsed(fileWith({ preferences: { locale: 'ko', theme: 'light' } }));
    expect(file.preferences).toEqual({ locale: 'ko', theme: 'light' });
    expect(file.preferences).not.toHaveProperty('noteNames');
  });

  it('reports note names it does not know, as it does a language', () => {
    const file = parsed(
      fileWith({ preferences: { locale: null, theme: 'dark', noteNames: 'numbers' } }),
    );
    expect(file.preferences).toBeNull();
    expect(file.invalid).toEqual([
      { collection: 'preferences', index: 0, field: 'noteNames', problem: 'invalid' },
    ]);
  });

  it('leaves a preference it does not know out, so a later build’s file still imports', () => {
    // What a build from before the note names does with `noteNames`: the language and the theme
    // are read, the rest is left, and nothing is reported.
    const file = parsed(
      fileWith({ preferences: { locale: 'en', theme: 'light', somethingLater: [1, 2] } }),
    );
    expect(file.preferences).toEqual({ locale: 'en', theme: 'light' });
    expect(file.invalid).toEqual([]);
  });

  it('reads the export date and app version when present', () => {
    const file = parsed(fileWith({ app: 'x', exportedAt: 5 }));
    expect(file).toMatchObject({ exportedAt: null, appVersion: null, version: 1 });
    expect(parsed(fileWith({}))).toMatchObject({
      exportedAt: '2026-09-25T08:30:00.000Z',
      appVersion: '0.0.0',
    });
  });
});

describe('planImport', () => {
  it('counts new, already present and invalid records', () => {
    const { sessions, attempts } = sampleData();
    const file = parsed(
      fileWith({ attempts: [...attempts, { ...attempts[0], id: 'zz', at: -1 }] }),
    );
    const plan = planImport(file, {
      sessionIds: new Set(['s1']),
      attemptIds: new Set(attempts.slice(0, 4).map((a) => a.id)),
      pieceIds: new Set(),
      pieceStepIds: new Set(),
      scaleRunIds: new Set(),
      answerIds: new Set(),
      takeIds: new Set<string>(),
      assignmentIds: new Set<string>(),
      lessons: [],
    });
    expect(plan).toEqual({
      sessions: { new: sessions.length - 1, present: 1, invalid: 0 },
      attempts: { new: attempts.length - 4, present: 4, invalid: 1 },
      pieces: { new: 0, present: 0, invalid: 0 },
      pieceSteps: { new: 0, present: 0, invalid: 0 },
      scaleRuns: { new: 0, present: 0, invalid: 0 },
      answers: { new: 0, present: 0, invalid: 0 },
      takes: { new: 0, present: 0, invalid: 0 },
      assignments: { new: 0, present: 0, invalid: 0 },
      lessons: { new: 0, present: 0, invalid: 0 },
    });
  });

  it('counts takes too, and lists a chunk that is not one', () => {
    const takes = [sampleTake('r1', 0), sampleTake('r1', 1), sampleTake('r2', 0)];
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        answers: [],
        takes: [
          ...takes,
          { ...takes[0]!, id: 'x', events: [[0, 1, 60, 80]] },
          { ...sampleTake('r3', 0), events: [] },
        ],
      }),
    );
    expect(file.invalid).toEqual([
      { collection: 'takes', index: 3, field: 'events', problem: 'invalid' },
      { collection: 'takes', index: 4, field: 'events', problem: 'invalid' },
    ]);
    const plan = planImport(file, {
      sessionIds: new Set(),
      attemptIds: new Set(),
      pieceIds: new Set(),
      pieceStepIds: new Set(),
      scaleRunIds: new Set(),
      answerIds: new Set(),
      takeIds: new Set([takes[1]!.id]),
      assignmentIds: new Set<string>(),
      lessons: [],
    });
    expect(plan.takes).toEqual({ new: 2, present: 1, invalid: 2 });
  });

  it('counts step records too', () => {
    const { steps } = sampleRun('r1', 4);
    const file = parsed(fileWith({ version: 3, pieces: [], pieceSteps: steps }));
    const plan = planImport(file, {
      sessionIds: new Set(),
      attemptIds: new Set(),
      pieceIds: new Set(),
      pieceStepIds: new Set([steps[0]!.id]),
      scaleRunIds: new Set(),
      answerIds: new Set(),
      takeIds: new Set<string>(),
      assignmentIds: new Set<string>(),
      lessons: [],
    });
    expect(plan.pieceSteps).toEqual({ new: 3, present: 1, invalid: 0 });
  });

  it('counts scale runs too', () => {
    const { runs, session } = sampleScaleSession('k1', 3);
    const file = parsed(
      fileWith({
        version: 5,
        pieces: [],
        pieceSteps: [],
        sessions: [session],
        scaleRuns: [...runs, { ...runs[0]!, id: 'bad', keys: [] }],
        answers: [],
      }),
    );
    const plan = planImport(file, {
      sessionIds: new Set(),
      attemptIds: new Set(),
      pieceIds: new Set(),
      pieceStepIds: new Set(),
      scaleRunIds: new Set([runs[2]!.id]),
      answerIds: new Set(),
      takeIds: new Set<string>(),
      assignmentIds: new Set<string>(),
      lessons: [],
    });
    expect(plan.sessions).toEqual({ new: 1, present: 0, invalid: 0 });
    expect(plan.scaleRuns).toEqual({ new: 2, present: 1, invalid: 1 });
  });

  it('counts pieces too', () => {
    const file = parsed(
      fileWith({ version: 2, pieces: [samplePiece(1), samplePiece(2), { id: 'bad' }] }),
    );
    const plan = planImport(file, {
      sessionIds: new Set(),
      attemptIds: new Set(),
      pieceIds: new Set(['p2']),
      pieceStepIds: new Set(),
      scaleRunIds: new Set(),
      answerIds: new Set(),
      takeIds: new Set<string>(),
      assignmentIds: new Set<string>(),
      lessons: [],
    });
    expect(plan.pieces).toEqual({ new: 1, present: 1, invalid: 1 });
  });
});

describe('versions', () => {
  it('imports a version 1 file, which has no pieces', () => {
    const file = parsed(fileWith({}));
    expect(file).toMatchObject({ version: 1, pieces: [], invalid: [] });
    expect(file.sessions).toHaveLength(3);
  });

  it('reads no pieces from a version 1 file whose pieces field is not a list', () => {
    expect(parsed(fileWith({ pieces: 'x' })).pieces).toEqual([]);
  });

  it('imports the pieces of a version 2 file and reports bad ones', () => {
    const good = samplePiece(1, { hands: { '0.1': 'right', '1.1': null }, warnings: ['jumps'] });
    const file = parsed(
      fileWith({
        version: 2,
        pieces: [
          good,
          { ...samplePiece(2), xml: '' },
          { ...samplePiece(3), hands: { piano: 'right' } },
          { ...samplePiece(4), warnings: ['something new'] },
          { ...samplePiece(5), importedAt: -1 },
          { ...good, title: 'Same id' },
          { ...samplePiece(6), extra: true },
        ],
      }),
    );
    expect(file.pieces.map((p) => p.id)).toEqual(['p1', 'p6']);
    expect(file.pieces[0]).toEqual(good);
    expect(file.pieces[1]).toEqual(samplePiece(6));
    expect(file.invalid).toEqual([
      { collection: 'pieces', index: 1, field: 'xml', problem: 'invalid' },
      { collection: 'pieces', index: 2, field: 'hands', problem: 'invalid' },
      { collection: 'pieces', index: 3, field: 'warnings', problem: 'invalid' },
      { collection: 'pieces', index: 4, field: 'importedAt', problem: 'invalid' },
      { collection: 'pieces', index: 5, field: 'id', problem: 'duplicate' },
    ]);
  });

  it('refuses a version 2 file without a pieces list', () => {
    expect(parseImport(fileWith({ version: 2 }))).toEqual({
      ok: false,
      error: { kind: 'wrong-format' },
    });
  });

  it('imports a version 2 file, which has no step records', () => {
    const file = parsed(fileWith({ version: 2, pieces: [samplePiece(1)], pieceSteps: 'x' }));
    expect(file).toMatchObject({ version: 2, pieceSteps: [], invalid: [] });
    expect(file.pieces).toEqual([samplePiece(1)]);
  });

  it('refuses a version 3 file without a list of step records', () => {
    expect(parseImport(fileWith({ version: 3, pieces: [] }))).toEqual({
      ok: false,
      error: { kind: 'wrong-format' },
    });
  });

  it('imports piece sessions and step records of a version 3 file and reports bad ones', () => {
    const { steps, session } = sampleRun('r1', 3);
    const file = parsed(
      fileWith({
        version: 3,
        pieces: [],
        sessions: [
          session,
          { ...session, id: 'x1', hands: 'feet' },
          { ...session, id: 'x2', loop: { from: 3, to: 1, fromLabel: '4', toLabel: '2' } },
          { ...session, id: 'x3', endedAt: session.startedAt - 1 },
        ],
        pieceSteps: [
          ...steps,
          { ...steps[0]!, id: 'y1', checksum: 'nothex!!' },
          { ...steps[0]!, id: 'y2', pass: 0 },
          { ...steps[0]!, id: 'y3', ms: Number.NaN },
          steps[1],
          { ...steps[2]!, id: 'y4', extra: 1 },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.pieceSteps).toEqual([...steps, { ...steps[2]!, id: 'y4' }]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'hands', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'loop', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'endedAt', problem: 'invalid' },
      { collection: 'pieceSteps', index: 3, field: 'checksum', problem: 'invalid' },
      { collection: 'pieceSteps', index: 4, field: 'pass', problem: 'invalid' },
      { collection: 'pieceSteps', index: 5, field: 'ms', problem: 'invalid' },
      { collection: 'pieceSteps', index: 6, field: 'id', problem: 'duplicate' },
    ]);
  });

  it('imports a version 3 file: its steps and sessions are wait mode’s', () => {
    const { steps, session } = sampleRun('r1', 3);
    const file = parsed(
      fileWith({ version: 3, pieces: [], sessions: [session], pieceSteps: steps }),
    );
    expect(file.invalid).toEqual([]);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.pieceSteps.every((s) => s.mode === undefined && s.notes === undefined)).toBe(true);
    expect(file.sessions).toEqual([session]);
  });

  it('imports rhythm steps and sessions of a version 4 file and reports bad ones', () => {
    const { steps, session } = sampleRhythmRun('r1', 3);
    const file = parsed(
      fileWith({
        version: 4,
        pieces: [],
        sessions: [
          session,
          { ...session, id: 'x1', rhythm: undefined },
          { ...session, id: 'x2', rhythm: { notes: 2, hits: 3, inTime: 1 } },
          { ...session, id: 'x3', mode: 'swing' },
          { ...sampleRun('w1', 1).session, id: 'x4', rhythm: { notes: 1, hits: 1, inTime: 1 } },
        ],
        pieceSteps: [
          ...steps,
          { ...steps[0]!, id: 'y1', notes: undefined },
          // More keys than a piano has. (No key at all is a step passed: see G6c below.)
          { ...steps[0]!, id: 'y2', notes: Array.from({ length: 89 }, () => steps[0]!.notes![0]) },
          { ...steps[0]!, id: 'y3', notes: [{ midi: 200, deviation: 3 }] },
          { ...steps[0]!, id: 'y4', notes: [{ midi: 60, deviation: 5000 }] },
          { ...steps[0]!, id: 'y5', mode: undefined },
          { ...steps[0]!, id: 'y6', notes: [{ midi: 60, deviation: null, extra: 1 }] },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.pieceSteps).toEqual([
      ...steps,
      { ...steps[0]!, id: 'y6', notes: [{ midi: 60, deviation: null }] },
    ]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'rhythm', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'rhythm', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'mode', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'rhythm', problem: 'invalid' },
      { collection: 'pieceSteps', index: 3, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 4, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 5, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 6, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 7, field: 'notes', problem: 'invalid' },
    ]);
  });

  it('imports a run with its left hand from the symbols, strict about the pattern (H3)', () => {
    const { steps, session: plain } = sampleRun('l1', 2);
    const session = { ...plain, leftHand: 'alberti' as const };
    const written = { ...plain, id: 'l2' };
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        sessions: [session, { ...session, id: 'x1', leftHand: 'polka' }, written],
        pieceSteps: steps,
        scaleRuns: [],
        answers: [],
        takes: [],
      }),
    );
    expect(file.sessions).toEqual([session, written]);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'leftHand', problem: 'invalid' },
    ]);
  });

  it('imports a transposed run, strict about how far it was moved (H4)', () => {
    const { steps: plain, session: written } = sampleRun('t1', 2);
    const steps = plain.map((s) => ({ ...s, transpose: -3 }));
    const session = { ...written, transpose: -3 };
    const take = sampleTake('t1', 0, { transpose: -3 });
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        sessions: [
          session,
          { ...session, id: 'x1', transpose: 0 },
          { ...session, id: 'x2', transpose: 7 },
          { ...session, id: 'x3', transpose: 1.5 },
        ],
        pieceSteps: [
          ...steps,
          { ...steps[0]!, id: 'y1', transpose: 0 },
          { ...steps[0]!, id: 'y2', transpose: '2' },
        ],
        scaleRuns: [],
        answers: [],
        takes: [take, { ...take, id: takeChunkId('t1', 1), chunk: 1, transpose: -7 }],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.takes).toEqual([take]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'transpose', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'transpose', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'transpose', problem: 'invalid' },
      { collection: 'pieceSteps', index: 2, field: 'transpose', problem: 'invalid' },
      { collection: 'pieceSteps', index: 3, field: 'transpose', problem: 'invalid' },
      { collection: 'takes', index: 1, field: 'transpose', problem: 'invalid' },
    ]);
  });

  it('imports memory steps, sessions and takes, strict about their prompts and stage (P7)', () => {
    const { steps: plain, session: waitSession } = sampleRun('m1', 2);
    const steps = plain.map((s, i) => ({
      ...s,
      mode: 'memory' as const,
      prompts: i,
      stage: 'first' as const,
    }));
    const session = {
      ...waitSession,
      mode: 'memory' as const,
      memory: { stage: 'first' as const, prompts: 1 },
    };
    const take = sampleTake('m1', 0, { mode: 'memory' });
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        sessions: [
          session,
          { ...session, id: 'x1', memory: undefined },
          { ...session, id: 'x2', memory: { stage: 'some', prompts: 1 } },
          { ...waitSession, id: 'x3', memory: { stage: 'first', prompts: 0 } },
        ],
        pieceSteps: [
          ...steps,
          { ...steps[0]!, id: 'y1', prompts: undefined },
          { ...steps[0]!, id: 'y2', stage: 'most' },
          { ...plain[0]!, id: 'y3', prompts: 0 },
          // Timings are rhythm mode's. (An empty list is a step passed: see G6c below.)
          { ...steps[0]!, id: 'y4', notes: [{ midi: 60, deviation: 5 }] },
        ],
        scaleRuns: [],
        answers: [],
        takes: [take],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.takes).toEqual([take]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'memory', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'memory', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'memory', problem: 'invalid' },
      { collection: 'pieceSteps', index: 2, field: 'prompts', problem: 'invalid' },
      { collection: 'pieceSteps', index: 3, field: 'stage', problem: 'invalid' },
      { collection: 'pieceSteps', index: 4, field: 'prompts', problem: 'invalid' },
      { collection: 'pieceSteps', index: 5, field: 'notes', problem: 'invalid' },
    ]);
  });

  it('imports a version 4 file, which has no scale runs', () => {
    const { steps, session } = sampleRhythmRun('r1', 3);
    const file = parsed(
      fileWith({
        version: 4,
        pieces: [],
        sessions: [session],
        pieceSteps: steps,
        scaleRuns: 'x',
      }),
    );
    expect(file).toMatchObject({ version: 4, scaleRuns: [], invalid: [] });
    expect(file.sessions).toEqual([session]);
    expect(file.pieceSteps).toEqual(steps);
  });

  it('refuses a version 5 file without a list of scale runs', () => {
    expect(parseImport(fileWith({ version: 5, pieces: [], pieceSteps: [] }))).toEqual({
      ok: false,
      error: { kind: 'wrong-format' },
    });
  });

  it('imports scale sessions and runs of a version 5 file and reports bad ones', () => {
    const { runs, session } = sampleScaleSession('k1', 2);
    const [run] = runs;
    const summary = session.runs[0]!;
    const withSummary = (id: string, patch: Record<string, unknown>) => ({
      ...session,
      id,
      runs: [{ ...summary, ...patch }],
    });
    const key = run!.keys[0]!;
    const file = parsed(
      fileWith({
        version: 5,
        pieces: [],
        pieceSteps: [],
        sessions: [
          { ...session, extra: 1, runs: session.runs.map((r) => ({ ...r, extra: 1 })) },
          { ...session, id: 'x1', runs: [] },
          { ...session, id: 'x2', endedAt: session.startedAt - 1 },
          withSummary('x3', { exercise: 'major:H:1:right' }),
          withSummary('x4', { headline: sampleHeadline({ version: 0 }) }),
          withSummary('x5', { headline: { ...sampleHeadline(), counts: { matched: 3 } } }),
          withSummary('x6', { endedAt: summary.startedAt - 1 }),
          withSummary('x7', {
            headline: sampleHeadline({
              hands: [{ ...sampleHeadline().hands[0]!, spread: '2' as unknown as number }],
            }),
          }),
          withSummary('x8', {
            headline: sampleHeadline({
              hands: [{ ...sampleHeadline().hands[0]!, spread: null, medianInterval: null }],
            }),
          }),
        ],
        scaleRuns: [
          { ...run, secret: true },
          runs[1],
          { ...run, id: 'y1', exercise: 'major:C:5:right' },
          { ...run, id: 'y2', keys: [{ ...key, midi: 128 }] },
          { ...run, id: 'y3', keys: [{ ...key, velocity: 128 }] },
          { ...run, id: 'y4', keys: [{ ...key, on: -1 }] },
          { ...run, id: 'y5', keys: [{ ...key, on: 100, off: 99 }] },
          { ...run, id: 'y6', end: 'crashed' },
          { ...run, id: 'y7', pedal: [{ down: 'yes', time: 1 }] },
          { ...run, id: 'y8', inputs: [5] },
          { ...run, id: 'y9', startedAt: Number.NaN },
          { ...run, id: 'y10', keys: [{ ...key, extra: 1 }], pedal: [{ down: true, time: -0.5 }] },
          runs[1],
        ],
      }),
    );
    const x8 = withSummary('x8', {
      headline: sampleHeadline({
        hands: [{ ...sampleHeadline().hands[0]!, spread: null, medianInterval: null }],
      }),
    });
    expect(file.sessions).toEqual([session, x8]);
    expect(file.scaleRuns).toEqual([
      run,
      runs[1],
      { ...run, id: 'y10', keys: [key], pedal: [{ down: true, time: -0.5 }] },
    ]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'runs', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'endedAt', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'runs', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'runs', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'runs', problem: 'invalid' },
      { collection: 'sessions', index: 6, field: 'runs', problem: 'invalid' },
      { collection: 'sessions', index: 7, field: 'runs', problem: 'invalid' },
      { collection: 'scaleRuns', index: 2, field: 'exercise', problem: 'invalid' },
      { collection: 'scaleRuns', index: 3, field: 'keys', problem: 'invalid' },
      { collection: 'scaleRuns', index: 4, field: 'keys', problem: 'invalid' },
      { collection: 'scaleRuns', index: 5, field: 'keys', problem: 'invalid' },
      { collection: 'scaleRuns', index: 6, field: 'keys', problem: 'invalid' },
      { collection: 'scaleRuns', index: 7, field: 'end', problem: 'invalid' },
      { collection: 'scaleRuns', index: 8, field: 'pedal', problem: 'invalid' },
      { collection: 'scaleRuns', index: 9, field: 'inputs', problem: 'invalid' },
      { collection: 'scaleRuns', index: 10, field: 'startedAt', problem: 'invalid' },
      { collection: 'scaleRuns', index: 12, field: 'id', problem: 'duplicate' },
    ]);
  });

  it('writes version 10 with pieces, piece sessions, step records, scale runs, answers, takes, assignments and the lessons finished', async () => {
    const repo = await freshRepository();
    await repo.putPiece(samplePiece(1));
    const { steps, session } = sampleRun('r1', 2);
    for (const step of steps) await repo.addPieceStep(step, null);
    await repo.putSession(session);
    const scales = sampleScaleSession('k1', 2);
    for (const run of scales.runs) await repo.addScaleRun(run, scales.session);
    const ear = sampleEarSession('e1', 5);
    for (const answer of [...ear.answers].reverse()) await repo.addAnswer(answer);
    await repo.putSession(ear.session);
    const take = sampleTake('r1', 0);
    await repo.addTake(take);
    const assignment = sampleStoredAssignment(1, { following: true });
    const report = sampleStoredReport(1);
    await repo.putAssignment(report);
    await repo.putAssignment(assignment);
    // A deleted one stays out of the file.
    await repo.putAssignment({
      id: 'assignment-2',
      type: 'assignment',
      deleted: true,
      updatedAt: T0,
    });
    // One finished before ticks had a time, one with its time, one of a later build's lessons.
    const lessons = [
      { slug: 'keyboard', doneAt: 0 },
      { slug: 'lesson-of-a-later-build', doneAt: T0 + 1 },
      { slug: 'staff', doneAt: T0 },
    ];
    await repo.markLessons([...lessons].reverse());
    const file = await exportOf(repo);
    expect(EXPORT_VERSION).toBe(10);
    expect(file.version).toBe(10);
    expect(file.lessons).toEqual(lessons);
    expect(file.takes).toEqual([take]);
    expect(file.pieces).toEqual([samplePiece(1)]);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.scaleRuns).toEqual(scales.runs);
    expect(file.answers).toEqual(ear.answers);
    expect(file.assignments).toEqual([assignment, report]);
    const back = parsed(JSON.stringify(file));
    expect(back.invalid).toEqual([]);
    expect(back.pieces).toEqual([samplePiece(1)]);
    expect(back.pieceSteps).toEqual(steps);
    expect(back.scaleRuns).toEqual(scales.runs);
    expect(back.answers).toEqual(ear.answers);
    expect(back.takes).toEqual([take]);
    expect(back.assignments).toEqual([assignment, report]);
    expect(back.lessons).toEqual(lessons);
    expect(back.sessions).toEqual([scales.session, session, ear.session]);
    // Into another browser: all arrive, as they were.
    const target = await freshRepository();
    expect(await target.merge(back)).toMatchObject({ assignments: 2, lessons: 3 });
    expect((await target.load()).assignments).toEqual([assignment, report]);
    expect((await target.load()).lessons).toEqual(lessons);
    expect(await exportOf(target)).toEqual(file);
  });

  it('imports a version 9 file as before: every record of it, and no lessons', async () => {
    const source = await freshRepository();
    await source.putPiece(samplePiece(1));
    const { steps, session } = sampleRun('r1', 2);
    for (const step of steps) await source.addPieceStep(step, null);
    await source.putSession(session);
    const scales = sampleScaleSession('k1', 2);
    for (const run of scales.runs) await source.addScaleRun(run, scales.session);
    const ear = sampleEarSession('e1', 5);
    for (const answer of ear.answers) await source.addAnswer(answer);
    await source.putSession(ear.session);
    await source.addTake(sampleTake('r1', 0));
    await source.putAssignment(sampleStoredAssignment(1));
    // The file a version 9 build wrote: the same lists, without the lessons.
    const lists: Partial<ExportFile> = await exportOf(source);
    delete lists.lessons;
    const old = { ...lists, version: 9 };
    const back = parsed(JSON.stringify(old));
    expect(back).toMatchObject({ version: 9, lessons: [], invalid: [] });

    const target = await freshRepository();
    await target.markLessons([{ slug: 'staff', doneAt: T0 }]);
    expect(await target.merge(back)).toEqual({
      sessions: 3,
      attempts: 0,
      pieces: 1,
      pieceSteps: 2,
      scaleRuns: 2,
      answers: 5,
      takes: 1,
      assignments: 1,
      lessons: 0,
    });
    // What it holds arrives as a version 9 build would export it; the tick here stays.
    const after: Partial<ExportFile> = await exportOf(target);
    expect(after.lessons).toEqual([{ slug: 'staff', doneAt: T0 }]);
    delete after.lessons;
    expect({ ...after, version: 9 }).toEqual(old);
    // A version 10 file must have the list.
    expect(parseImport(JSON.stringify({ ...lists, version: 10 }))).toEqual({
      ok: false,
      error: { kind: 'wrong-format' },
    });
  });

  it('checks a lesson finished: one this build does not know is kept, a bad time is refused', async () => {
    const lists = {
      pieces: [],
      pieceSteps: [],
      scaleRuns: [],
      answers: [],
      takes: [],
      assignments: [],
    };
    const file = parsed(
      fileWith({
        version: 10,
        ...lists,
        lessons: [
          { slug: 'staff', doneAt: T0, extra: 1 },
          { slug: 'keyboard', doneAt: 0 },
          { slug: 'lesson-of-a-later-build', doneAt: T0 + 5 },
          { slug: 'rhythm', doneAt: -1 },
          { slug: 'rhythm', doneAt: '2026-09-20' },
          { slug: 'rhythm', doneAt: null },
          { slug: 'rhythm' },
          { slug: 'Rhythm', doneAt: T0 },
          { slug: '', doneAt: T0 },
          { slug: 'a,b', doneAt: T0 },
          { slug: 'x'.repeat(65), doneAt: T0 },
          { doneAt: T0 },
          { slug: 'staff', doneAt: T0 + 9 },
          'staff',
          { slug: 'landmarks', doneAt: T0 + 2.5 },
          // A second copy that is earlier is the one kept, as in every merge; of equal times,
          // the first.
          { slug: 'landmarks', doneAt: T0 + 1 },
          { slug: 'keyboard', doneAt: 0 },
          { slug: 'landmarks', doneAt: T0 + 1 },
        ],
      }),
    );
    expect(file.lessons).toEqual([
      { slug: 'staff', doneAt: T0 },
      { slug: 'keyboard', doneAt: 0 },
      { slug: 'lesson-of-a-later-build', doneAt: T0 + 5 },
      { slug: 'landmarks', doneAt: T0 + 1 },
    ]);
    expect(file.invalid).toEqual([
      { collection: 'lessons', index: 3, field: 'doneAt', problem: 'invalid' },
      { collection: 'lessons', index: 4, field: 'doneAt', problem: 'invalid' },
      { collection: 'lessons', index: 5, field: 'doneAt', problem: 'invalid' },
      { collection: 'lessons', index: 6, field: 'doneAt', problem: 'invalid' },
      { collection: 'lessons', index: 7, field: 'slug', problem: 'invalid' },
      { collection: 'lessons', index: 8, field: 'slug', problem: 'invalid' },
      { collection: 'lessons', index: 9, field: 'slug', problem: 'invalid' },
      { collection: 'lessons', index: 10, field: 'slug', problem: 'invalid' },
      { collection: 'lessons', index: 11, field: 'slug', problem: 'invalid' },
      { collection: 'lessons', index: 12, field: 'slug', problem: 'duplicate' },
      { collection: 'lessons', index: 13, field: 'record', problem: 'invalid' },
      { collection: 'lessons', index: 14, field: 'slug', problem: 'duplicate' },
      { collection: 'lessons', index: 16, field: 'slug', problem: 'duplicate' },
      { collection: 'lessons', index: 17, field: 'slug', problem: 'duplicate' },
    ]);
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(validateLesson({ slug: 'staff', doneAt: bad })).toEqual({
        ok: false,
        field: 'doneAt',
      });
    }

    // The preview counts what the import will change: a lesson not ticked here, and one ticked
    // here later than in the file; one ticked here earlier, or without a time, is there already.
    const stored = [
      { slug: 'staff', doneAt: T0 + 60_000 },
      { slug: 'keyboard', doneAt: 0 },
      { slug: 'landmarks', doneAt: T0 },
    ];
    const plan = planImport(file, {
      sessionIds: new Set(),
      attemptIds: new Set(),
      pieceIds: new Set(),
      pieceStepIds: new Set(),
      scaleRunIds: new Set(),
      answerIds: new Set(),
      takeIds: new Set(),
      assignmentIds: new Set(),
      lessons: stored,
    });
    expect(plan.lessons).toEqual({ new: 2, present: 2, invalid: 14 });
    const repo = await freshRepository();
    await repo.markLessons(stored);
    expect((await repo.merge({ ...file, sessions: [], attempts: [] })).lessons).toBe(2);
    expect((await repo.load()).lessons).toEqual([
      { slug: 'keyboard', doneAt: 0 },
      { slug: 'landmarks', doneAt: T0 },
      { slug: 'lesson-of-a-later-build', doneAt: T0 + 5 },
      { slug: 'staff', doneAt: T0 },
    ]);
  });

  it('keeps, of the copies of a lesson in a file, the one a merge would keep, whatever their order', async () => {
    const lists = {
      pieces: [],
      pieceSteps: [],
      scaleRuns: [],
      answers: [],
      takes: [],
      assignments: [],
    };
    const copies = [
      { slug: 'staff', doneAt: T0 + 9 },
      { slug: 'staff', doneAt: T0 },
      { slug: 'staff', doneAt: T0 + 3 },
      { slug: 'staff', doneAt: 0 },
      { slug: 'staff', doneAt: T0 },
    ];
    const orders = [copies, [...copies].reverse(), [copies[3]!, ...copies]];
    for (const lessons of orders) {
      const file = parsed(fileWith({ version: 10, ...lists, lessons }));
      // The copy without a time is before every other: the same record, in whatever order.
      expect(file.lessons).toEqual([{ slug: 'staff', doneAt: 0 }]);
      expect(file.invalid).toHaveLength(lessons.length - 1);
      expect(file.invalid.every((i) => i.field === 'slug' && i.problem === 'duplicate')).toBe(true);
      // And what the file imports is what importing its copies one after another leaves.
      const whole = await freshRepository();
      await whole.merge({ ...file, sessions: [], attempts: [] });
      const piecewise = await freshRepository();
      for (const copy of lessons) await piecewise.markLessons([copy]);
      expect((await whole.load()).lessons).toEqual((await piecewise.load()).lessons);
    }
  });

  it('takes the lessons finished only from a file of version 10 or later', () => {
    const lists = { pieces: [], pieceSteps: [], scaleRuns: [], answers: [], takes: [] };
    const lessons = [
      { slug: 'staff', doneAt: T0 },
      { slug: 'staff', doneAt: T0 + 1 },
      { slug: 'Not a slug', doneAt: T0 },
    ];
    const ids = {
      sessionIds: new Set<string>(),
      attemptIds: new Set<string>(),
      pieceIds: new Set<string>(),
      pieceStepIds: new Set<string>(),
      scaleRunIds: new Set<string>(),
      answerIds: new Set<string>(),
      takeIds: new Set<string>(),
      assignmentIds: new Set<string>(),
      lessons: [],
    };
    // A file older than the lessons has no row for them in the preview: nothing of such a list
    // is imported, counted or listed, whatever it holds (not even a list, far too many).
    for (const version of [1, 5, 8, 9]) {
      for (const listed of [lessons, 'staff', Array.from({ length: 5000 }, () => lessons[0])]) {
        const file = parsed(fileWith({ version, ...lists, assignments: [], lessons: listed }));
        expect(file.lessons).toEqual([]);
        expect(file.invalid).toEqual([]);
        expect(planImport(file, ids).lessons).toEqual({ new: 0, present: 0, invalid: 0 });
      }
    }
    // The same list in a version 10 file is read.
    const file = parsed(fileWith({ version: 10, ...lists, assignments: [], lessons }));
    expect(file.lessons).toEqual([{ slug: 'staff', doneAt: T0 }]);
    expect(planImport(file, ids).lessons).toEqual({ new: 1, present: 0, invalid: 2 });
  });

  it('refuses a file that lists more lessons finished than an export ever holds', () => {
    const lists = {
      pieces: [],
      pieceSteps: [],
      scaleRuns: [],
      answers: [],
      takes: [],
      assignments: [],
    };
    const listed = (count: number) =>
      Array.from({ length: count }, (_, i) => ({ slug: `lesson-${i}`, doneAt: T0 + i }));
    expect(MAX_IMPORT_LESSONS).toBe(1000);
    // At the limit it is read, every record of it.
    const most = parsed(fileWith({ version: 10, ...lists, lessons: listed(1000) }));
    expect(most.lessons).toHaveLength(1000);
    expect(most.invalid).toEqual([]);
    // One more and the whole file is refused, whatever the records are: valid ones, copies of
    // one lesson, or nothing a record could be.
    for (const lessons of [
      listed(1001),
      Array.from({ length: 1001 }, () => ({ slug: 'staff', doneAt: T0 })),
      Array.from({ length: 5000 }, () => null),
    ]) {
      expect(parseImport(fileWith({ version: 10, ...lists, lessons }))).toEqual({
        ok: false,
        error: { kind: 'too-many-lessons', limit: 1000 },
      });
    }
  });

  it('imports a version 8 file, which has no assignments, and refuses a version 9 file without them', () => {
    const lists = { pieces: [], pieceSteps: [], scaleRuns: [], answers: [], takes: [] };
    const file = parsed(fileWith({ version: 8, ...lists }));
    expect(file).toMatchObject({ version: 8, assignments: [], invalid: [] });
    expect(parseImport(fileWith({ version: 9, ...lists }))).toEqual({
      ok: false,
      error: { kind: 'wrong-format' },
    });
  });

  it('checks assignments and reports as a link is checked, and lists the bad ones', () => {
    const lists = { pieces: [], pieceSteps: [], scaleRuns: [], answers: [], takes: [] };
    const good = sampleStoredAssignment(1);
    const report = sampleStoredReport(1);
    const duet = { kind: 'duet', id: 't9', with: 'teacher' };
    const newer = sampleStoredAssignment(3, {
      assignment: { ...sampleAssignment(3), tasks: [duet as never] },
    });
    const file = parsed(
      fileWith({
        version: 9,
        ...lists,
        assignments: [
          { ...good, extra: 1 },
          report,
          newer,
          { ...sampleStoredAssignment(2), id: 'assignment-9' },
          { ...sampleStoredAssignment(4), made: 'yes' },
          { ...sampleStoredAssignment(5), assignment: { ...sampleAssignment(5), due: 'soon' } },
          { ...sampleStoredReport(2), report: { ...sampleReport(2), days: 3 } },
          { id: 'assignment-6', type: 'assignment', deleted: true, updatedAt: T0 },
          { ...sampleStoredAssignment(7), type: 'homework' },
          good,
          'assignment',
        ],
      }),
    );
    expect(file.assignments).toEqual([
      good,
      report,
      // A task this version does not know is kept as it came.
      {
        ...newer,
        assignment: { ...newer.assignment, tasks: [{ kind: 'unknown', id: 't9', raw: duet }] },
      },
    ]);
    expect(file.invalid).toEqual([
      { collection: 'assignments', index: 3, field: 'assignment', problem: 'invalid' },
      { collection: 'assignments', index: 4, field: 'made', problem: 'invalid' },
      { collection: 'assignments', index: 5, field: 'assignment', problem: 'invalid' },
      { collection: 'assignments', index: 6, field: 'report', problem: 'invalid' },
      { collection: 'assignments', index: 7, field: 'deleted', problem: 'invalid' },
      { collection: 'assignments', index: 8, field: 'type', problem: 'invalid' },
      { collection: 'assignments', index: 9, field: 'id', problem: 'duplicate' },
      { collection: 'assignments', index: 10, field: 'record', problem: 'invalid' },
    ]);
    const plan = planImport(file, {
      sessionIds: new Set(),
      attemptIds: new Set(),
      pieceIds: new Set(),
      pieceStepIds: new Set(),
      scaleRunIds: new Set(),
      answerIds: new Set(),
      takeIds: new Set(),
      assignmentIds: new Set([report.id]),
      lessons: [],
    });
    expect(plan.assignments).toEqual({ new: 2, present: 1, invalid: 8 });
  });

  it('imports scale runs played with the click, their grid and their session’s tempo', () => {
    const click = { bpm: 72, perBeat: 3 as const, latency: 18, zero: -12.5, stoppedAt: null };
    const { runs, session } = sampleScaleSession('c1', 2, { click });
    const withTempo = {
      ...session,
      runs: session.runs.map((r) => ({ ...r, click: { bpm: 72, perBeat: 3 } })),
    };
    const run = runs[0]!;
    const file = parsed(
      fileWith({
        version: 7,
        pieces: [],
        pieceSteps: [],
        answers: [],
        sessions: [
          withTempo,
          { ...withTempo, id: 'x1', runs: [{ ...withTempo.runs[0], click: { bpm: 200 } }] },
          {
            ...withTempo,
            id: 'x2',
            runs: [{ ...withTempo.runs[0], click: { bpm: 72, perBeat: 5 } }],
          },
        ],
        scaleRuns: [
          { ...run, click: { ...click, extra: true } },
          { ...runs[1]!, click: { ...click, stoppedAt: 1500 } },
          { ...run, id: 'y1', click: { ...click, bpm: 30 } },
          { ...run, id: 'y2', click: { ...click, latency: 900 } },
          { ...run, id: 'y3', click: { ...click, zero: 'soon' } },
          { ...run, id: 'y4', click: { bpm: 72, perBeat: 3 } },
        ],
      }),
    );
    expect(file.sessions).toEqual([withTempo]);
    expect(file.scaleRuns).toEqual([run, { ...runs[1]!, click: { ...click, stoppedAt: 1500 } }]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'runs', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'runs', problem: 'invalid' },
      { collection: 'scaleRuns', index: 2, field: 'click', problem: 'invalid' },
      { collection: 'scaleRuns', index: 3, field: 'click', problem: 'invalid' },
      { collection: 'scaleRuns', index: 4, field: 'click', problem: 'invalid' },
      { collection: 'scaleRuns', index: 5, field: 'click', problem: 'invalid' },
    ]);
  });

  it('imports a version 5 file, which has no answers', () => {
    const file = parsed(
      fileWith({ version: 5, pieces: [], pieceSteps: [], scaleRuns: [], answers: 'x' }),
    );
    expect(file).toMatchObject({ version: 5, answers: [], invalid: [] });
  });

  it('imports a version 7 file, which has no takes, and refuses a version 8 file without them', () => {
    const lists = { pieces: [], pieceSteps: [], scaleRuns: [], answers: [] };
    const file = parsed(fileWith({ version: 7, ...lists, takes: 'x' }));
    expect(file).toMatchObject({ version: 7, takes: [], invalid: [] });
    expect(parseImport(fileWith({ version: 8, ...lists }))).toEqual({
      ok: false,
      error: { kind: 'wrong-format' },
    });
  });

  it('keeps only the fields of a take and refuses one whose id is not its chunk’s', () => {
    const take = sampleTake('r1', 1, { mode: 'rhythm', latency: -12 });
    const lists = { pieces: [], pieceSteps: [], scaleRuns: [], answers: [] };
    const file = parsed(
      fileWith({
        version: 8,
        ...lists,
        takes: [
          { ...take, secret: 1 },
          { ...take, id: 'r1:take:000' },
          { ...take, id: 'r2:take:001', sessionId: 'r2', mode: 'wait' },
          { ...sampleTake('r4', 0), events: [[0, 1, 60, 80, -2]] },
          { ...sampleTake('r5', 0), events: [[0, 65, 127]] },
          { ...sampleTake('r6', 0), events: [[0.5, 0, 60]] },
        ],
      }),
    );
    expect(file.takes).toEqual([take]);
    expect(file.invalid.map((i) => [i.index, i.field])).toEqual([
      [1, 'id'],
      [2, 'mode'],
      [3, 'events'],
      [4, 'events'],
      [5, 'events'],
    ]);
  });

  it('refuses a version 6 file without a list of answers', () => {
    expect(
      parseImport(fileWith({ version: 6, pieces: [], pieceSteps: [], scaleRuns: [] })),
    ).toEqual({ ok: false, error: { kind: 'wrong-format' } });
  });

  it('imports ear answers and sessions of a version 6 file and reports bad ones', () => {
    const { answers, session } = sampleEarSession('e1', 2);
    const good = answers[0]!;
    const named = sampleNamedAnswer(1);
    const chord = sampleAnswer(9, 'e1', {
      family: 'chord',
      level: 'C3',
      item: 'chord:maj:1st',
      prompt: [64, 67, 72],
      answer: [52, 60, 67],
      correct: true,
    });
    const file = parsed(
      fileWith({
        version: 6,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        sessions: [
          { ...session, extra: 1, missed: session.missed.map((m) => ({ ...m, extra: 1 })) },
          { ...session, id: 'x1', level: 'C1' },
          { ...session, id: 'x2', missed: [{ item: 'int:A4:up', answer: 'P5', prompt: [60] }] },
          { ...session, id: 'x3', accuracy: null },
          { ...session, id: 'x4', kind: 'hearing' },
        ],
        answers: [
          { ...good, extra: 1 },
          named,
          chord,
          { ...good, id: 'y1', level: 'C1' },
          { ...good, id: 'y2', item: 'int:P4:up', prompt: [60, 65], answer: [65] },
          { ...good, id: 'y3', prompt: [60, 66] },
          { ...good, id: 'y4', answer: [good.prompt[0]!] },
          { ...good, id: 'y5', correct: !good.correct },
          { ...named, id: 'y6', answer: 'aug:root' },
          { ...chord, id: 'y7', answer: [60, 64, 67] },
          { ...chord, id: 'y8', answer: [64, 60, 67] },
          { ...chord, id: 'y9', answer: [60, 64] },
          { ...good, id: 'y10', by: 'hum' },
          { ...good, id: 'y11', replays: -1 },
          { ...good, id: 'y12', family: 'chord' },
          answers[1],
          answers[1],
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.answers).toEqual([good, named, chord, answers[1]]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'accuracy', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'kind', problem: 'invalid' },
      { collection: 'answers', index: 3, field: 'level', problem: 'invalid' },
      { collection: 'answers', index: 4, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 5, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 6, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 7, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 8, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 9, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 10, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'by', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'replays', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'level', problem: 'invalid' },
      { collection: 'answers', index: 16, field: 'id', problem: 'duplicate' },
    ]);
  });

  it('imports melodies played back, judging each again', () => {
    const right = sampleEchoAnswer(0);
    const wrong = sampleEchoAnswer(1);
    const session: SessionRecord = { kind: 'ear', ...recoverEarSummary([right, wrong])! };
    const file = parsed(
      fileWith({
        version: 6,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        sessions: [
          session,
          { ...session, id: 'x1', level: 'I1' },
          { ...session, id: 'x2', missed: [{ ...session.missed[0]!, prompt: Array(9).fill(60) }] },
          { ...session, id: 'x3', missed: [{ ...session.missed[0]!, key: undefined }] },
        ],
        answers: [
          right,
          wrong,
          // Too many notes for EC2, a key twice in a row, another family's level.
          { ...right, id: 'y1', prompt: [64, 67, 65, 62, 60], answer: [64, 67, 65, 62, 60] },
          { ...right, id: 'y2', prompt: [64, 64, 65, 60], answer: [64, 64, 65, 60] },
          { ...right, id: 'y3', level: 'I1' },
          // Named, unfinished, a wrong key before the last, and judged wrongly.
          { ...right, id: 'y4', by: 'name', answer: 'P5' },
          { ...right, id: 'y5', answer: [64, 67] },
          { ...wrong, id: 'y6', answer: [64, 66, 65] },
          { ...wrong, id: 'y7', correct: true },
          { ...right, id: 'y8', correct: false },
          // Its key: missing, not one of the level's, a minor scale for a major key, or on an
          // interval.
          { ...right, id: 'y9', key: undefined },
          { ...right, id: 'y10', key: { tonic: 'D', scale: 'major' } },
          { ...right, id: 'y11', key: { tonic: 'C', scale: 'harmonicMinor' } },
          { ...right, id: 'y12', key: { tonic: 'C', scale: 'major', mode: 'major' } },
          sampleAnswer(0, 'e9', { key: { tonic: 'C', scale: 'major' } }),
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.answers).toEqual([right, wrong]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'missed', problem: 'invalid' },
      { collection: 'answers', index: 2, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 3, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 4, field: 'level', problem: 'invalid' },
      { collection: 'answers', index: 5, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 6, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 7, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 8, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 9, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 10, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'key', problem: 'invalid' },
    ]);
    expect((file.answers[0] as EarAnswer).key).toEqual({ tonic: 'C', scale: 'major' });
    expect(file.sessions[0]).toMatchObject({ missed: [{ key: { tonic: 'C', scale: 'major' } }] });
  });

  it('imports the answers and sessions of the theory cards, judging each again', () => {
    const [interval, key, chord, named] = sampleTheoryAnswers(0);
    const wrong = sampleTheoryAnswers(1);
    const { answers, session } = sampleTheorySession('t2', 3);
    const file = parsed(
      fileWith({
        version: 7,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        sessions: [
          { ...session, extra: 1, missed: session.missed.map((m) => ({ ...m, extra: 1 })) },
          { ...session, id: 'x1', level: 'KS1' },
          { ...session, id: 'x2', missed: [{ item: 'ri:A2:up', prompt: '3f', answer: 'm3' }] },
          { ...session, id: 'x3', slowest: [{ item: 'int:P5:up', ms: 100 }] },
          { ...session, id: 'x4', cards: 0 },
        ],
        answers: [
          { ...interval, extra: 1 },
          key,
          chord,
          named,
          ...wrong,
          ...answers,
          // An interval: spelled another way, written the wrong way round, with a double sharp
          // in RI3, off the staff, on no staff, or named by its number past RI1.
          { ...interval, id: 'y1', prompt: ['C4', 'Eb4'] },
          { ...interval, id: 'y2', prompt: ['D#4', 'C4'] },
          { ...interval, id: 'y3', prompt: ['C##4', 'D###4'] },
          { ...interval, id: 'y4', item: 'ri:A2:up', prompt: ['B##3', 'C###4'] },
          { ...interval, id: 'y5', prompt: ['C6', 'D#6'] },
          { ...interval, id: 'y6', clef: undefined },
          { ...interval, id: 'y7', answer: '2' },
          { ...interval, id: 'y8', by: 'play', answer: [63] },
          { ...interval, id: 'y9', level: 'RI1' },
          // A key signature: not its item's, on a staff, the wrong family, judged wrongly.
          { ...key, id: 'y10', prompt: '3s' },
          { ...key, id: 'y11', clef: 'treble' },
          { ...key, id: 'y12', answer: [51, 63] },
          { ...key, id: 'y13', answer: [63], correct: false },
          { ...key, id: 'y14', family: 'readInterval' },
          // A chord: an octave off, a key short, the root misspelled, not RC2's, as a name.
          { ...chord, id: 'y15', answer: [48, 64, 67] },
          { ...chord, id: 'y16', answer: [60, 64] },
          { ...chord, id: 'y17', prompt: ['C4', 'Fb4', 'G4'] },
          { ...chord, id: 'y18', level: 'RC4' },
          { ...named, id: 'y19', answer: 'F#:min:2nd', correct: true },
          { ...named, id: 'y20', answer: 'F#:dom7:root' },
          { ...chord, id: 'y21', hinted: 'no' },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.answers).toEqual([interval, key, chord, named, ...wrong, ...answers]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'slowest', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 15, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 16, field: 'clef', problem: 'invalid' },
      { collection: 'answers', index: 17, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 18, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 19, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 20, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 21, field: 'clef', problem: 'invalid' },
      { collection: 'answers', index: 22, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 23, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 24, field: 'clef', problem: 'invalid' },
      { collection: 'answers', index: 25, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 26, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 27, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 28, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 29, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 30, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 31, field: 'hinted', problem: 'invalid' },
    ]);
  });

  it('imports the answers and sessions of the chord symbols, judging each again', () => {
    const [triad, slash] = sampleChordSymbolAnswers(0);
    const wrong = sampleChordSymbolAnswers(1);
    const { answers, session } = sampleHarmonySession('h2', 3);
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        sessions: [
          { ...session, extra: 1, missed: session.missed.map((m) => ({ ...m, extra: 1 })) },
          { ...session, id: 'x1', level: 'RC1' },
          { ...session, id: 'x2', missed: [{ item: 'sym:Bb', answer: [58] }] },
          { ...session, id: 'x3', slowest: [{ item: 'rc:maj:root', ms: 100 }] },
          { ...session, id: 'x4', cards: 0 },
          { ...session, id: 'x5', family: 'readChord' },
        ],
        answers: [
          { ...triad, extra: 1 },
          slash,
          ...wrong,
          ...answers,
          // Not a symbol of the app's style, not the level's, a prompt other than the item's.
          { ...triad, id: 'y1', item: 'sym:Gbm', prompt: 'Gbm' },
          { ...triad, id: 'y2', item: 'sym:G♭m', prompt: 'G♭m' },
          { ...triad, id: 'y3', level: 'H3' },
          { ...triad, id: 'y4', prompt: 'Dm' },
          // Named, not played; judged wrongly; not every note held yet; keys out of order.
          { ...triad, id: 'y5', by: 'name' },
          { ...triad, id: 'y6', correct: false },
          { ...triad, id: 'y7', answer: [54, 57] },
          { ...triad, id: 'y8', answer: [61, 57, 54] },
          // A slash chord over another bass, or its bass held right.
          { ...slash, id: 'y9', answer: [60, 64, 67] },
          { ...slash, id: 'y10', answer: [52, 60, 64, 67], correct: false },
          { ...triad, id: 'y11', hinted: 'no' },
          { ...triad, id: 'y12', family: 'chord' },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.answers).toEqual([triad, slash, ...wrong, ...answers]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'slowest', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'correct', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'family', problem: 'invalid' },
      { collection: 'answers', index: 7, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 8, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 9, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 10, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'by', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 15, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 16, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 17, field: 'hinted', problem: 'invalid' },
      // Taken for an ear answer, whose levels these are not.
      { collection: 'answers', index: 18, field: 'level', problem: 'invalid' },
    ]);
  });

  it('imports cadences named, judging each again', () => {
    const { answers, session } = sampleCadenceSession('cs', 3);
    const [right, wrong] = answers as [EarAnswer, EarAnswer, EarAnswer];
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        sessions: [
          session,
          { ...session, id: 'x1', level: 'EC1' },
          { ...session, id: 'x2', missed: [{ ...session.missed[0]!, prompt: Array(17).fill(60) }] },
          { ...session, id: 'x3', missed: [{ ...session.missed[0]!, key: undefined }] },
        ],
        answers: [
          ...answers,
          // Played, not named; judged wrongly; a name outside the level; another level's.
          { ...right, id: 'y1', by: 'play', answer: [62, 66, 69] },
          { ...right, id: 'y2', correct: false },
          { ...wrong, id: 'y3', level: 'CA1', answer: 'half' },
          { ...right, id: 'y4', level: 'CA2' },
          // Another cadence's chords, a chord moved, another key, a minor key below CA4.
          { ...right, id: 'y5', item: 'cad:authentic', answer: 'authentic' },
          { ...right, id: 'y6', prompt: right.prompt.map((m, i) => (i === 13 ? m + 1 : m)) },
          { ...right, id: 'y7', key: { tonic: 'G', scale: 'major' } },
          { ...right, id: 'y8', key: { tonic: 'D', scale: 'harmonicMinor' } },
          { ...right, id: 'y9', key: undefined },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.answers).toEqual(answers);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'missed', problem: 'invalid' },
      { collection: 'answers', index: 3, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 4, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 5, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 6, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 7, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 8, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 9, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 10, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'key', problem: 'invalid' },
    ]);
  });

  it('imports the answers and sessions of rhythm on Read, judging each again', () => {
    const { answers, session } = sampleRhythmSession('rs', 2);
    const [q, h, dotted, eighths] = sampleRhythmAnswers(1, 'rs2');
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        sessions: [
          { ...session, extra: 1 },
          { ...session, id: 'x1', level: 'R9' },
          { ...session, id: 'x2', missed: [{ item: 'rhythm:ssss:4/4', count: 1 }] },
          { ...session, id: 'x3', exercises: 5 },
          { ...session, id: 'x4', tendency: 400 },
        ],
        answers: [
          { ...answers[0]!, extra: 1 },
          ...answers.slice(1),
          // Not the cell's onsets, a cell of another level or meter, a missed note judged
          // right, a deviation out of any window or not whole, the lines' shape.
          { ...q!, id: 'y1', prompt: [[0.5]] },
          { ...q!, id: 'y2', item: 'rhythm:ssss:4/4' },
          { ...q!, id: 'y3', item: 'rhythm:q:2/4' },
          { ...h!, id: 'y4', correct: true },
          { ...dotted!, id: 'y5', answer: { deviations: [[0, 151]], extras: 0 }, correct: false },
          { ...dotted!, id: 'y6', answer: { deviations: [[0, 2.5]], extras: 0 } },
          { ...eighths!, id: 'y7', answer: { deviations: [[8], [20]], extras: 0 } },
          { ...eighths!, id: 'y8', bpm: 200 },
          { ...eighths!, id: 'y9', answer: { deviations: [[8, 20]], extras: -1 } },
          { ...eighths!, id: 'y10', item: 'rhythm:c:qe:6/8', level: 'R8' },
          // Fast-subdivision adaptive grading at 160 BPM (33 ms window on sixteenths):
          // 45 ms marked false (new adaptive) and true (legacy 50 ms) are both accepted,
          // while 20 ms marked false is rejected.
          {
            ...q!,
            id: 'fast-new',
            level: 'R5',
            item: 'rhythm:ssss:4/4',
            prompt: [[0, 0.25, 0.5, 0.75]],
            answer: { deviations: [[45, 0, 0, 0]], extras: 0 },
            correct: false,
            bpm: 160,
          },
          {
            ...q!,
            id: 'fast-legacy',
            level: 'R5',
            item: 'rhythm:ssss:4/4',
            prompt: [[0, 0.25, 0.5, 0.75]],
            answer: { deviations: [[45, 0, 0, 0]], extras: 0 },
            correct: true,
            bpm: 160,
          },
          {
            ...q!,
            id: 'fast-bad',
            level: 'R5',
            item: 'rhythm:ssss:4/4',
            prompt: [[0, 0.25, 0.5, 0.75]],
            answer: { deviations: [[20, 0, 0, 0]], extras: 0 },
            correct: false,
            bpm: 160,
          },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.answers.slice(0, answers.length)).toEqual(answers);
    expect(file.answers.slice(answers.length).map((a) => a.id)).toEqual([
      'fast-new',
      'fast-legacy',
    ]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'exercises', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'tendency', problem: 'invalid' },
      { collection: 'answers', index: 8, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 9, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 10, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 15, field: 'bpm', problem: 'invalid' },
      { collection: 'answers', index: 16, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 17, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 20, field: 'correct', problem: 'invalid' },
    ]);
  });

  it('imports sight-reading sessions and refuses broken ones', () => {
    const session = sampleSightSession('ss', 3);
    const [first, second] = session.fragments;
    const run = first!.runs[0]!;
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        answers: [],
        sessions: [
          { ...session, extra: 1 },
          { ...session, id: 'x1', level: 'F9' },
          { ...session, id: 'x2', length: 0 },
          { ...session, id: 'x3', fragments: [] },
          { ...session, id: 'x4', fragments: [{ ...first!, seed: -1 }, second] },
          { ...session, id: 'x5', fragments: [{ ...first!, version: 0 }, second] },
          {
            ...session,
            id: 'x6',
            fragments: [{ ...first!, runs: [{ ...run, inTime: 37 }] }, second],
          },
          {
            ...session,
            id: 'x7',
            fragments: [{ ...first!, runs: [{ ...run, bpm: 200 }] }, second],
          },
          {
            ...session,
            id: 'x8',
            fragments: [{ ...first!, runs: [{ ...run, readAhead: 'always' }] }, second],
          },
          { ...session, id: 'x9', endedAt: session.endedAt + 1 },
          { ...session, id: 'x10', fragments: [{ ...first!, runs: [] }, second] },
          // A newer build's generator: kept, though this one cannot draw it again.
          { ...session, id: 'x11', fragments: [{ ...first!, version: 2 }, second] },
        ],
      }),
    );
    expect(file.sessions).toEqual([
      session,
      { ...session, id: 'x11', fragments: [{ ...first!, version: 2 }, second] },
    ]);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'length', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'fragments', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'fragments', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'fragments', problem: 'invalid' },
      { collection: 'sessions', index: 6, field: 'fragments', problem: 'invalid' },
      { collection: 'sessions', index: 7, field: 'fragments', problem: 'invalid' },
      { collection: 'sessions', index: 8, field: 'fragments', problem: 'invalid' },
      { collection: 'sessions', index: 9, field: 'endedAt', problem: 'invalid' },
      { collection: 'sessions', index: 10, field: 'fragments', problem: 'invalid' },
    ]);
  });

  it('imports the answers and sessions of rhythm dictation, judging each again', () => {
    const tapped = sampleRhythmEarSession('rd1', 2, 'play');
    const chosen = sampleRhythmEarSession('rd2', 2, 'name');
    const [trip, quarter] = sampleRhythmEarTaps(0, 'x');
    const choice = sampleRhythmEarChoice(1, 'x');
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        sessions: [
          { ...tapped.session, extra: 1 },
          chosen.session,
          { ...tapped.session, id: 'x1', level: 'R9' },
          { ...tapped.session, id: 'x2', questionsRight: 5 },
          { ...tapped.session, id: 'x3', missed: [{ item: 'rhythmEar:c:qe:6/8', as: 'c:eq' }] },
          { ...tapped.session, id: 'x4', missed: [{ item: 'rhythmEar:trip:2/4', as: 'x' }] },
        ],
        answers: [
          { ...tapped.answers[0]!, extra: 1 },
          ...tapped.answers.slice(1),
          ...chosen.answers,
          // Not the cell's onsets, a cell of another level, a tap too many before the window, a
          // deviation too many, judged right though wrong.
          { ...trip!, id: 'y1', prompt: [0, 0.5, 0.75] },
          { ...trip!, id: 'y2', item: 'rhythmEar:c:qe:6/8' },
          { ...quarter!, id: 'y3', answer: { deviations: [5], extras: [-200] }, correct: false },
          { ...quarter!, id: 'y4', answer: { deviations: [5, 6], extras: [] } },
          { ...quarter!, id: 'y5', correct: false },
          // A bar chosen that differs in two cells, judged right though another, a bar played
          // without the cell asked about, a way of answering there is not.
          { ...choice, id: 'y6', answer: ['qr', 'er-e', 'h'] },
          { ...choice, id: 'y7', correct: true },
          { ...choice, id: 'y8', prompt: ['q', 'q', 'h'] },
          { ...choice, id: 'y9', by: 'tap' },
          // Fast-subdivision tap-back at 160 BPM (33 ms window on sixteenths):
          {
            ...quarter!,
            id: 'ear-fast-new',
            level: 'R5',
            item: 'rhythmEar:ssss:4/4',
            prompt: [0, 0.25, 0.5, 0.75],
            answer: { deviations: [45, 0, 0, 0], extras: [] },
            correct: false,
            bpm: 160,
          },
          {
            ...quarter!,
            id: 'ear-fast-bad',
            level: 'R5',
            item: 'rhythmEar:ssss:4/4',
            prompt: [0, 0.25, 0.5, 0.75],
            answer: { deviations: [20, 0, 0, 0], extras: [] },
            correct: false,
            bpm: 160,
          },
        ],
      }),
    );
    expect(file.sessions).toEqual([tapped.session, chosen.session]);
    const expectedBase = [...tapped.answers, ...chosen.answers];
    expect(file.answers.slice(0, expectedBase.length)).toEqual(expectedBase);
    expect(file.answers.slice(expectedBase.length).map((a) => a.id)).toEqual(['ear-fast-new']);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 2, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'questionsRight', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'missed', problem: 'invalid' },
      { collection: 'answers', index: 6, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 7, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 8, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 9, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 10, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 11, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'by', problem: 'invalid' },
      { collection: 'answers', index: 16, field: 'correct', problem: 'invalid' },
    ]);
  });

  it('imports a tune played by ear, holding every answer to the tune again (H5)', () => {
    // Amazing Grace in A major (two semitones up), and in its own G major.
    const moved = sampleTuneSession('ts');
    const own = sampleTuneSession('ts0', 0);
    const { session } = moved;
    const [first, , third, , whole] = moved.answers as [
      EarAnswer,
      EarAnswer,
      EarAnswer,
      EarAnswer,
      EarAnswer,
    ];
    const miss = session.missed[0]!;
    // A tritone away either way is D flat major.
    const tritone = [6, -6].map((semitones, i): EarAnswer => {
      const { notes, tune } = tunePrompt(first.item, semitones);
      return { ...first, id: `z${i}`, prompt: notes, answer: notes, key: tune.key };
    });
    // Swing Low's first phrase in A major too, and the miss a semitone higher, in B flat.
    const swing = tunePrompt('tune:trad-swing-low:1', 4);
    const other = { item: swing.item, prompt: swing.notes, answer: [60], key: swing.tune.key };
    const bFlat = {
      ...miss,
      prompt: miss.prompt.map((m) => m + 1),
      key: { tonic: 'Bb', scale: 'major' },
    };
    const file = parsed(
      fileWith({
        version: 9,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        sessions: [
          { ...session, extra: 1 },
          own.session,
          // Another family's level; no key, a key no tune is named in, a minor one.
          { ...session, id: 'x1', level: 'EC1' },
          { ...session, id: 'x2', key: undefined },
          { ...session, id: 'x3', key: { tonic: 'C#', scale: 'major' } },
          { ...session, id: 'x4', key: { tonic: 'A', scale: 'naturalMinor' } },
          // Named; not the tune's four phrases and the whole; more answered than it has.
          { ...session, id: 'x5', by: 'name' },
          { ...session, id: 'x6', length: 10 },
          { ...session, id: 'x7', items: 6, correct: 5 },
          // A miss of another tune, in another key, and one whose keys are not in its key.
          { ...session, id: 'x8', missed: [other] },
          { ...session, id: 'x9', missed: [bFlat] },
          { ...session, id: 'x10', missed: [{ ...miss, key: { tonic: 'G', scale: 'major' } }] },
          // Another family's session has no key.
          { ...sampleEarSession('x11', 2).session, key: { tonic: 'G', scale: 'major' } },
        ],
        answers: [
          { ...first, extra: 1 },
          ...moved.answers.slice(1),
          ...own.answers,
          ...tritone,
          // Not the phrase's keys: one a semitone out, the phrase seven semitones away.
          { ...first, id: 'y1', prompt: first.prompt.map((m, i) => (i === 3 ? m + 1 : m)) },
          {
            ...first,
            id: 'y2',
            prompt: first.prompt.map((m) => m + 5),
            answer: first.prompt.map((m) => m + 5),
            key: { tonic: 'D', scale: 'major' },
          },
          // Another phrase's item, a phrase the tune has not, another tune's level.
          { ...first, id: 'y3', item: 'tune:trad-amazing-grace:2' },
          { ...first, id: 'y4', item: 'tune:trad-amazing-grace:5' },
          { ...first, id: 'y5', level: 'trad-swing-low' },
          // The key: missing, not the one the keys are in, a minor one, D flat named C sharp.
          { ...first, id: 'y6', key: undefined },
          { ...first, id: 'y7', key: { tonic: 'G', scale: 'major' } },
          { ...first, id: 'y8', key: { tonic: 'A', scale: 'naturalMinor' } },
          { ...tritone[0]!, id: 'y9', key: { tonic: 'C#', scale: 'major' } },
          // Named, unfinished, a wrong key before the last, and judged wrongly.
          { ...first, id: 'y10', by: 'name', answer: 'P5' },
          { ...first, id: 'y11', answer: first.prompt.slice(0, 4) },
          { ...third, id: 'y12', answer: [...(third.answer as number[]), 60] },
          { ...third, id: 'y13', correct: true },
          { ...whole, id: 'y14', correct: false },
        ],
      }),
    );
    expect(file.sessions).toEqual([session, own.session]);
    expect(file.answers).toEqual([...moved.answers, ...own.answers, ...tritone]);
    expect(tritone.map((a) => a.key)).toEqual(Array(2).fill({ tonic: 'Db', scale: 'major' }));
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 2, field: 'level', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'key', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'key', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'key', problem: 'invalid' },
      { collection: 'sessions', index: 6, field: 'by', problem: 'invalid' },
      { collection: 'sessions', index: 7, field: 'length', problem: 'invalid' },
      { collection: 'sessions', index: 8, field: 'length', problem: 'invalid' },
      { collection: 'sessions', index: 9, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 10, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 11, field: 'missed', problem: 'invalid' },
      { collection: 'sessions', index: 12, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 12, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 13, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 14, field: 'prompt', problem: 'invalid' },
      { collection: 'answers', index: 15, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 16, field: 'item', problem: 'invalid' },
      { collection: 'answers', index: 17, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 18, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 19, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 20, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 21, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 22, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 23, field: 'answer', problem: 'invalid' },
      { collection: 'answers', index: 24, field: 'correct', problem: 'invalid' },
      { collection: 'answers', index: 25, field: 'correct', problem: 'invalid' },
    ]);
    // The whole tune, the longest answer there is, is kept key for key.
    expect((file.answers[4] as EarAnswer).prompt).toHaveLength(35);
  });

  it('round-trips a tune played by ear through a file', async () => {
    const source = await freshRepository();
    const { answers, session } = sampleTuneSession('ts');
    for (const answer of answers) await source.addAnswer(answer);
    await source.putSession(session);
    const exported = await exportOf(source);
    const file = parsed(exportText(exported));
    expect(file.invalid).toEqual([]);
    const target = await freshRepository();
    expect(await target.merge(file)).toMatchObject({ sessions: 1, answers: 5 });
    expect(await target.load()).toEqual(await source.load());
    // Again: nothing new.
    expect(await target.merge(file)).toMatchObject({ sessions: 0, answers: 0 });
  });

  it('imports minor-key tunes (including D# minor) and refuses wrong scale on a minor tune', () => {
    const sample = sampleTuneSession('ts-ref', 0);
    const gm = tunePrompt('tune:trad-greensleeves:1', 0);
    const dSharp = tunePrompt('tune:trad-greensleeves:1', -4);
    expect(dSharp.tune.key).toEqual({ tonic: 'D#', scale: 'minor' });
    const baseAnswer: EarAnswer = {
      ...sample.answers[0]!,
      id: 'gm1',
      level: 'trad-greensleeves',
      item: gm.item,
      prompt: gm.notes,
      answer: gm.notes,
      correct: true,
      key: gm.tune.key,
    };
    const dSharpAnswer: EarAnswer = {
      ...baseAnswer,
      id: 'gm2',
      prompt: dSharp.notes,
      answer: dSharp.notes,
      key: dSharp.tune.key,
    };
    const gmSession = {
      ...sample.session,
      id: 'gms1',
      level: 'trad-greensleeves' as const,
      items: 9,
      correct: 9,
      length: 9,
      key: gm.tune.key,
      missed: [],
    };
    const file = parsed(
      fileWith({
        version: 9,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        takes: [],
        assignments: [],
        lessons: [],
        sessions: [
          gmSession,
          { ...gmSession, id: 'gms-bad-scale', key: { tonic: 'G', scale: 'major' } },
          { ...gmSession, id: 'gms-eb', key: { tonic: 'Eb', scale: 'minor' } },
        ],
        answers: [
          baseAnswer,
          dSharpAnswer,
          { ...baseAnswer, id: 'gm-bad-scale', key: { tonic: 'G', scale: 'major' } },
        ],
      }),
    );
    expect(file.sessions).toHaveLength(1);
    expect(file.answers).toHaveLength(2);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'key', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'key', problem: 'invalid' },
      { collection: 'answers', index: 2, field: 'key', problem: 'invalid' },
    ]);
  });

  it('imports improvisations with their takes and refuses broken ones', async () => {
    const { session, takes } = sampleImprovSession('im1', 8, 40);
    expect(takes.length).toBeGreaterThan(1);
    const f = session.figures;
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        pieceSteps: [],
        scaleRuns: [],
        answers: [],
        takes,
        sessions: [
          { ...session, extra: 1 },
          { ...session, id: 'x1', key: 'D' },
          { ...session, id: 'x2', scale: 'dorian' },
          { ...session, id: 'x3', pattern: 'waltz' },
          { ...session, id: 'x4', bpm: 100 },
          { ...session, id: 'x5', feel: 'shuffle' },
          { ...session, id: 'x6', seed: -1 },
          { ...session, id: 'x7', figures: { ...f, chord: f.chord + 1 } },
          { ...session, id: 'x8', figures: { ...f, strongChord: f.strong + 1 } },
          { ...session, id: 'x9', figures: { ...f, byBar: f.byBar.slice(1) } },
          { ...session, id: 'x10', figures: { ...f, soundMs: f.playerMs + 1 } },
          { ...session, id: 'x11', figures: { ...f, answered: f.calls + 1 } },
          { ...session, id: 'x12', call: false },
          { ...session, id: 'x13', figures: { ...f, low: null } },
          { ...session, id: 'x14', activeMs: session.endedAt - session.startedAt + 1 },
        ],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.takes).toEqual(takes);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'key', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'scale', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'pattern', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'bpm', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'feel', problem: 'invalid' },
      { collection: 'sessions', index: 6, field: 'seed', problem: 'invalid' },
      ...[7, 8, 9, 10, 11, 12, 13].map((index) => ({
        collection: 'sessions',
        index,
        field: 'figures',
        problem: 'invalid',
      })),
      { collection: 'sessions', index: 14, field: 'activeMs', problem: 'invalid' },
    ]);

    // Exported and read back as they were, the take by its session.
    const repo = await freshRepository();
    await repo.merge({
      sessions: [session],
      attempts: [],
      pieces: [],
      pieceSteps: [],
      scaleRuns: [],
      answers: [],
      takes,
      assignments: [],
      lessons: [],
    });
    expect(await repo.takes({ sessionId: 'im1' })).toEqual(takes);
    const back = parsed(JSON.stringify(await exportOf(repo)));
    expect(back.invalid).toEqual([]);
    expect(back.sessions).toEqual([session]);
    expect(back.takes).toEqual(takes);
  });

  it('keeps the facts of a piece and refuses broken ones', () => {
    const facts = { checksum: '0123abcd', bars: { right: 3, left: 2, both: 3 } };
    const file = parsed(
      fileWith({
        version: 2,
        pieces: [
          samplePiece(1, { facts }),
          { ...samplePiece(2), facts: { checksum: 'x', bars: facts.bars } },
        ],
      }),
    );
    expect(file.pieces).toEqual([samplePiece(1, { facts })]);
    expect(file.invalid).toEqual([
      { collection: 'pieces', index: 1, field: 'facts', problem: 'invalid' },
    ]);
  });

  it('keeps a piece taken out of review and the notes its facts count (P6)', () => {
    const facts = {
      checksum: '0123abcd',
      bars: { right: 3, left: 2, both: 3 },
      notes: { play: 40, skip: 30 },
    };
    const file = parsed(
      fileWith({
        version: 2,
        pieces: [
          samplePiece(1, { facts, review: false }),
          { ...samplePiece(2), review: true },
          { ...samplePiece(3), facts: { ...facts, notes: { play: -1, skip: 0 } } },
        ],
      }),
    );
    expect(file.pieces).toEqual([samplePiece(1, { facts, review: false })]);
    expect(file.invalid).toEqual([
      { collection: 'pieces', index: 1, field: 'review', problem: 'invalid' },
      { collection: 'pieces', index: 2, field: 'facts', problem: 'invalid' },
    ]);
  });
});

describe('a run on a keyboard with fewer keys (G6c)', () => {
  it('imports a step passed in every mode, and the notes played for the player', () => {
    const wait = sampleKeyboardRun('k1');
    const rhythm = sampleKeyboardRun('k2', 'rhythm');
    const memory = sampleKeyboardRun('k3', 'memory');
    const sessions = [wait.session, rhythm.session, memory.session];
    const steps = [...wait.steps, ...rhythm.steps, ...memory.steps];
    expect(sessions.map((s) => [s.steps, s.given])).toEqual([
      [3, 3],
      [3, 3],
      [3, 3],
    ]);
    // In rhythm mode the run's notes are those the player had: three steps, one with one key.
    expect(rhythm.session.rhythm!.notes).toBe(5);
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        sessions,
        pieceSteps: steps,
        scaleRuns: [],
        answers: [],
        takes: [],
      }),
    );
    expect(file.invalid).toEqual([]);
    expect(file.sessions).toEqual(sessions);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.pieceSteps.filter((s) => s.notes?.length === 0)).toHaveLength(3);
  });

  it('is strict about both: a list of no keys or none, a count or nothing', () => {
    const { steps, session } = sampleKeyboardRun('k1');
    const file = parsed(
      fileWith({
        version: 8,
        pieces: [],
        sessions: [
          session,
          { ...session, id: 'x1', given: 0 },
          { ...session, id: 'x2', given: -1 },
          { ...session, id: 'x3', given: 1.5 },
          { ...session, id: 'x4', given: '3' },
          { ...session, id: 'x5', given: null },
          // More notes than any piece has.
          { ...session, id: 'x6', given: 1e15 },
          // The keyboard: two keys of the piano, the lowest under the highest.
          { ...session, id: 'x7', keys: [84, 36] },
          { ...session, id: 'x8', keys: [36] },
          { ...session, id: 'x9', keys: [20, 84] },
          { ...session, id: 'x10', keys: [36, 109] },
          { ...session, id: 'x11', keys: [36.5, 84] },
          { ...session, id: 'x12', keys: { low: 36, high: 84 } },
          { ...session, id: 'x13', keys: [60, 60] },
        ],
        pieceSteps: [
          ...steps,
          // Timings are rhythm mode's: in wait mode a step has none, or the empty list of one
          // passed.
          { ...steps[0]!, id: 'y1', notes: [{ midi: 60, deviation: 5 }] },
          { ...steps[0]!, id: 'y2', notes: null },
          { ...steps[0]!, id: 'y3', notes: {} },
          { ...steps[0]!, id: 'y4', notes: 0 },
          // A step passed took no time and had no wrong note.
          { ...steps[2]!, id: 'y5', ms: 5000 },
          { ...steps[2]!, id: 'y6', wrong: 3 },
        ],
        scaleRuns: [],
        answers: [],
        takes: [],
      }),
    );
    expect(file.sessions).toEqual([session]);
    expect(file.pieceSteps).toEqual(steps);
    expect(file.invalid).toEqual([
      { collection: 'sessions', index: 1, field: 'given', problem: 'invalid' },
      { collection: 'sessions', index: 2, field: 'given', problem: 'invalid' },
      { collection: 'sessions', index: 3, field: 'given', problem: 'invalid' },
      { collection: 'sessions', index: 4, field: 'given', problem: 'invalid' },
      { collection: 'sessions', index: 5, field: 'given', problem: 'invalid' },
      { collection: 'sessions', index: 6, field: 'given', problem: 'invalid' },
      { collection: 'sessions', index: 7, field: 'keys', problem: 'invalid' },
      { collection: 'sessions', index: 8, field: 'keys', problem: 'invalid' },
      { collection: 'sessions', index: 9, field: 'keys', problem: 'invalid' },
      { collection: 'sessions', index: 10, field: 'keys', problem: 'invalid' },
      { collection: 'sessions', index: 11, field: 'keys', problem: 'invalid' },
      { collection: 'sessions', index: 12, field: 'keys', problem: 'invalid' },
      { collection: 'sessions', index: 13, field: 'keys', problem: 'invalid' },
      { collection: 'pieceSteps', index: 4, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 5, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 6, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 7, field: 'notes', problem: 'invalid' },
      { collection: 'pieceSteps', index: 8, field: 'ms', problem: 'invalid' },
      { collection: 'pieceSteps', index: 9, field: 'wrong', problem: 'invalid' },
    ]);
    // Nor a prompt, in memory mode; in rhythm mode a step passed has its share of the run's
    // time, and the extra notes that fell nearest it.
    const memory = sampleKeyboardRun('k3', 'memory').steps[2]!;
    expect(validatePieceStep(memory).ok).toBe(true);
    expect(validatePieceStep({ ...memory, prompts: 1 })).toEqual({ ok: false, field: 'prompts' });
    expect(validatePieceStep({ ...memory, ms: 1 })).toEqual({ ok: false, field: 'ms' });
    const rhythm = sampleKeyboardRun('k2', 'rhythm').steps[2]!;
    expect(validatePieceStep({ ...rhythm, ms: 667, wrong: 2 }).ok).toBe(true);
    // The keyboard and the count are kept as written.
    expect(validateSession(session)).toEqual({ ok: true, value: session });
    expect(session).toMatchObject({ keys: [36, 84], given: 3 });
  });

  it('is refused in part by a build from before: the steps passed; the session’s count is left out', () => {
    for (const mode of ['wait', 'rhythm', 'memory'] as const) {
      const { steps, session } = sampleKeyboardRun('k1', mode);
      // This build keeps every record as it is.
      for (const step of steps) expect(validatePieceStep(step)).toEqual({ ok: true, value: step });
      expect(validateSession(session)).toEqual({ ok: true, value: session });
      // A build before SYNC_SCHEMA 22 refuses the step passed and keeps the rest; it keeps the
      // session without the notes played for the player, which it does not know.
      expect(steps.map((step) => validatePieceStep21(step).ok)).toEqual([true, true, false, true]);
      expect(validatePieceStep21(steps[2])).toEqual({ ok: false, field: 'notes' });
      for (const step of [steps[0]!, steps[1]!, steps[3]!])
        expect(validatePieceStep21(step)).toEqual({ ok: true, value: step });
      const { given, keys, ...before } = session;
      expect(given).toBe(3);
      expect(keys).toEqual([36, 84]);
      expect(validatePieceSession21(session)).toEqual({ ok: true, value: before });
    }
    // On the records of every run from before, the two builds agree.
    const { steps, session } = sampleRun('r1', 3);
    for (const step of steps) expect(validatePieceStep21(step)).toEqual(validatePieceStep(step));
    expect(validatePieceSession21(session)).toEqual(validateSession(session));
    const timed = sampleRhythmRun('r2', 3);
    for (const step of timed.steps)
      expect(validatePieceStep21(step)).toEqual(validatePieceStep(step));
    expect(validatePieceSession21(timed.session)).toEqual(validateSession(timed.session));
  });

  it('round-trips through a file, whose version stays', async () => {
    const source = await freshRepository();
    const runs = [
      sampleKeyboardRun('k1'),
      sampleKeyboardRun('k2', 'rhythm'),
      sampleKeyboardRun('k3', 'memory'),
    ];
    for (const { steps, session } of runs) {
      for (const step of steps) await source.addPieceStep(step, null);
      await source.finishPieceRun(session.id, session);
    }
    const exported = await exportOf(source);
    expect(exported.version).toBe(10);
    const file = parsed(exportText(exported));
    expect(file.invalid).toEqual([]);
    const target = await freshRepository();
    expect(await target.merge(file)).toMatchObject({ sessions: 3, pieceSteps: 12 });
    const byId = <T extends { id: string }>(list: readonly T[]) =>
      [...list].sort((a, b) => (a.id < b.id ? -1 : 1));
    expect(byId((await target.load()).sessions)).toEqual(byId(runs.map((r) => r.session)));
    expect(byId(await target.allPieceSteps())).toEqual(byId(runs.flatMap((r) => r.steps)));
    // Again: nothing new.
    expect(await target.merge(file)).toMatchObject({ sessions: 0, pieceSteps: 0 });
  });

  it('keeps the lowest and highest key among a piece’s facts, and refuses broken ones', () => {
    const facts = {
      checksum: '0123abcd',
      bars: { right: 3, left: 2, both: 3 },
      notes: { play: 40, skip: 30 },
      keys: [33, 88] as const,
    };
    const file = parsed(
      fileWith({
        version: 2,
        pieces: [
          samplePiece(1, { facts }),
          { ...samplePiece(2), facts: { ...facts, keys: [88, 33] } },
          { ...samplePiece(3), facts: { ...facts, keys: [33] } },
          { ...samplePiece(4), facts: { ...facts, keys: [33, 200] } },
          { ...samplePiece(5), facts: { ...facts, keys: '33-88' } },
        ],
      }),
    );
    expect(file.pieces).toEqual([samplePiece(1, { facts })]);
    expect(file.invalid.map((i) => i.field)).toEqual(['facts', 'facts', 'facts', 'facts']);
  });
});
