import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'wouter';
import { dailyTotals, practiceLog } from '../../core/streak.ts';
import { useT } from '../../i18n/index.ts';
import { NavIcon } from '../NavIcon.tsx';
import { usePractice, useStorageStatus } from '../practice/context.ts';
import { DayHistory } from '../progress/DayHistory.tsx';
import { FamilyProgress } from '../progress/families/FamilyProgress.tsx';
import { useGoal } from '../progress/goal.ts';
import { WeaknessHeatmap } from '../progress/heatmap/WeaknessHeatmap.tsx';
import { PracticeFigures } from '../progress/PracticeFigures.tsx';
import { SessionList } from '../progress/SessionList.tsx';
import { Trends } from '../progress/trends/Trends.tsx';
import { useNow } from '../progress/useNow.ts';
import { WeekRecap } from '../progress/WeekRecap.tsx';
import { WhereYouAre } from '../progress/WhereYouAre.tsx';
import { profileUrl } from '../settings/account.ts';
import { readStartPref } from '../start/prefs.ts';
import { levelStartPath, pieceStartPath } from '../startParams.ts';
import { useSyncStatus } from '../sync/context.ts';

const SYNC_ENDPOINT = import.meta.env.VITE_SYNC_ENDPOINT ?? '';

const ShareCardDialog = lazy(() =>
  import('../progress/ShareCardDialog.tsx').then((m) => ({ default: m.ShareCardDialog })),
);

const FIRST_PRACTICE = {
  read: levelStartPath('read', { family: 'notes', level: 'L1' }),
  ear: levelStartPath('ear', { family: 'interval', level: 'I1' }),
  pieces: pieceStartPath('beethoven-ode-to-joy', {
    bars: { from: 0, to: 3 },
    hands: 'right',
    mode: 'wait',
    tempo: null,
  }),
};

function ProgressPreview() {
  const t = useT();
  return (
    <section className="progress-preview" aria-labelledby="progress-preview">
      <h2 id="progress-preview">{t('progress.preview')}</h2>
      <div className="practice-links">
        {(['read', 'ear', 'pieces'] as const).map((page) => (
          <Link key={page} className={`practice-link art-${page}`} href={FIRST_PRACTICE[page]}>
            <span>
              <strong>{t(page === 'read' ? 'progress.empty.action' : `nav.${page}`)}</strong>
              {t(`progress.preview.${page}`)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ProgressPage() {
  const t = useT();
  const { loaded } = useStorageStatus();
  const { sessions, stats, answers, attempts, lessons } = usePractice();
  const syncStatus = useSyncStatus();
  // A lesson ticked is practice too: with ticks alone the page has where the player is. So it
  // has for whoever said on the start page where they start from (docs/START.md).
  const [answered] = useState(() => readStartPref() !== null);
  const [shareOpen, setShareOpen] = useState(false);
  const begun = lessons.length > 0 || answered;
  const empty = sessions.length === 0 && !begun;
  const now = useNow();
  // Each day by the goal it had (docs/PERSONAL.md): the streak, the chart's line and the grid.
  const goal = useGoal();
  const log = useMemo(() => practiceLog(sessions, { now, goal }), [sessions, now, goal]);
  const piecesToday = useMemo(() => {
    const pieces = sessions.filter((s) => s.kind === 'piece');
    return pieces.length === 0 ? null : (dailyTotals(pieces).get(log.today) ?? 0);
  }, [sessions, log.today]);

  const liveProfileUrl =
    SYNC_ENDPOINT &&
    syncStatus?.account &&
    syncStatus.profile?.username &&
    syncStatus.profile.settings.visibility !== 'off'
      ? profileUrl(SYNC_ENDPOINT, syncStatus.profile.username)
      : null;

  return (
    <section className="progress">
      <header className="practice-cover">
        <h1>{t('progress.title')}</h1>
        {loaded && empty && <p className="muted read-intro">{t('progress.empty')}</p>}
        <div className="progress-links">
          <Link className="progress-assignments" href="/assignments">
            <NavIcon path="/assignments" /> {t('progress.assignments')}
          </Link>
          {loaded && !empty && (
            <button
              type="button"
              className="button is-compact progress-share-button"
              onClick={() => setShareOpen(true)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <rect x="2" y="3" width="12" height="10" rx="1.75" />
                <circle cx="5.75" cy="6.5" r="1" />
                <path d="M3.5 11.5l3-3 2.25 2 2-2.25L13 11.5" />
              </svg>
              <span>{t('progress.share.open')}</span>
            </button>
          )}
          {syncStatus &&
            (liveProfileUrl ? (
              <a
                className="progress-profile-link"
                href={liveProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M2.5 8h11M8 2a8.5 8.5 0 0 1 0 12M8 2a8.5 8.5 0 0 0 0 12" />
                </svg>
                <span>{t('progress.profile.live')}</span>
              </a>
            ) : (
              <Link className="progress-profile-link" href="/settings">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M2.5 8h11M8 2a8.5 8.5 0 0 1 0 12M8 2a8.5 8.5 0 0 0 0 12" />
                </svg>
                <span>{t('progress.profile.link')}</span>
              </Link>
            ))}
        </div>
      </header>
      {!loaded ? (
        <p className="muted" role="status">
          {t('storage.loading')}
        </p>
      ) : (
        <>
          <PracticeFigures log={log} piecesToday={piecesToday} />
          {empty ? <ProgressPreview /> : <WhereYouAre today={log.today} />}
          {sessions.length > 0 && (
            <>
              <DayHistory history={log.history} totals={log.totals} today={log.today} goal={goal} />
              <WeaknessHeatmap stats={stats} />
              <FamilyProgress answers={answers} />
            </>
          )}
          {/* What the weeks came to, then how the practices are going (docs/PERSONAL.md). */}
          {!empty && <WeekRecap today={log.today} />}
          {sessions.length > 0 && (
            <>
              <Trends sessions={sessions} attempts={attempts} answers={answers} today={log.today} />
              <SessionList sessions={sessions} />
            </>
          )}
        </>
      )}
      {shareOpen && (
        <Suspense fallback={null}>
          <ShareCardDialog log={log} goal={goal} onClose={() => setShareOpen(false)} />
        </Suspense>
      )}
    </section>
  );
}
