import { describe, expect, it } from 'vitest';
import siteCss from '../../site/site.css?raw';
import appStylesCss from '../styles.css?raw';
import baseCss from './base.css?raw';
import contentCss from './content.css?raw';
import { mirrorDarkThemeCss } from './darkThemeMirror.ts';
import figuresCss from './figures.css?raw';
import homeCss from './home.css?raw';
import printCss from './print.css?raw';
import tokensCss from './tokens.css?raw';

describe('mirrorDarkThemeCss', () => {
  it('returns CSS unchanged when no :root[data-theme="dark"] selector is present', () => {
    const css = ':root { --bg: #fff; }\n.card { color: var(--text); }';
    expect(mirrorDarkThemeCss(css)).toBe(css);
  });

  it('mirrors a single :root[data-theme="dark"] rule before the explicit rule', () => {
    const input = ":root[data-theme='dark'] {\n  --bg: #131110;\n}";
    const out = mirrorDarkThemeCss(input);
    expect(out).toBe(
      "@media (prefers-color-scheme: dark) {\n:root:not([data-theme='light']) {\n  --bg: #131110;\n}\n}\n\n" +
        ":root[data-theme='dark'] {\n  --bg: #131110;\n}",
    );
  });

  it('mirrors comma-separated dark selectors and double-quoted attribute selectors', () => {
    const input =
      ':root[data-theme="dark"] .plate-body,\n:root[data-theme=\'dark\'] .specimen-sheet {\n  background: #f1ece2;\n}';
    const out = mirrorDarkThemeCss(input);
    expect(out).toContain(
      "@media (prefers-color-scheme: dark) {\n:root:not([data-theme='light']) .plate-body,\n:root:not([data-theme='light']) .specimen-sheet {",
    );
    expect(out).toContain(input);
  });

  it('handles comments and braces inside strings without corrupting parsing', () => {
    const input =
      "/* :root[data-theme='dark'] in comment */\n" +
      ".quote::before { content: '{not a block}'; }\n" +
      ":root[data-theme='dark'] .score { filter: invert(0.9); }";
    const out = mirrorDarkThemeCss(input);
    expect(out.match(/@media \(prefers-color-scheme: dark\)/g)).toHaveLength(1);
    expect(out).toContain(".quote::before { content: '{not a block}'; }");
    expect(out).toContain(":root:not([data-theme='light']) .score { filter: invert(0.9); }");
  });

  it('does not touch @media blocks or non-dark selectors', () => {
    const input = '@media print { :root[data-theme] { --bg: #fff; } }';
    expect(mirrorDarkThemeCss(input)).toBe(input);
  });
});

describe('source stylesheet invariants', () => {
  const sources = [
    ['tokens.css', tokensCss],
    ['base.css', baseCss],
    ['content.css', contentCss],
    ['home.css', homeCss],
    ['figures.css', figuresCss],
    ['print.css', printCss],
    ['styles.css', appStylesCss],
    ['site.css', siteCss],
  ] as const;

  it('has no hand-duplicated @media (prefers-color-scheme: dark) blocks in source CSS', () => {
    for (const [name, css] of sources) {
      expect(css.length, name).toBeGreaterThan(0);
      const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
      expect(withoutComments, name).not.toContain('prefers-color-scheme: dark');
    }
  });

  it('has no stale #a8342b crimson tokens in source CSS', () => {
    for (const [name, css] of sources) {
      expect(css.toLowerCase(), name).not.toContain('#a8342b');
    }
  });

  it('defines feedback, popup, sustain, and lesson-key tokens on both light and dark roots', () => {
    const combined = `${tokensCss}\n${appStylesCss}`;
    const extractRootVars = (pattern: RegExp) => {
      const vars = new Set<string>();
      for (const match of combined.matchAll(pattern)) {
        for (const decl of match[1]!.matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
          vars.add(decl[1]!);
        }
      }
      return vars;
    };
    const lightVars = extractRootVars(/(?:^|\n):root\s*\{([^}]*)\}/g);
    const darkVars = extractRootVars(/:root\[data-theme=['"]dark['"]\]\s*\{([^}]*)\}/g);

    const required = [
      '--accent-hover',
      '--warn',
      '--warn-soft',
      '--warn-rule',
      '--bad',
      '--ok-soft',
      '--bad-soft',
      '--wash',
      '--shadow-pop',
      '--key-sustained',
      '--key-sustained-black',
      '--lk-found',
      '--lk-found-edge',
    ];
    for (const token of required) {
      expect(lightVars.has(token), `light :root missing ${token}`).toBe(true);
      expect(darkVars.has(token), `dark :root missing ${token}`).toBe(true);
    }
  });
});
