import { describe, expect, it, vi } from 'vitest';
import { canWebShareFile, canWebShareLink, webShareFile, webShareLink } from './webShare.ts';

describe('webShare', () => {
  it('detects link sharing support gracefully', () => {
    expect(canWebShareLink({})).toBe(false);
    expect(canWebShareLink({ share: vi.fn() })).toBe(true);
    expect(canWebShareLink({ share: vi.fn(), canShare: () => true })).toBe(true);
    expect(canWebShareLink({ share: vi.fn(), canShare: () => false })).toBe(false);
    expect(
      canWebShareLink({
        share: vi.fn(),
        canShare: () => {
          throw new TypeError('unsupported');
        },
      }),
    ).toBe(false);
  });

  it('detects file sharing support only when both share and canShare accept the file', () => {
    const png = new File([new Uint8Array([1, 2, 3])], 'card.png', { type: 'image/png' });
    expect(canWebShareFile(png, {})).toBe(false);
    expect(canWebShareFile(png, { share: vi.fn() })).toBe(false);
    expect(canWebShareFile(png, { share: vi.fn(), canShare: () => true })).toBe(true);
    expect(canWebShareFile(png, { share: vi.fn(), canShare: () => false })).toBe(false);
  });

  it('distinguishes shared, cancelled (AbortError) and failed outcomes', async () => {
    const ok = vi.fn().mockResolvedValue(undefined);
    expect(
      await webShareLink({ title: 'Week 1', url: 'https://playdacapo.com/' }, { share: ok }),
    ).toBe('shared');
    expect(ok).toHaveBeenCalledWith({ title: 'Week 1', url: 'https://playdacapo.com/' });

    const abort = Object.assign(new Error('dismissed'), { name: 'AbortError' });
    expect(
      await webShareLink(
        { title: 'Week 1', url: 'https://playdacapo.com/' },
        { share: vi.fn().mockRejectedValue(abort) },
      ),
    ).toBe('cancelled');

    expect(
      await webShareLink(
        { title: 'Week 1', url: 'https://playdacapo.com/' },
        { share: vi.fn().mockRejectedValue(new Error('blocked')) },
      ),
    ).toBe('failed');

    const file = new File(['{}'], 'week.json', { type: 'application/json' });
    const shareFile = vi.fn().mockResolvedValue(undefined);
    expect(await webShareFile({ title: 'Week 1', file }, { share: shareFile })).toBe('shared');
    expect(shareFile).toHaveBeenCalledWith({ title: 'Week 1', text: undefined, files: [file] });
  });
});
