// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { hasOpenDialog } from './dialog.ts';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('hasOpenDialog', () => {
  it('returns false when no dialog or modal is open, or root is null', () => {
    expect(hasOpenDialog()).toBe(false);
    expect(hasOpenDialog(null)).toBe(false);

    const closed = document.createElement('dialog');
    document.body.append(closed);
    expect(hasOpenDialog()).toBe(false);
  });

  it('detects native <dialog open>, [role="dialog"], and [aria-modal="true"]', () => {
    const native = document.createElement('dialog');
    native.setAttribute('open', '');
    document.body.append(native);
    expect(hasOpenDialog()).toBe(true);
    native.remove();

    const ariaDialog = document.createElement('div');
    ariaDialog.setAttribute('role', 'dialog');
    document.body.append(ariaDialog);
    expect(hasOpenDialog()).toBe(true);
    ariaDialog.remove();

    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    document.body.append(modal);
    expect(hasOpenDialog()).toBe(true);
    modal.remove();

    expect(hasOpenDialog()).toBe(false);
  });
});
