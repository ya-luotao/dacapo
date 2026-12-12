import { Link } from 'wouter';
import type { PracticeLog } from '../../core/streak.ts';
import { SENTENCE_GAP, useI18n } from '../../i18n/index.ts';
import { PracticeMeter } from '../PracticeMeter.tsx';
import { useLogFormat } from './format.ts';

const MINUTE_MS = 60_000;

/** `piecesToday`: today's time on pieces, or null when no piece was ever practised. */
export function PracticeFigures({
  log,
  piecesToday = null,
}: {
  log: PracticeLog;
  piecesToday?: number | null;
}) {
  const { t, locale } = useI18n();
  const format = useLogFormat();
  const reached = log.todayMs >= log.goalMs;

  return (
    <div className="practice-figures">
      <dl className="figures">
        <div>
          <dt>{t('progress.today')}</dt>
          <dd>{format.minutes(log.todayMs)}</dd>
        </div>
        <div>
          <dt>{t('progress.streak')}</dt>
          <dd>{format.days(log.currentStreak)}</dd>
        </div>
        <div>
          <dt>{t('progress.longest')}</dt>
          <dd>{format.days(log.longestStreak)}</dd>
        </div>
      </dl>
      <PracticeMeter done={log.todayMs} total={log.goalMs} />
      <p className={reached ? 'goal is-reached' : 'goal'}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {reached ? <path d="M3.5 8.5l3 3 6-7" /> : <circle cx="8" cy="8" r="5.5" />}
        </svg>
        {reached
          ? t('progress.today.reached')
          : t('progress.today.toGo', {
              n: Math.ceil((log.goalMs - log.todayMs) / MINUTE_MS),
            })}
      </p>
      {piecesToday !== null && (
        <p className="help">{t('progress.pieces', { time: format.minutes(piecesToday) })}</p>
      )}
      {/* The goal is today's: the days before a change keep the goal they had. */}
      <p className="help">
        {t('progress.goal', { n: log.goalMs / MINUTE_MS })}
        {SENTENCE_GAP[locale]}
        <Link href="/settings">{t('progress.goal.change')}</Link>
      </p>
    </div>
  );
}
