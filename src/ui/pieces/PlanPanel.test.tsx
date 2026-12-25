// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { piecePlan, planSource } from '../../core/piecePlan.ts';
import { bars, note, Q, quarters, score } from '../../core/scoreFixtures.ts';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import { createPieceFormat } from './format.ts';
import { PlanPanel } from './PlanPanel.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let enLocale: LoadedLocale;
let host: HTMLDivElement;
let root: Root;

beforeAll(async () => {
  enLocale = await loadLocale('en');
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

const TWO_HANDS = score(bars(4), [
  ...quarters(4, [60, 62, 64, 65]),
  ...Array.from({ length: 4 }, (_, i) => note(i, i * 4 * Q, 4 * Q, 48, 'left')),
]);

describe('PlanPanel', () => {
  it('omits the expression row for unmarked pieces and shows an optional expression row for marked pieces', () => {
    const onStart = vi.fn();
    const format = createPieceFormat(
      (key, vars) =>
        enLocale.dictionary[key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars?.[k] ?? '')),
      'en',
      TWO_HANDS.measures,
    );

    const unmarked = piecePlan({
      pieceId: 'p',
      ...planSource(TWO_HANDS),
      sessions: [],
      steps: [],
    });
    act(() => {
      root.render(
        <I18nProvider initial={enLocale} chosen="en">
          <PlanPanel plan={unmarked} format={format} onStart={onStart} />
        </I18nProvider>,
      );
    });
    expect(host.querySelector('tr.is-optional')).toBeNull();

    const markedScore = {
      ...TWO_HANDS,
      markings: {
        ...TWO_HANDS.markings,
        dynamics: [{ part: 0, staff: 1, measure: 0, tick: 0, dynamic: 'p' as const }],
      },
    };
    const marked = piecePlan({
      pieceId: 'p',
      ...planSource(markedScore),
      sessions: [],
      steps: [],
    });
    act(() => {
      root.render(
        <I18nProvider initial={enLocale} chosen="en">
          <PlanPanel plan={marked} format={format} onStart={onStart} />
        </I18nProvider>,
      );
    });

    const optRow = host.querySelector('tr.is-optional');
    expect(optRow).not.toBeNull();
    expect(optRow?.textContent).toContain('Expression');
    expect(optRow?.textContent).toContain('(optional)');

    const cell = optRow?.querySelector<HTMLButtonElement>('button.plan-cell');
    expect(cell?.getAttribute('aria-label')).toBe('Start the whole piece with expression');
    act(() => {
      cell?.click();
    });
    expect(onStart).toHaveBeenCalledWith(marked.expression);
  });
});
