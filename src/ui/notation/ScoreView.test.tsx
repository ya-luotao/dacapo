// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildSteps, type Score } from '../../core/score.ts';
import { bars, note, Q, score } from '../../core/scoreFixtures.ts';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import { ScoreView } from './ScoreView.tsx';
import type { Toolkit } from './verovio.ts';

// Two bars, each on a page of its own, as Verovio draws them.
const page = (n: number) =>
  `<svg><g class="system"><g data-id="m${n}" class="measure"><g class="staff"><path/><g data-id="v${n}" class="note"></g></g></g></g></svg>`;

vi.mock('./verovio.ts', async (original) => ({
  ...(await original<typeof import('./verovio.ts')>()),
  loadVerovio: () =>
    Promise.resolve({
      setOptions: () => undefined,
      loadData: () => true,
      getPageCount: () => 2,
      renderToSVG: page,
      renderToTimemap: () => [
        { qstamp: 0, measureOn: 'm1', on: ['v1'] },
        { qstamp: 4, measureOn: 'm2', on: ['v2'] },
      ],
      getMIDIValuesForElement: () => ({ pitch: 60 }),
      getElementAttr: () => ({}),
    } as unknown as Toolkit),
}));

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it('draws every page of a long piece, and marks a step on the second', async () => {
  const piece: Score = score(bars(2), [note(0, 0, 4 * Q, 60), note(1, 4 * Q, 4 * Q, 60)]);
  const onStatus = vi.fn();
  const locale = await loadLocale('en');
  await act(() => {
    root.render(
      <I18nProvider initial={locale} chosen="en">
        <ScoreView
          xml="<score-partwise/>"
          score={piece}
          title="Long"
          step={buildSteps(piece, 'both')[1]!}
          pressed={[]}
          hands="both"
          onStatus={onStatus}
        />
      </I18nProvider>,
    );
    return Promise.resolve();
  });
  expect(onStatus).toHaveBeenLastCalledWith({ state: 'ready', unplaced: 0 });
  const pages = [...host.querySelectorAll('.score-host > svg')];
  expect(pages.map((svg) => svg.getAttribute('class'))).toEqual(['score-svg', 'score-svg']);
  expect(pages.map((svg) => svg.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
  expect(host.querySelector('.is-current')?.getAttribute('data-id')).toBe('v2');
});
