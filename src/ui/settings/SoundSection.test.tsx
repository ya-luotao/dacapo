// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadLocale } from '../../i18n/index.ts';
import type { LoadedLocale } from '../../i18n/locale.ts';
import { createInputSystem } from '../../input/index.ts';
import { BUILTIN_OUTPUT, type OutputPort, type OutputState } from '../../output/output.ts';
import { InputContext } from '../input/context.ts';
import { createAppMetronome } from '../metronome/prefs.ts';
import { MetronomeProvider } from '../metronome/MetronomeProvider.tsx';
import { SoundSection } from './SoundSection.tsx';

const kawai: OutputPort = { id: 'k', name: 'Kawai' };

describe('SoundSection', () => {
  let locale: LoadedLocale;
  let host: HTMLDivElement;
  let root: Root;

  beforeAll(async () => {
    locale = await loadLocale('en');
  });

  beforeEach(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
  });

  function automatic(state: OutputState): string | null | undefined {
    const system = createInputSystem();
    vi.spyOn(system.output, 'getState').mockReturnValue(state);
    act(() =>
      root.render(
        <I18nProvider initial={locale} chosen="en">
          <InputContext value={system}>
            <MetronomeProvider handle={createAppMetronome()}>
              <SoundSection />
            </MetronomeProvider>
          </InputContext>
        </I18nProvider>,
      ),
    );
    return host.querySelector('option[value="auto"]')?.textContent;
  }

  it('names what "Automatic" would use while another output is chosen', () => {
    const chosen: OutputState = {
      ports: [kawai],
      choice: { kind: 'port', name: 'Kawai' },
      selected: kawai,
      auto: kawai,
    };
    expect(automatic(chosen)).toBe('Automatic (Kawai)');
    expect(automatic({ ...chosen, auto: BUILTIN_OUTPUT })).toBe('Automatic (Built-in piano)');
    expect(automatic({ ...chosen, auto: null })).toBe('Automatic (none found)');
  });
});
