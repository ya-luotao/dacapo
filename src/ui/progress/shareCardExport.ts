// Browser-only PNG rasterization and clipboard/file helpers for local share cards.
// Everything stays strictly on-device: SVG Blob -> Image -> offscreen Canvas -> PNG Blob.

import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from '../../core/shareCard.ts';
import { downloadBytes } from '../../lib/download.ts';
import { canWebShareFile } from '../../lib/webShare.ts';

/** Renders a self-contained SVG string into a crisp 2x PNG Blob (2400 x 1350). */
export async function svgToPngBlob(svgMarkup: string, scale = 2): Promise<Blob> {
  const width = SHARE_CARD_WIDTH * scale;
  const height = SHARE_CARD_HEIGHT * scale;
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not load share card SVG'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(img, 0, 0, width, height);
    const png = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png'),
    );
    if (!png) throw new Error('PNG encoding failed');
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Triggers a browser download of a PNG Blob. */
export async function downloadPngBlob(blob: Blob, fileName: string): Promise<void> {
  const buffer = await blob.arrayBuffer();
  downloadBytes(new Uint8Array(buffer), fileName, 'image/png');
}

/** Whether the browser supports copying a PNG image directly to the clipboard. */
export function canCopyPngImage(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function' &&
    typeof ClipboardItem !== 'undefined'
  );
}

/**
 * Copies a PNG produced by `makeBlob` to the clipboard, starting `navigator.clipboard.write`
 * synchronously within the click gesture so Safari/WebKit retains user activation.
 */
export async function copyPngFrom(makeBlob: () => Promise<Blob>): Promise<boolean> {
  if (!canCopyPngImage()) return false;
  try {
    const blobPromise = makeBlob();
    // Avoid unhandled rejection if clipboard.write fails before the PNG finishes encoding.
    void blobPromise.catch(() => undefined);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
    return true;
  } catch {
    return false;
  }
}

/** Whether the OS share sheet accepts PNG image files on this device. */
export function canSharePngImage(): boolean {
  if (typeof File === 'undefined') return false;
  return canWebShareFile(new File([new Uint8Array([0])], 'dacapo.png', { type: 'image/png' }));
}
