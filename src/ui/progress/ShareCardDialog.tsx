import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'wouter';
import { weekRecaps, type WeekRecap } from '../../core/recap.ts';
import {
  renderShareCardSvg,
  shareCardFileName,
  type ShareCardContent,
  type ShareCardDailyBar,
  type ShareCardKind,
  type ShareCardTheme,
} from '../../core/shareCard.ts';
import {
  addDays,
  levelOn,
  monthStarts,
  yearGrid,
  type DayKey,
  type PracticeLog,
} from '../../core/streak.ts';
import { FIRST_DAY, useI18n } from '../../i18n/index.ts';
import { downloadText } from '../../lib/download.ts';
import { webShareFile } from '../../lib/webShare.ts';
import { WARDROBE, useWardrobe } from '../home/wardrobe.ts';
import { Segmented } from '../Segmented.tsx';
import { readStartPref } from '../start/prefs.ts';
import { useSyncStatus } from '../sync/context.ts';
import { useLessonTicks } from '../today/lessonTicks.ts';
import { useTodayRecords } from '../today/useTodayRecords.ts';
import { useLogFormat } from './format.ts';
import { useRecapFormat } from './recapFormat.ts';
import {
  canCopyPngImage,
  canSharePngImage,
  copyPngBlob,
  downloadPngBlob,
  svgToPngBlob,
} from './shareCardExport.ts';

const KINDS: readonly ShareCardKind[] = ['week', 'year', 'ruby'];
const THEMES: readonly ShareCardTheme[] = ['light', 'dark'];
const MINUTE_MS = 60_000;

function detectInitialTheme(): ShareCardTheme {
  const attr = document.documentElement.dataset.theme;
  if (attr === 'dark') return 'dark';
  if (attr === 'light') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function toDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Pure front-end local achievement share card dialog (0 backend, 0 privacy leak).
 * Supports Weekly Recap, Year Practice Grid, and Ruby Milestone in Paper Postcard (16:9) layout.
 */
export function ShareCardDialog({
  log,
  goal,
  onClose,
}: {
  log: PracticeLog;
  goal: (day: DayKey) => number;
  onClose: () => void;
}) {
  const { t, locale } = useI18n();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const logFormat = useLogFormat();
  const recapFormat = useRecapFormat();
  const records = useTodayRecords();
  const lessons = useLessonTicks();
  const [start] = useState(readStartPref);
  const { ms: rubyMs, hearts, wearing } = useWardrobe();
  const syncStatus = useSyncStatus();

  const [kind, setKind] = useState<ShareCardKind>(() => (log.totals.size > 0 ? 'week' : 'ruby'));
  const [weekChoice, setWeekChoice] = useState<'current' | 'last'>('current');
  const [theme, setTheme] = useState<ShareCardTheme>(detectInitialTheme);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  const canCopy = useMemo(() => canCopyPngImage(), []);
  const canShare = useMemo(() => canSharePngImage(), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const recaps = useMemo(
    () =>
      records
        ? weekRecaps(records, { today: log.today, firstDay: FIRST_DAY[locale], lessons, start })
        : null,
    [records, log.today, locale, lessons, start],
  );

  // If this week has no practice yet and last week exists, offer last week cleanly when selected.
  const activeWeekChoice: 'current' | 'last' =
    weekChoice === 'last' && recaps?.last ? 'last' : 'current';
  const activeRecap: WeekRecap | null = recaps
    ? activeWeekChoice === 'last' && recaps.last
      ? recaps.last
      : recaps.current
    : null;

  const content = useMemo<ShareCardContent>(() => {
    const bondTitle = t(`ruby.bond.${WARDROBE[hearts]!.look}`);

    if (kind === 'year') {
      const cols = yearGrid(log.totals, log.today, { firstDay: FIRST_DAY[locale] });
      const labels = monthStarts(cols);
      const days = cols.flat().filter((d) => d !== null);
      const practised = days.filter((d) => d.ms > 0).length;
      const totalMs = days.reduce((sum, d) => sum + d.ms, 0);
      return {
        kind: 'year',
        headerTag: t('progress.share.year.tag'),
        stats: [
          { label: t('progress.share.year.days'), value: logFormat.days(practised) },
          { label: t('progress.share.year.time'), value: logFormat.time(totalMs) },
          { label: t('progress.longest'), value: logFormat.days(log.longestStreak) },
        ],
        columns: cols.map((col) => col.map((d) => (d === null ? null : levelOn(d, goal)))),
        months: [...labels.entries()].map(([col, day]) => ({
          col,
          label: logFormat.month(day),
        })),
        gridCaption: t('progress.share.year.caption'),
        legendLess: t('progress.share.year.less'),
        legendMore: t('progress.share.year.more'),
        ruby: { look: wearing.look, hearts },
      };
    }

    if (kind === 'ruby') {
      const together =
        rubyMs < MINUTE_MS
          ? t('progress.duration.seconds', { s: Math.floor(rubyMs / 1000) })
          : logFormat.time(rubyMs);
      const nextTarget = WARDROBE[hearts + 1];
      const remaining = nextTarget
        ? Math.ceil((nextTarget.minutes * MINUTE_MS - rubyMs) / 1000)
        : 0;
      const nextHint = nextTarget
        ? t('ruby.next', {
            time:
              remaining < 60
                ? t('progress.duration.seconds', { s: remaining })
                : t('progress.minutes', { n: Math.ceil(remaining / 60) }),
            item: t(`ruby.look.${nextTarget.look}`),
          })
        : t('ruby.all');
      return {
        kind: 'ruby',
        headerTag: t('progress.share.ruby.tag'),
        headline: `Ruby · ${bondTitle}`,
        subline: t('progress.share.ruby.subline', {
          time: together,
          unlocked: `${hearts + 1} / ${WARDROBE.length}`,
        }),
        look: wearing.look,
        hearts,
        wardrobe: WARDROBE.map((item, idx) => ({
          look: item.look,
          name: t(`ruby.look.${item.look}`),
          unlocked: idx <= hearts,
          wearing: wearing === item,
        })),
        wearingTag: t('ruby.wearing'),
        nextHint,
      };
    }

    // Weekly recap (default)
    const fallbackStart = addDays(log.today, -6);
    const weekStart = activeRecap?.start ?? fallbackStart;
    const daily: ShareCardDailyBar[] = Array.from({ length: 7 }, (_, i) => {
      const day = addDays(weekStart, i);
      const ms = log.totals.get(day) ?? 0;
      const minutes = ms > 0 ? Math.max(1, Math.floor(ms / MINUTE_MS)) : 0;
      return {
        label: logFormat.weekday(day),
        minutes,
        reached: ms >= goal(day),
      };
    });
    const weekMs = activeRecap?.ms ?? daily.reduce((s, d) => s + d.minutes * MINUTE_MS, 0);
    const practisedDays = activeRecap?.practised ?? daily.filter((d) => d.minutes > 0).length;
    const totalDays = activeRecap?.days ?? 7;
    const rangeText = activeRecap ? recapFormat.range(activeRecap) : '';
    const highlights = (activeRecap?.lines ?? []).slice(0, 3).map((line) => ({
      label: recapFormat.headline(line),
      detail: recapFormat.names(line).slice(0, 2).join(t('app.listSeparator')),
    }));
    const weekTitle =
      activeWeekChoice === 'last' ? t('progress.week.last') : t('progress.week.current');

    return {
      kind: 'week',
      headerTag: rangeText ? `${weekTitle} · ${rangeText}` : weekTitle,
      headline: t(
        activeWeekChoice === 'last'
          ? 'progress.share.week.headline.last'
          : 'progress.share.week.headline.current',
        { time: logFormat.time(weekMs) },
      ),
      subline: t('progress.share.week.subline', {
        days: t('progress.week.days.of', { n: practisedDays, of: totalDays }),
        streak: logFormat.days(log.currentStreak),
      }),
      daily,
      minuteSuffix: t('progress.share.minuteSuffix'),
      highlights,
      emptyHighlight: t(
        activeWeekChoice === 'last' ? 'progress.week.empty.last' : 'progress.week.empty.current',
      ),
      ruby: {
        look: wearing.look,
        hearts,
        title: `Ruby · ${bondTitle}`,
        caption: t('progress.share.week.caption'),
      },
    };
  }, [
    kind,
    t,
    locale,
    log,
    goal,
    logFormat,
    recapFormat,
    activeRecap,
    activeWeekChoice,
    wearing,
    hearts,
    rubyMs,
  ]);

  const svg = useMemo(
    () =>
      renderShareCardSvg(content, {
        locale,
        theme,
        footerLeft: t('progress.share.footer'),
      }),
    [content, locale, theme, t],
  );
  const previewSrc = useMemo(() => toDataUrl(svg), [svg]);

  async function savePng() {
    setBusy(true);
    setStatus(null);
    try {
      const blob = await svgToPngBlob(svg);
      await downloadPngBlob(blob, shareCardFileName(kind, log.today, 'png'));
      setStatus({ tone: 'ok', text: t('progress.share.saved') });
    } catch {
      setStatus({ tone: 'warn', text: t('progress.share.failed') });
    } finally {
      setBusy(false);
    }
  }

  async function sharePng() {
    setBusy(true);
    setStatus(null);
    try {
      const blob = await svgToPngBlob(svg);
      const file = new File([blob], shareCardFileName(kind, log.today, 'png'), {
        type: 'image/png',
      });
      const outcome = await webShareFile({ title: t('progress.share.title'), file });
      if (outcome === 'failed') setStatus({ tone: 'warn', text: t('progress.share.failed') });
    } catch {
      setStatus({ tone: 'warn', text: t('progress.share.failed') });
    } finally {
      setBusy(false);
    }
  }

  async function copyPng() {
    setBusy(true);
    setStatus(null);
    try {
      const blob = await svgToPngBlob(svg);
      const ok = await copyPngBlob(blob);
      setStatus(
        ok
          ? { tone: 'ok', text: t('progress.share.copied') }
          : { tone: 'warn', text: t('progress.share.copyFailed') },
      );
    } catch {
      setStatus({ tone: 'warn', text: t('progress.share.copyFailed') });
    } finally {
      setBusy(false);
    }
  }

  function saveSvg() {
    downloadText(svg, shareCardFileName(kind, log.today, 'svg'), 'image/svg+xml');
    setStatus({ tone: 'ok', text: t('progress.share.saved') });
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className="progress-share-dialog"
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="progress-share-sheet">
        <div className="progress-share-head">
          <h2 id={`${id}-title`}>{t('progress.share.title')}</h2>
          <button
            type="button"
            className="drawer-close"
            aria-label={t('pieces.import.close')}
            onClick={() => dialogRef.current?.close()}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>

        <div className="share-card-controls">
          <Segmented
            legend={t('progress.share.kind')}
            name={`${id}-kind`}
            options={KINDS.map((k) => ({ value: k, label: t(`progress.share.kind.${k}`) }))}
            value={kind}
            onChange={(next) => {
              setKind(next);
              setStatus(null);
            }}
          />
          {kind === 'week' && recaps?.last && (
            <Segmented
              legend={t('progress.share.weekRange')}
              name={`${id}-week`}
              options={[
                { value: 'current' as const, label: t('progress.week.current') },
                { value: 'last' as const, label: t('progress.week.last') },
              ]}
              value={activeWeekChoice}
              onChange={(next) => {
                setWeekChoice(next);
                setStatus(null);
              }}
            />
          )}
          <Segmented
            legend={t('settings.theme')}
            name={`${id}-theme`}
            options={THEMES.map((th) => ({ value: th, label: t(`settings.theme.${th}`) }))}
            value={theme}
            onChange={(next) => {
              setTheme(next);
              setStatus(null);
            }}
          />
        </div>

        <div className="share-card-preview">
          <img src={previewSrc} alt={t(`progress.share.kind.${kind}`)} width={1200} height={675} />
        </div>

        <div className="actions share-card-actions">
          <button
            type="button"
            className="button button-primary"
            disabled={busy}
            onClick={() => void savePng()}
          >
            {t('progress.share.savePng')}
          </button>
          {canShare && (
            <button
              type="button"
              className="button"
              disabled={busy}
              onClick={() => void sharePng()}
            >
              {t('assignments.share.native')}
            </button>
          )}
          {canCopy && (
            <button type="button" className="button" disabled={busy} onClick={() => void copyPng()}>
              {t('progress.share.copyImage')}
            </button>
          )}
          <button type="button" className="button-link" disabled={busy} onClick={saveSvg}>
            {t('progress.share.saveSvg')}
          </button>
        </div>

        {status && (
          <p
            className={status.tone === 'ok' ? 'data-status' : 'data-status is-warning'}
            role={status.tone === 'ok' ? 'status' : 'alert'}
          >
            {status.text}
          </p>
        )}

        <p className="help share-card-privacy">
          {t('progress.share.privacy')}
          {syncStatus && (
            <>
              {' '}
              <Link href="/settings" onClick={() => dialogRef.current?.close()}>
                {t('progress.profile.hint')}
              </Link>
            </>
          )}
        </p>
      </div>
    </dialog>,
    document.body,
  );
}
