const OPEN_DIALOG_SELECTOR = 'dialog[open], [role="dialog"], [aria-modal="true"]';

/** True while any native `<dialog open>` or ARIA dialog / modal is open. */
export function hasOpenDialog(root: ParentNode | null = globalThis.document ?? null): boolean {
  return root !== null && root.querySelector(OPEN_DIALOG_SELECTOR) !== null;
}
