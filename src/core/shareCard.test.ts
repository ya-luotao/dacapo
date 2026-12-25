import { describe, expect, it } from 'vitest';
import {
  renderShareCardSvg,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  shareCardFileName,
  type ShareCardRubyData,
  type ShareCardWeekData,
  type ShareCardYearData,
} from './shareCard.ts';

const weekSample: ShareCardWeekData = {
  kind: 'week',
  headerTag: 'This week · Dec 21 – 25',
  headline: '2 h 15 min practised this week',
  subline: '5 of 7 days · 12-day streak',
  daily: [
    { label: 'Mon', minutes: 25, reached: true },
    { label: 'Tue', minutes: 30, reached: true },
    { label: 'Wed', minutes: 15, reached: true },
    { label: 'Thu', minutes: 40, reached: true },
    { label: 'Fri', minutes: 25, reached: true },
    { label: 'Sat', minutes: 0, reached: false },
    { label: 'Sun', minutes: 0, reached: false },
  ],
  minuteSuffix: 'm',
  highlights: [
    { label: '2 levels mastered', detail: 'Notes: L3 · Rhythm: R2' },
    { label: '1 piece came into review', detail: 'Minuet in G major' },
  ],
  emptyHighlight: 'No practice yet this week.',
  ruby: {
    look: 'beret',
    hearts: 3,
    title: 'Ruby · Duet partners',
    caption: 'Steady practice this week.',
  },
};

const yearSample: ShareCardYearData = {
  kind: 'year',
  headerTag: 'Year of practice',
  stats: [
    { label: 'Days practised', value: '168 days' },
    { label: 'Total practice', value: '54 h 20 min' },
    { label: 'Longest streak', value: '21 days' },
  ],
  columns: Array.from({ length: 53 }, (_, c) =>
    Array.from({ length: 7 }, (_, r) =>
      c === 52 && r > 4 ? null : (((c + r) % 5) as 0 | 1 | 2 | 3 | 4),
    ),
  ),
  months: [
    { col: 0, label: 'Jan' },
    { col: 26, label: 'Jul' },
  ],
  gridCaption: 'Shaded by each day’s goal · Generated locally',
  legendLess: 'Less',
  legendMore: 'More',
  ruby: { look: 'daisy', hearts: 1 },
};

const rubySample: ShareCardRubyData = {
  kind: 'ruby',
  headerTag: 'Ruby & you',
  headline: 'Ruby · Duet partners',
  subline: '38 min together · 4 / 6 unlocked',
  look: 'beret',
  hearts: 3,
  wardrobe: [
    { look: 'bow', name: 'Bow tie', unlocked: true, wearing: false },
    { look: 'daisy', name: 'Daisy', unlocked: true, wearing: false },
    { look: 'scarf', name: 'Mint scarf', unlocked: true, wearing: false },
    { look: 'beret', name: 'Beret', unlocked: true, wearing: true },
    { look: 'glasses', name: 'Specs', unlocked: false, wearing: false },
    { look: 'crown', name: 'Crown', unlocked: false, wearing: false },
  ],
  wearingTag: 'Wearing',
  nextHint: '7 min of practice to unlock Specs.',
};

describe('local share card SVG renderer (Paper Postcard 16:9)', () => {
  it('renders self-contained 1200x675 SVG for week, year and ruby modes across light and dark themes', () => {
    for (const content of [weekSample, yearSample, rubySample] as const) {
      for (const theme of ['light', 'dark'] as const) {
        const svg = renderShareCardSvg(content, {
          locale: 'en',
          theme,
          footerLeft: 'Generated locally · No account info included',
        });
        expect(svg).toContain(`width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}"`);
        expect(svg).toContain(`viewBox="0 0 ${SHARE_CARD_WIDTH} ${SHARE_CARD_HEIGHT}"`);
        expect(svg).toContain('dacapo');
        expect(svg).toContain('playdacapo.com');
        // Never fetches external fonts or images that would taint canvas export or leak privacy.
        expect(svg.replace('http://www.w3.org/2000/svg', '')).not.toMatch(
          /https?:\/\/|@import|<image/i,
        );
      }
    }
  });

  it('escapes XML special characters safely', () => {
    const svg = renderShareCardSvg(
      {
        ...weekSample,
        headline: 'Rock & Roll <C> "Practice"',
      },
      { locale: 'en', theme: 'light', footerLeft: 'Local & private' },
    );
    expect(svg).toContain('Rock &amp; Roll &lt;C&gt; &quot;Practice&quot;');
    expect(svg).toContain('Local &amp; private');
  });

  it('draws all non-null cells in the 53-week year grid and formats locale fonts cleanly', () => {
    const svg = renderShareCardSvg(yearSample, {
      locale: 'zh-CN',
      theme: 'light',
      footerLeft: '纯本地生成',
    });
    expect(svg).toContain('PingFang SC');
    // 52 full weeks * 7 + 5 days of week 53 = 369 cells
    const cellMatches = svg.match(/width="14" height="14" rx="3"/g) ?? [];
    expect(cellMatches).toHaveLength(369);
  });

  it('builds deterministic local filenames without user identifiers', () => {
    expect(shareCardFileName('week', '2026-12-25', 'png')).toBe('dacapo-week-2026-12-25.png');
    expect(shareCardFileName('year', '2026-12-25', 'svg')).toBe('dacapo-year-2026-12-25.svg');
    expect(shareCardFileName('ruby', '2026-12-25', 'png')).toBe('dacapo-ruby-2026-12-25.png');
  });
});
