// Mirrors top-level `:root[data-theme='dark']` rules into `@media (prefers-color-scheme: dark)`
// with `:root:not([data-theme='light'])`, so every dark-theme rule is written once in source CSS
// and stays compatible with browsers that do not support `light-dark()` (Safari 17.0 / iOS 17.0)
// as well as static pages rendered with JavaScript disabled.

const DARK_ROOT = /:root\[data-theme=(['"])dark\1\]/g;

/**
 * Splits CSS into top-level segments (whitespace/comments preserved verbatim; rules and at-rules
 * parsed with brace-matching that respects strings and comments) and mirrors every top-level rule
 * whose selector matches `:root[data-theme='dark']`.
 */
export function mirrorDarkThemeCss(css: string): string {
  if (!DARK_ROOT.test(css)) return css;
  DARK_ROOT.lastIndex = 0;

  let out = '';
  let i = 0;
  const n = css.length;

  while (i < n) {
    // Copy whitespace and comments verbatim.
    if (/\s/.test(css[i]!)) {
      const start = i;
      while (i < n && /\s/.test(css[i]!)) i++;
      out += css.slice(start, i);
      continue;
    }
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2);
      const next = end < 0 ? n : end + 2;
      out += css.slice(i, next);
      i = next;
      continue;
    }

    const start = i;
    let depth = 0;
    let inStr: string | null = null;
    let braceStart = -1;
    let semiEnd = -1;

    while (i < n) {
      const ch = css[i]!;
      if (inStr) {
        if (ch === '\\') i += 2;
        else if (ch === inStr) {
          inStr = null;
          i++;
        } else i++;
        continue;
      }
      if (css.startsWith('/*', i)) {
        const end = css.indexOf('*/', i + 2);
        i = end < 0 ? n : end + 2;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inStr = ch;
        i++;
        continue;
      }
      if (ch === ';' && depth === 0) {
        semiEnd = i + 1;
        i++;
        break;
      }
      if (ch === '{') {
        if (depth === 0) braceStart = i;
        depth++;
        i++;
        continue;
      }
      if (ch === '}') {
        depth--;
        i++;
        if (depth === 0) break;
        continue;
      }
      i++;
    }

    const block = css.slice(start, i);
    if (semiEnd >= 0 || braceStart < 0) {
      out += block;
      continue;
    }

    const header = css.slice(start, braceStart);
    const trimmed = header.trimStart();
    if (trimmed.startsWith('@') || !DARK_ROOT.test(header)) {
      DARK_ROOT.lastIndex = 0;
      out += block;
      continue;
    }
    DARK_ROOT.lastIndex = 0;

    const mirroredSelector = header.replace(DARK_ROOT, ":root:not([data-theme='light'])");
    const body = css.slice(braceStart, i);
    // Put the system-preference mirror before the explicit `[data-theme='dark']` rule so source
    // cascade order matches the original hand-written pairs.
    out += `@media (prefers-color-scheme: dark) {\n${mirroredSelector}${body}\n}\n\n${block}`;
  }

  return out;
}
