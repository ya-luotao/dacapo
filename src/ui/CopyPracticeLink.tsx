import { useEffect, useState } from 'react';
import { useT } from '../i18n/index.ts';
import { practiceShareUrl } from './startParams.ts';

/**
 * Restrained "Copy link to this practice" action that copies a `#/...?...` deep link compatible
 * with `startParams.ts`. Resets feedback automatically when the path changes or after a moment.
 */
export function CopyPracticeLink({
  path,
  compact = false,
  className,
}: {
  path: string;
  compact?: boolean;
  className?: string;
}) {
  const t = useT();
  const [feedback, setFeedback] = useState<{ path: string; state: 'copied' | 'failed' } | null>(
    null,
  );
  const state = feedback && feedback.path === path ? feedback.state : null;

  useEffect(() => {
    if (!state) return;
    const timer = window.setTimeout(() => setFeedback(null), 2500);
    return () => window.clearTimeout(timer);
  }, [state, path]);

  async function copy() {
    const url = practiceShareUrl(path);
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ path, state: 'copied' });
    } catch {
      setFeedback({ path, state: 'failed' });
    }
  }

  const label =
    state === 'copied'
      ? t('practice.copyLink.copied')
      : state === 'failed'
        ? t('practice.copyLink.failed')
        : t(compact ? 'practice.copyLink.short' : 'practice.copyLink');

  const classes = [
    compact ? 'button is-compact' : 'button-link',
    'practice-copy-link',
    state === 'copied' ? 'is-copied' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className="practice-copy-wrap">
      <button
        type="button"
        className={classes}
        aria-label={t('practice.copyLink')}
        title={t('practice.copyLink')}
        onClick={() => void copy()}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {state === 'copied' ? (
            <path d="M3.5 8.5l3 3 6-7" />
          ) : (
            <>
              <path d="M6.5 9.5l3-3" />
              <path d="M9 11l-1.5 1.5a2.5 2.5 0 0 1-3.5-3.5L5.5 7.5" />
              <path d="M7 5l1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L10.5 8.5" />
            </>
          )}
        </svg>
        <span>{label}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state === 'copied'
          ? t('practice.copyLink.copied')
          : state === 'failed'
            ? t('practice.copyLink.failed')
            : ''}
      </span>
    </span>
  );
}
