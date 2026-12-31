// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import { LOCALES } from '../../i18n/locale.ts';
import { REPO_URL } from '../../lib/links.ts';
import { AboutPage } from './AboutPage.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement | null = null;
let root: Root | null = null;

afterEach(() => {
  if (root) {
    act(() => root!.unmount());
    root = null;
  }
  host?.remove();
  host = null;
});

describe('AboutPage', () => {
  it.each(LOCALES)('credits recent contributors with profile links in %s', async (locale) => {
    const initial = await loadLocale(locale);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    act(() => {
      root!.render(
        <I18nProvider initial={initial}>
          <AboutPage />
        </I18nProvider>,
      );
    });

    const thanks = host.querySelector('section[aria-labelledby="about-thanks"]');
    expect(thanks).not.toBeNull();
    expect(thanks!.textContent).not.toMatch(/\{name\}|\{link\}/);

    const links = new Map(
      [...thanks!.querySelectorAll<HTMLAnchorElement>('a')].map((a) => [
        a.getAttribute('href'),
        a.textContent,
      ]),
    );

    expect(links.get('https://github.com/martinus')).toBe('Martin Leitner-Ankerl');
    expect(links.get('https://github.com/b-marotta')).toBe('Benedetto Marotta');
    expect(links.get('https://github.com/newbdez33')).toBe('Jacky');
    expect(links.has(`${REPO_URL}/graphs/contributors`)).toBe(true);
  });
});
