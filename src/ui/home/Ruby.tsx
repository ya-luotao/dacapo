import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'wouter';
import { useT } from '../../i18n/index.ts';
import { readPref, writePref } from '../../lib/localPrefs.ts';
import { useStorageStatus } from '../practice/context.ts';
import { useLogFormat } from '../progress/format.ts';
import { Accessory } from './Accessory.tsx';
import { PianoCat } from './PianoCat.tsx';
import { useWardrobe, WARDROBE, type Item } from './wardrobe.ts';

const SEEN = 'dacapo.ruby.seen';

function Heart() {
  return (
    <svg viewBox="0 0 24 22" aria-hidden="true">
      <path d="M12 20C-10 7 7-5 12 5C18-5 34 7 12 20Z" />
    </svg>
  );
}

function show(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

/** Practice records are the source of truth, even after a restore. Only the outfit and
 * which gifts have been seen belong to this device. */
export function Ruby({ still = false }: { still?: boolean }) {
  const t = useT();
  const { ms, hearts, wearing, wear } = useWardrobe();
  const { loaded } = useStorageStatus();
  const [seen, setSeen] = useState(() => Number(readPref(SEEN)) || 0);
  const [open, setOpen] = useState(false);
  const gift = hearts > seen;

  function close() {
    setOpen(false);
    setSeen(hearts);
    writePref(SEEN, String(hearts));
  }

  if (still) {
    return (
      <div className="ruby-companion">
        <PianoCat look="bow" hearts={0} still />
        <Link className="ruby-tag" href="/start" aria-label={t('home.try')}>
          <Heart />
          Ruby
          <svg className="nav-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m6 4 4 4-4 4" />
          </svg>
        </Link>
      </div>
    );
  }

  return (
    <div className="ruby-companion">
      <PianoCat look={wearing.look} hearts={hearts} />
      <button
        className="ruby-tag"
        type="button"
        aria-haspopup="dialog"
        disabled={!loaded}
        aria-label={t(gift ? 'ruby.gift' : 'ruby.title')}
        onClick={() => setOpen(true)}
      >
        {gift ? (
          <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C1 9 6-4 12 8C17-4 23 9 12 8Z" />
          </svg>
        ) : (
          <Heart />
        )}
        Ruby
        <svg className="nav-icon" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m6 4 4 4-4 4" />
        </svg>
      </button>
      {open && (
        <Wardrobe ms={ms} hearts={hearts} wearing={wearing} seen={seen} wear={wear} close={close} />
      )}
    </div>
  );
}

function Wardrobe({
  ms,
  hearts,
  wearing,
  seen,
  wear,
  close,
}: {
  ms: number;
  hearts: number;
  wearing: Item;
  seen: number;
  wear: (item: Item) => void;
  close: () => void;
}) {
  const t = useT();
  const log = useLogFormat();
  const [trying, setTrying] = useState<Item | null>(null);
  const preview = trying && trying.minutes * 60_000 > ms ? trying : null;
  const target = preview ?? WARDROBE[hearts + 1];
  const remaining = target ? Math.ceil((target.minutes * 60_000 - ms) / 1000) : 0;
  const together =
    ms < 60_000 ? t('progress.duration.seconds', { s: Math.floor(ms / 1000) }) : log.time(ms);

  return createPortal(
    <dialog
      className="ruby-room"
      ref={show}
      aria-labelledby="ruby-title"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="ruby-paper">
        <button
          type="button"
          className="drawer-close"
          aria-label={t('ruby.close')}
          onClick={(e) => e.currentTarget.closest('dialog')?.close()}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
        <h2 id="ruby-title">{t('ruby.title')}</h2>
        <div className="ruby-portrait">
          <div className="ruby-mirror">
            <svg viewBox="0 0 200 180" aria-hidden="true">
              <circle cx="100" cy="91" r="78" fill="#ffd59f" />
              <path
                fill="#e88c23"
                d="M10 50q2 10 9 11q-7 1-9 11q-1-10-9-11q8-1 9-11M163 8q2 12 10 13q-9 2-10 14q-1-12-10-14q8-1 10-13M175 114q1 8 7 9q-6 0-7 9q-2-9-7-9q6-1 7-9"
              />
              <path
                fill="#30201c"
                d="M27 27l19-10v17c0 8-12 8-10 2q2-4 8-4V23l-15 8v12c0 6-12 8-10 1q2-4 8-4ZM169 55l7 19q2 8-8 8q-8-1-2-7l7-2-6-18q14-1 14 11q-4-6-10-5Z"
              />
              <path
                d="M32 149Q15 162 37 170Q100 181 165 169Q185 160 167 150Q108 139 32 149Z"
                fill="#d94045"
                stroke="#30201c"
                strokeWidth="2"
              />
              <path d="M28 155Q97 170 172 155" stroke="#ffb461" fill="none" strokeWidth="2" />
            </svg>
            <PianoCat dressing look={(preview ?? wearing).look} hearts={hearts} />
          </div>
          <div>
            <div className="ruby-hearts" aria-hidden="true">
              {WARDROBE.slice(1).map(({ look }, i) => (
                <span key={look} data-full={i < hearts || undefined}>
                  <Heart />
                </span>
              ))}
            </div>
            <h3>{t(`ruby.bond.${WARDROBE[hearts]!.look}`)}</h3>
            <p>
              {ms ? (
                t('ruby.together', { time: together })
              ) : (
                <Link href="/play">{t('ruby.start')} →</Link>
              )}
            </p>
          </div>
        </div>
        <div className="ruby-shelf-title">
          <h3>{t('ruby.wardrobe')}</h3>
          <span>
            {hearts + 1} / {WARDROBE.length}
          </span>
        </div>
        <div className="ruby-shelf">
          {WARDROBE.map((item, index) => {
            const locked = index > hearts;
            const selected = wearing === item;
            return (
              <button
                key={item.look}
                type="button"
                aria-pressed={selected}
                data-preview={preview === item || undefined}
                onClick={() => {
                  setTrying(locked ? item : null);
                  if (!locked) wear(item);
                }}
              >
                <svg viewBox="-45 -36 90 72" aria-hidden="true">
                  <Accessory look={item.look} />
                </svg>
                {t(`ruby.look.${item.look}`)}
                <span>
                  {locked ? (
                    <>
                      <svg className="nav-icon" viewBox="0 0 16 16" aria-hidden="true">
                        <rect x="3" y="7" width="10" height="8" rx="2" />
                        <path d="M5 7V5a3 3 0 0 1 6 0v2" />
                      </svg>
                      <span className="visually-hidden">{t('ruby.preview')}</span>
                      {t('progress.minutes', { n: item.minutes })}
                    </>
                  ) : selected ? (
                    t('ruby.wearing')
                  ) : index > seen ? (
                    t('ruby.new')
                  ) : (
                    t('ruby.wear')
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <p className="ruby-next" role="status">
          {preview && <strong>{t('ruby.preview')} · </strong>}
          {target
            ? t('ruby.next', {
                time:
                  remaining < 60
                    ? t('progress.duration.seconds', { s: remaining })
                    : t('progress.minutes', { n: Math.ceil(remaining / 60) }),
                item: t(`ruby.look.${target.look}`),
              })
            : t('ruby.all')}
        </p>
      </div>
    </dialog>,
    document.body,
  );
}
