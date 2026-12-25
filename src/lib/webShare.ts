// Thin wrapper over the Web Share API (`navigator.share`) with graceful feature detection and
// silent handling of user cancellation (`AbortError`).

export type NativeShareOutcome = 'shared' | 'cancelled' | 'failed';

interface NavigatorLike {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data?: ShareData) => boolean;
}

function getNavigator(nav?: NavigatorLike): NavigatorLike | undefined {
  return nav ?? (typeof navigator !== 'undefined' ? navigator : undefined);
}

/** Whether the current environment supports sharing a URL through the OS share sheet. */
export function canWebShareLink(nav?: NavigatorLike): boolean {
  const target = getNavigator(nav);
  if (!target || typeof target.share !== 'function') return false;
  if (typeof target.canShare !== 'function') return true;
  try {
    return target.canShare({ url: 'https://playdacapo.com/' });
  } catch {
    return false;
  }
}

/** Whether the current environment supports sharing a file of `type` through the OS share sheet. */
export function canWebShareFile(file: File, nav?: NavigatorLike): boolean {
  const target = getNavigator(nav);
  if (!target || typeof target.share !== 'function' || typeof target.canShare !== 'function') {
    return false;
  }
  try {
    return target.canShare({ files: [file] });
  } catch {
    return false;
  }
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

/** Shares a link via `navigator.share`, distinguishing cancellation from failure. */
export async function webShareLink(
  data: { title: string; text?: string; url: string },
  nav?: NavigatorLike,
): Promise<NativeShareOutcome> {
  const target = getNavigator(nav);
  if (!target?.share) return 'failed';
  try {
    await target.share(data);
    return 'shared';
  } catch (error) {
    return isAbortError(error) ? 'cancelled' : 'failed';
  }
}

/** Shares a file via `navigator.share`, distinguishing cancellation from failure. */
export async function webShareFile(
  data: { title: string; text?: string; file: File },
  nav?: NavigatorLike,
): Promise<NativeShareOutcome> {
  const target = getNavigator(nav);
  if (!target?.share) return 'failed';
  try {
    await target.share({ title: data.title, text: data.text, files: [data.file] });
    return 'shared';
  } catch (error) {
    return isAbortError(error) ? 'cancelled' : 'failed';
  }
}
