// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyPngFrom } from './shareCardExport.ts';

describe('copyPngFrom', () => {
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const originalClipboardItem = Object.getOwnPropertyDescriptor(globalThis, 'ClipboardItem');

  afterEach(() => {
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
    else delete (navigator as { clipboard?: unknown }).clipboard;
    if (originalClipboardItem) {
      Object.defineProperty(globalThis, 'ClipboardItem', originalClipboardItem);
    } else {
      delete (globalThis as { ClipboardItem?: unknown }).ClipboardItem;
    }
  });

  it('starts navigator.clipboard.write synchronously with a pending PNG promise', async () => {
    let resolveBlob!: (blob: Blob) => void;
    const pendingBlob = new Promise<Blob>((resolve) => {
      resolveBlob = resolve;
    });
    const receivedItems: Array<Record<string, unknown>> = [];

    class FakeClipboardItem {
      constructor(items: Record<string, unknown>) {
        receivedItems.push(items);
      }
    }

    const write = vi.fn().mockImplementation(async (items: FakeClipboardItem[]) => {
      expect(items).toHaveLength(1);
      const entry = receivedItems[0]?.['image/png'];
      expect(entry).toBe(pendingBlob);
      const blob = await (entry as Promise<Blob>);
      expect(blob.type).toBe('image/png');
    });

    Object.defineProperty(globalThis, 'ClipboardItem', {
      value: FakeClipboardItem,
      configurable: true,
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: { write },
      configurable: true,
    });

    const outcomePromise = copyPngFrom(() => pendingBlob);
    // Must be invoked synchronously before the blob promise settles (Safari/WebKit gesture rule).
    expect(write).toHaveBeenCalledTimes(1);

    resolveBlob(new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }));
    expect(await outcomePromise).toBe(true);
  });

  it('returns false without unhandled rejection when clipboard.write fails', async () => {
    class FakeClipboardItem {
      items: Record<string, unknown>;
      constructor(items: Record<string, unknown>) {
        this.items = items;
      }
    }
    const write = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(globalThis, 'ClipboardItem', {
      value: FakeClipboardItem,
      configurable: true,
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: { write },
      configurable: true,
    });

    expect(await copyPngFrom(() => Promise.reject(new Error('encode failed')))).toBe(false);
  });
});
