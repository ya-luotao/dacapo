// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import { TermLink, TermStrip } from './TermLinks.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let enLocale: LoadedLocale;
let zhLocale: LoadedLocale;
let host: HTMLDivElement;
let root: Root;

beforeAll(async () => {
  enLocale = await loadLocale('en');
  zhLocale = await loadLocale('zh-CN');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('TermLink and TermStrip', () => {
  it('renders deep links to glossary entries with localized title and summary tooltip', () => {
    act(() => {
      root.render(
        <I18nProvider initial={enLocale} chosen="en">
          <Router hook={memoryLocation({ path: '/pieces/beethoven-fur-elise' }).hook}>
            <TermStrip slugs={['dynamic-marks', 'crescendo', 'dynamic-marks', 'not-a-term']} />
          </Router>
        </I18nProvider>,
      );
    });

    const links = [...host.querySelectorAll('a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/learn/terms/dynamic-marks',
      '/learn/terms/crescendo',
    ]);
    expect(links.map((a) => a.textContent)).toEqual(['Dynamics', 'Crescendo (cresc.)']);
    expect(links[0]!.getAttribute('title')).toContain('loud or soft');
    expect(host.textContent).toContain('Glossary:');
  });

  it('uses Chinese glossary titles in zh-CN and renders nothing when no slug is valid', () => {
    act(() => {
      root.render(
        <I18nProvider initial={zhLocale} chosen="zh-CN">
          <Router hook={memoryLocation({ path: '/read' }).hook}>
            <TermStrip slugs={['tritone', 'legato']} />
            <TermStrip slugs={['unknown']} />
            <TermLink slug="staccato">跳音</TermLink>
            <TermLink slug="unknown">fallback</TermLink>
          </Router>
        </I18nProvider>,
      );
    });

    const links = [...host.querySelectorAll('a')];
    expect(links.map((a) => [a.getAttribute('href'), a.textContent])).toEqual([
      ['/learn/terms/tritone', '三全音'],
      ['/learn/terms/legato', 'Legato（连奏）'],
      ['/learn/terms/staccato', '跳音'],
    ]);
    expect(host.textContent).toContain('乐理词典：');
    expect(host.textContent).toContain('fallback');
  });
});
