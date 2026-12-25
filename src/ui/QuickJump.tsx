import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useLocation } from 'wouter';
import type { StoredPiece } from '../core/storedPiece.ts';
import { useI18n } from '../i18n/index.ts';
import {
  buildJumpEntries,
  clearRecentJumps,
  filterJumpEntries,
  JUMP_GROUPS,
  readRecentJumps,
  recordRecentJump,
  resolveRecentEntries,
  type JumpEntry,
  type JumpGroup,
} from './QuickJumpData.ts';
import { InputContext } from './input/context.ts';
import { PracticeContext } from './practice/context.ts';

export interface QuickJumpProps {
  open: boolean;
  onClose: () => void;
}

const EMPTY_PIECES: readonly StoredPiece[] = [];
const subscribeNothing = () => () => undefined;

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function focusablesIn(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('hidden') && !el.closest('[hidden], [inert]'),
  );
}

function useCustomPieces(): readonly StoredPiece[] {
  const store = useContext(PracticeContext);
  return useSyncExternalStore(
    store ? store.subscribe : subscribeNothing,
    () => (store ? store.getSnapshot().pieces : EMPTY_PIECES),
    () => EMPTY_PIECES,
  );
}

/**
 * Command-palette Quick Jump modal: filters pages, practice modes, pieces, lessons, and glossary
 * terms, supports Arrow/Enter/Escape keyboard navigation, traps Tab focus while open, and loads
 * lazily on first open.
 */
export function QuickJump({ open, onClose }: QuickJumpProps) {
  const { t, locale } = useI18n();
  const [, setLocation] = useLocation();
  const input = useContext(InputContext);
  const customPieces = useCustomPieces();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentHrefs, setRecentHrefs] = useState<string[]>(() => readRecentJumps());

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeOptionRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const skipRestoreRef = useRef(false);
  const closingRef = useRef(false);
  const listId = useId();
  const optionPrefix = useId();

  const allEntries = useMemo(
    () => buildJumpEntries({ t, locale, customPieces }),
    [t, locale, customPieces],
  );
  const filtered = useMemo(() => {
    if (query.trim() === '') {
      const recent = resolveRecentEntries(recentHrefs, allEntries);
      return recent.length > 0 ? [...recent, ...allEntries] : allEntries;
    }
    return filterJumpEntries(allEntries, query);
  }, [allEntries, recentHrefs, query]);
  const safeActiveIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);
  const activeEntry = safeActiveIndex >= 0 ? filtered[safeActiveIndex] : undefined;

  const restorePreviousFocus = useCallback(() => {
    const target = previousFocusRef.current;
    previousFocusRef.current = null;
    if (target && target.isConnected) target.focus();
  }, []);

  const closeWithoutRestore = useCallback(() => {
    closingRef.current = true;
    skipRestoreRef.current = true;
    previousFocusRef.current = null;
    onClose();
  }, [onClose]);

  const closeAndRestore = useCallback(() => {
    closingRef.current = true;
    skipRestoreRef.current = true;
    restorePreviousFocus();
    onClose();
  }, [onClose, restorePreviousFocus]);

  const navigateTo = useCallback(
    (entry: JumpEntry) => {
      setRecentHrefs(recordRecentJump(entry.href));
      setLocation(entry.href);
      closeWithoutRestore();
    },
    [setLocation, closeWithoutRestore],
  );

  const handleClearRecent = useCallback(() => {
    clearRecentJumps();
    setRecentHrefs([]);
    setActiveIndex(0);
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      closingRef.current = false;
      skipRestoreRef.current = false;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery('');
      setActiveIndex(0);
      setRecentHrefs(readRecentJumps());
      inputRef.current?.focus();
    } else if (!open && wasOpenRef.current && !skipRestoreRef.current) {
      closingRef.current = true;
      restorePreviousFocus();
    }
    wasOpenRef.current = open;
  }, [open, restorePreviousFocus]);

  useEffect(() => {
    if (!open) return;
    return input?.keyboard.suspend();
  }, [open, input]);

  useEffect(() => {
    if (!open) return;
    const onFocusIn = (event: FocusEvent) => {
      if (closingRef.current) return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (event.target instanceof Node && !dialog.contains(event.target)) {
        inputRef.current?.focus();
      }
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [open]);

  useEffect(() => {
    if (!open || safeActiveIndex < 0) return;
    activeOptionRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [open, safeActiveIndex]);

  const grouped = useMemo(() => {
    const byGroup = new Map<JumpGroup, { entry: JumpEntry; index: number }[]>();
    filtered.forEach((entry, index) => {
      const bucket = byGroup.get(entry.group);
      if (bucket) bucket.push({ entry, index });
      else byGroup.set(entry.group, [{ entry, index }]);
    });
    return JUMP_GROUPS.map((group) => ({ group, items: byGroup.get(group) ?? [] })).filter(
      (section) => section.items.length > 0,
    );
  }, [filtered]);

  if (!open) return null;

  const hasOptions = filtered.length > 0;
  const hasRecent = grouped.some((section) => section.group === 'recent');

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeAndRestore();
      return;
    }
    if (event.key === 'Tab') {
      const focusables = focusablesIn(dialogRef.current);
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      if (focusables.length === 1) {
        event.preventDefault();
        focusables[0]!.focus();
        return;
      }
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !(active instanceof Node) || !dialogRef.current?.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (
        active === last ||
        !(active instanceof Node) ||
        !dialogRef.current?.contains(active)
      ) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (!hasOptions) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (document.activeElement !== inputRef.current) inputRef.current?.focus();
      setActiveIndex((current) => {
        const clamped = Math.min(current, filtered.length - 1);
        return (clamped + 1) % filtered.length;
      });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (document.activeElement !== inputRef.current) inputRef.current?.focus();
      setActiveIndex((current) => {
        const clamped = Math.min(current, filtered.length - 1);
        return (clamped - 1 + filtered.length) % filtered.length;
      });
    } else if (event.key === 'Enter' && event.target === inputRef.current && activeEntry) {
      event.preventDefault();
      navigateTo(activeEntry);
    }
  };

  return (
    <div
      className="jump-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAndRestore();
      }}
    >
      <div
        ref={dialogRef}
        className="jump-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t('jump.open')}
        onKeyDown={handleKeyDown}
      >
        <div className="jump-search">
          <svg className="jump-search-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5L14 14" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="jump-input"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={hasOptions}
            aria-controls={hasOptions ? listId : undefined}
            aria-activedescendant={activeEntry ? `${optionPrefix}-${activeEntry.id}` : undefined}
            aria-label={t('jump.placeholder')}
            placeholder={t('jump.placeholder')}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
          />
          <kbd className="jump-esc-kbd" aria-hidden="true">
            Esc
          </kbd>
        </div>

        <div className="jump-list">
          {!hasOptions ? (
            <p className="jump-empty" role="status">
              {t('jump.empty', { query })}
            </p>
          ) : (
            <>
              {hasRecent && (
                <div className="jump-group-head">
                  <div className="jump-group-title" aria-hidden="true">
                    {t('jump.group.recent')}
                  </div>
                  <button type="button" className="jump-group-clear" onClick={handleClearRecent}>
                    {t('jump.clearRecent')}
                  </button>
                </div>
              )}
              <div id={listId} role="listbox" aria-label={t('jump.open')}>
                {grouped.map(({ group, items }) => (
                  <div
                    key={group}
                    className="jump-group"
                    role="group"
                    aria-label={t(`jump.group.${group}`)}
                  >
                    {group !== 'recent' && (
                      <div className="jump-group-head" role="presentation">
                        <div className="jump-group-title" aria-hidden="true">
                          {t(`jump.group.${group}`)}
                        </div>
                      </div>
                    )}
                    {items.map(({ entry, index }) => {
                      const isActive = index === safeActiveIndex;
                      return (
                        <div
                          key={entry.id}
                          ref={isActive ? activeOptionRef : undefined}
                          id={`${optionPrefix}-${entry.id}`}
                          role="option"
                          aria-selected={isActive}
                          className={isActive ? 'jump-item is-active' : 'jump-item'}
                          onMouseEnter={() => setActiveIndex(index)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => navigateTo(entry)}
                        >
                          <span className="jump-item-title">{entry.title}</span>
                          {entry.subtitle && (
                            <span className="jump-item-subtitle">{entry.subtitle}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuickJump;
