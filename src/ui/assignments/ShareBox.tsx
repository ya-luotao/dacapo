import { useId, useMemo, useRef, useState } from 'react';
import {
  encodeShare,
  shareFileName,
  shareFileText,
  shareLink,
  type Shared,
} from '../../core/assignmentShare.ts';
import { encodeQr, qrSvgMarkup } from '../../core/qr.ts';
import { useT, type MessageKey } from '../../i18n/index.ts';
import { downloadText } from '../../lib/download.ts';
import { appUrl } from '../../lib/links.ts';
import {
  canWebShareFile,
  canWebShareLink,
  webShareFile,
  webShareLink,
} from '../../lib/webShare.ts';
import { QrCode } from './QrCode.tsx';

function qrFileName(shared: Shared): string {
  return shareFileName(shared).replace(/\.(dacapo-assignment|dacapo-report)\.json$/, '-qr.svg');
}

function sharedTitle(shared: Shared): string {
  return shared.kind === 'assignment' ? shared.assignment.title : shared.report.title;
}

function canShareJsonFiles(): boolean {
  if (typeof File === 'undefined') return false;
  return canWebShareFile(new File(['{}'], 'share.json', { type: 'application/json' }));
}

/**
 * An assignment or a report on its way out (docs/ASSIGNMENTS.md, "Sharing"): as a link to copy,
 * share natively or scan as a QR code, and as a file. dacapo sends neither: whoever shares it
 * does, however they like. `fileOnly` says why there is no link (the assignment names an imported
 * piece, whose MusicXML only a file carries); a link too large to be one goes as a file too.
 */
export function ShareBox({
  shared,
  fileOnly,
  linkHelp,
  tooLarge = 'assignments.share.tooLarge',
}: {
  shared: Shared;
  fileOnly?: MessageKey;
  linkHelp: MessageKey;
  /** What to say of one too large for a link. */
  tooLarge?: MessageKey;
}) {
  const t = useT();
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  // What became of copying/sharing which link: a link changed since (a report's note) is not the one acted on.
  const [linkStatus, setLinkStatus] = useState<{
    url: string;
    state: 'copied' | 'copyFailed' | 'shareFailed';
  } | null>(null);
  const [fileShareFailed, setFileShareFailed] = useState(false);

  const url = useMemo(() => {
    if (fileOnly) return null;
    const data = encodeShare(shared);
    return data === null ? null : shareLink(appUrl(), data);
  }, [shared, fileOnly]);

  const qr = useMemo(() => (url ? encodeQr(url) : null), [url]);
  const nativeLink = useMemo(() => canWebShareLink(), []);
  const nativeFile = useMemo(() => canShareJsonFiles(), []);

  const title = sharedTitle(shared);
  const status = linkStatus && linkStatus.url === url ? linkStatus.state : null;

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setLinkStatus({ url, state: 'copied' });
    } catch {
      // No clipboard here: the link is selected, to be copied by hand.
      field.current?.select();
      setLinkStatus({ url, state: 'copyFailed' });
    }
  }

  async function shareLinkNative() {
    if (!url) return;
    const outcome = await webShareLink({ title, url });
    if (outcome === 'failed') setLinkStatus({ url, state: 'shareFailed' });
    else if (outcome === 'shared') setLinkStatus(null);
  }

  async function shareFileNative() {
    setFileShareFailed(false);
    const file = new File([shareFileText(shared)], shareFileName(shared), {
      type: 'application/json',
    });
    const outcome = await webShareFile({ title, file });
    if (outcome === 'failed') setFileShareFailed(true);
  }

  return (
    <div className="share">
      {url ? (
        <>
          <div className="share-way">
            <label htmlFor={`${id}-link`} className="share-label">
              {t('assignments.share.link')}
            </label>
            <div className="share-link">
              <input
                id={`${id}-link`}
                ref={field}
                className="text-input"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
              <button
                type="button"
                className="button button-primary"
                onClick={() => void copyLink()}
              >
                {t('settings.profile.copy')}
              </button>
              {nativeLink && (
                <button type="button" className="button" onClick={() => void shareLinkNative()}>
                  {t('assignments.share.native')}
                </button>
              )}
            </div>
            {status ? (
              <p
                className={status === 'copied' ? 'data-status' : 'data-status is-warning'}
                role={status === 'copied' ? 'status' : 'alert'}
              >
                {t(
                  status === 'copied'
                    ? 'settings.profile.copied'
                    : status === 'copyFailed'
                      ? 'settings.profile.copyFailed'
                      : 'assignments.share.native.failed',
                )}
              </p>
            ) : (
              <p className="help">{t(linkHelp)}</p>
            )}
          </div>

          <div className="share-way">
            <span className="share-label">{t('assignments.share.qr')}</span>
            {qr ? (
              <div className="share-qr">
                <div className="share-qr-frame">
                  <QrCode matrix={qr} label={t('assignments.share.qr.alt', { title })} />
                </div>
                <div className="share-qr-info">
                  <p className="help">{t('assignments.share.qr.help')}</p>
                  <div className="actions">
                    <button
                      type="button"
                      className="button is-compact"
                      onClick={() =>
                        downloadText(qrSvgMarkup(qr), qrFileName(shared), 'image/svg+xml')
                      }
                    >
                      {t('assignments.share.qr.save')}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="help">{t('assignments.share.qr.tooLarge')}</p>
            )}
          </div>
        </>
      ) : (
        <p className="help">{t(fileOnly ?? tooLarge)}</p>
      )}
      <div className="share-way">
        <span className="share-label">{t('assignments.share.file')}</span>
        <div className="actions">
          <button
            type="button"
            className="button"
            onClick={() => downloadText(shareFileText(shared), shareFileName(shared))}
          >
            {t('assignments.share.save')}
          </button>
          {nativeFile && (
            <button type="button" className="button" onClick={() => void shareFileNative()}>
              {t('assignments.share.native')}
            </button>
          )}
        </div>
        {fileShareFailed && (
          <p className="data-status is-warning" role="alert">
            {t('assignments.share.native.failed')}
          </p>
        )}
        <p className="help">{t('assignments.share.file.help', { file: shareFileName(shared) })}</p>
      </div>
    </div>
  );
}
