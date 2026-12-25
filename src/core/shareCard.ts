// Pure front-end local share card SVG renderer (Variant A: Paper Postcard, 1200 x 675, 16:9).
// Zero React, DOM or network dependencies; never takes account, email, username or sync fields.

import type { Locale } from '../i18n/locale.ts';

export type RubyLook = 'bow' | 'daisy' | 'scarf' | 'beret' | 'glasses' | 'crown';
export type ShareCardKind = 'week' | 'year' | 'ruby';
export type ShareCardTheme = 'light' | 'dark';

export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 675;

export interface ShareCardDailyBar {
  /** Short weekday label (e.g. "Mon", "一", "月", "월"). */
  label: string;
  /** Whole minutes practised that day (0 when none). */
  minutes: number;
  /** Whether the day met its daily practice goal. */
  reached: boolean;
}

export interface ShareCardHighlight {
  label: string;
  detail: string;
}

export interface ShareCardWeekData {
  kind: 'week';
  /** Badge on top-right, e.g. "Weekly recap · Dec 21 – 25". */
  headerTag: string;
  /** Main serif headline, e.g. "2 h 15 min practised this week". */
  headline: string;
  /** Sub-line under headline, e.g. "5 of 7 days · 12-day streak". */
  subline: string;
  /** Seven bars for the week, in the owner's weekday order. */
  daily: readonly ShareCardDailyBar[];
  /** Compact unit suffix for bar labels, e.g. "m" or "分". */
  minuteSuffix: string;
  /** Up to 3 factual lines from the week's recap. */
  highlights: readonly ShareCardHighlight[];
  /** Shown inside the rows area if there are no highlights yet. */
  emptyHighlight: string;
  ruby: {
    look: RubyLook;
    hearts: number;
    title: string;
    caption: string;
  };
}

export interface ShareCardYearMonth {
  /** 0-based week column index in the 53-week grid. */
  col: number;
  label: string;
}

export interface ShareCardYearData {
  kind: 'year';
  headerTag: string;
  /** Three headline stats: practised days, total active time, longest streak. */
  stats: readonly [
    { label: string; value: string },
    { label: string; value: string },
    { label: string; value: string },
  ];
  /** Columns of the 53-week grid (each column has 7 entries, 0–4 or null for future days). */
  columns: readonly (readonly (0 | 1 | 2 | 3 | 4 | null)[])[];
  months: readonly ShareCardYearMonth[];
  gridCaption: string;
  legendLess: string;
  legendMore: string;
  ruby: {
    look: RubyLook;
    hearts: number;
  };
}

export interface ShareCardWardrobeItem {
  look: RubyLook;
  name: string;
  unlocked: boolean;
  wearing: boolean;
}

export interface ShareCardRubyData {
  kind: 'ruby';
  headerTag: string;
  headline: string;
  subline: string;
  look: RubyLook;
  hearts: number;
  wardrobe: readonly ShareCardWardrobeItem[];
  wearingTag: string;
  nextHint: string;
}

export type ShareCardContent = ShareCardWeekData | ShareCardYearData | ShareCardRubyData;

export interface ShareCardOptions {
  locale: Locale;
  theme: ShareCardTheme;
  footerLeft: string;
  footerRight?: string;
}

interface Palette {
  bg: string;
  surface: string;
  sunk: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  vermilion: string;
  accentSoft: string;
  barPartial: string;
  mirror: string;
  sparkle: string;
  heartEmpty: string;
  year: readonly [string, string, string, string, string];
}

const PALETTES: Record<ShareCardTheme, Palette> = {
  light: {
    bg: '#fdfaf4',
    surface: '#ffffff',
    sunk: '#f5f1e9',
    text: '#241f1a',
    muted: '#696259',
    border: '#e5dfd5',
    accent: '#bd3e16',
    vermilion: '#ed501c',
    accentSoft: '#ffe6d7',
    barPartial: '#d9776b',
    mirror: '#ffd59f',
    sparkle: '#e88c23',
    heartEmpty: '#c9bfb2',
    year: ['#ececea', '#f0b9b2', '#d9776b', '#b5473d', '#7d2620'],
  },
  dark: {
    bg: '#131110',
    surface: '#1c1916',
    sunk: '#221e1a',
    text: '#ece5d8',
    muted: '#a79d90',
    border: '#2c2824',
    accent: '#ff9263',
    vermilion: '#ff8652',
    accentSoft: '#46271b',
    barPartial: '#c25a4d',
    mirror: '#4e3522',
    sparkle: '#e5a54b',
    heartEmpty: '#584f46',
    year: ['#24211e', '#5a2622', '#8e3a31', '#c25a4d', '#ec8f82'],
  },
};

function fontsFor(locale: Locale): { serif: string; sans: string; mono: string } {
  const mono = "'SF Mono', Menlo, ui-monospace, Consolas, monospace";
  switch (locale) {
    case 'zh-CN':
      return {
        serif: "Georgia, 'Songti SC', 'Noto Serif CJK SC', 'STSong', serif",
        sans: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
        mono,
      };
    case 'zh-TW':
      return {
        serif: "Georgia, 'Songti TC', 'Noto Serif CJK TC', 'PMingLiU', serif",
        sans: "-apple-system, BlinkMacSystemFont, 'PingFang TC', 'Noto Sans CJK TC', 'Microsoft JhengHei', sans-serif",
        mono,
      };
    case 'ja':
      return {
        serif: "Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', serif",
        sans: "-apple-system, BlinkMacSystemFont, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', sans-serif",
        mono,
      };
    case 'ko':
      return {
        serif: "Georgia, 'AppleMyungjo', 'NanumMyeongjo', 'Batang', serif",
        sans: "-apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif",
        mono,
      };
    default:
      return {
        serif: "Georgia, 'Times New Roman', serif",
        sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif",
        mono,
      };
  }
}

function esc(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Rough visual-width truncation (CJK wide chars count as 2) so strings never clip across locales. */
function clip(text: string, maxUnits: number): string {
  let units = 0;
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    const wide = code >= 0x2e80 && code <= 0xd7ff;
    const step = wide ? 2 : 1;
    if (units + step > maxUnits) return `${out.trimEnd()}…`;
    units += step;
    out += ch;
  }
  return out;
}

// --- Authentic Ruby Vector Art (static paths matching src/ui/home/PianoCat.tsx & Accessory.tsx) --

function accessorySvg(look: RubyLook): string {
  let inner: string;
  switch (look) {
    case 'bow':
      inner = `<g fill="#e71f43">
        <path d="M0-5Q-37-32-35-13L-34 14Q-33 30 0 6Q37 31 35 12L34-15Q33-30 0-5Z"/>
        <path d="M-19-4L-5 1M6 1L20-5" stroke="#8c1525"/>
        <rect x="-8" y="-10" width="16" height="21" rx="6" fill="#ff5263"/>
      </g>`;
      break;
    case 'daisy':
      inner = `<g fill="#fff8e1">
        <path d="M-7 15Q-35 22-37 1Q-10-5-7 15M-7 15Q-20 31-34 24Q-26 10-7 15" fill="#6db18a"/>
        <path d="M0-13C0-35 26-31 15-10C34-22 41 4 18 4C40 14 21 33 10 14C15 37-12 33-5 12C-23 28-35 5-14 0C-35-7-17-29 0-13Z"/>
        <circle cx="2" cy="0" r="10" fill="#ffc643"/>
        <circle cx="-1" cy="-3" r="2.5" fill="#fff" stroke="none"/>
      </g>`;
      break;
    case 'scarf':
      inner = `<g fill="#55b9a8">
        <path d="M-20-3Q-21 11-37 17L-26 31Q-6 25-4 3M-21 3Q-20 19-9 32L6 25L-4-1"/>
        <path d="M-29 14l8 10m9 0l12-6" stroke="#fff2bc" stroke-width="5"/>
        <path d="M-30-17Q-3-8 28-18Q36-10 30-3Q34 5 27 9Q5 16-27 7Q-35 5-32-5Q-37-10-30-17Z"/>
        <path d="M-32-5Q-15 4 14 0M30-3L23 0" stroke="#185c56" fill="none"/>
      </g>`;
      break;
    case 'beret':
      inner = `<g fill="#eb4355">
        <path d="M-4-12L-7-23Q-6-28-1-26L4-14"/>
        <path d="M-28 8L-27 17Q0 12 28 18L29 6" fill="#af243d"/>
        <path d="M-25 12C-52 9-31-19 1-18C36-19 51 12 25 12Q0 7-25 12Z"/>
        <path d="M-24-3Q-18-10-8-11" fill="none" stroke="#ffada6" stroke-width="4"/>
        <path d="M15-4l2 5 5 1-5 2-2 5-2-5-5-2 5-1Z" fill="#ffdc70" stroke="none"/>
      </g>`;
      break;
    case 'glasses':
      inner = `<g stroke-width="4" fill="#a093f1" fill-opacity=".26">
        <path d="M-40-5h6M-4 0q4-5 8 0M34-5h6" fill="none"/>
        <circle cx="-19" r="15"/>
        <circle cx="19" r="15"/>
        <path d="M-29 0l9-10M9 0l9-10" stroke="#fff" stroke-width="3"/>
      </g>`;
      break;
    case 'crown':
      inner = `<g fill="#ffc441">
        <path d="M-25 21L-33-17L-13-4L0-24L14-4L33-17L25 21Q0 17-25 21Z"/>
        <path d="M-25 14Q0 9 25 14" fill="none"/>
        <path d="M0-7L6 1L0 8L-6 1Z" fill="#fd5364"/>
        <circle cy="-24" r="5"/>
        <circle cx="-33" cy="-17" r="5"/>
        <circle cx="33" cy="-17" r="5"/>
      </g>`;
      break;
  }
  return `<g stroke="#271e1a" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">${inner}</g>`;
}

function rubyCatSvg(look: RubyLook, smiling = false): string {
  const neck: RubyLook = look === 'scarf' ? 'scarf' : 'bow';
  const headAcc =
    look === 'glasses'
      ? `<g transform="translate(91 59) scale(.77)">${accessorySvg('glasses')}</g>`
      : look === 'daisy'
        ? `<g transform="translate(63 39) rotate(-24) scale(.51)">${accessorySvg('daisy')}</g>`
        : look === 'crown'
          ? `<g transform="translate(91 20) scale(.84)">${accessorySvg('crown')}</g>`
          : look === 'beret'
            ? `<g transform="translate(87 22) rotate(-14) scale(.92)">${accessorySvg('beret')}</g>`
            : '';

  const face = smiling
    ? `<g>
        <path d="M69 61q9-13 18 0m8 0q9-13 18 0" fill="none" stroke-width="4"/>
        <ellipse cx="72" cy="70" rx="8" ry="5" fill="#ffaba5" stroke="none"/>
        <ellipse cx="110" cy="70" rx="8" ry="5" fill="#ffaba5" stroke="none"/>
        <path d="M86 70Q91 68 96 70L91 76Z" fill="#ed6472" stroke="none"/>
        <path d="M79 78q5 8 12-2q7 10 12 2" fill="none"/>
      </g>`
    : `<g>
        <g transform="translate(78 59)"><circle r="10"/><circle r="6.5" fill="#211c19" stroke="none"/><circle cx="2" cy="-2" r="2.4" fill="#ffffff" stroke="none"/></g>
        <g transform="translate(104 59)"><circle r="10"/><circle r="6.5" fill="#211c19" stroke="none"/><circle cx="2" cy="-2" r="2.4" fill="#ffffff" stroke="none"/></g>
        <ellipse cx="70" cy="71" rx="6.5" ry="3.8" fill="#ffaba5" fill-opacity="0.7" stroke="none"/>
        <ellipse cx="112" cy="71" rx="6.5" ry="3.8" fill="#ffaba5" fill-opacity="0.7" stroke="none"/>
        <path d="M86 70Q91 68 96 70L91 76Z" fill="#ed6472" stroke="none"/>
        <path d="M81 79q4.5 6 10-1.5q5.5 7.5 10 1.5" fill="none" stroke-width="2.6"/>
      </g>`;

  return `<g fill="#fffefa" stroke="#211c19" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M126 214C178 195 118 140 164 119C190 108 201 147 178 147Q169 147 171 138C183 148 185 123 168 129C134 144 190 197 137 222Z"/>
    <path d="M69 85C75 113 40 131 40 170Q37 228 87 227Q142 232 141 190C139 138 103 142 105 89Z"/>
    <path d="M65 168Q74 181 79 218M102 168Q93 181 88 218" fill="none"/>
    <g>
      <path d="M62 229C59 211 85 211 83 228Q81 232 62 229"/>
      <path d="M68 230v-5m8 5v-5" stroke-width="2.4"/>
      <g transform="translate(22 0)">
        <path d="M62 229C59 211 85 211 83 228Q81 232 62 229"/>
        <path d="M68 230v-5m8 5v-5" stroke-width="2.4"/>
      </g>
    </g>
    <g transform="${neck === 'scarf' ? 'translate(86 115) rotate(5)' : 'translate(84 117) rotate(6) scale(.53)'}">
      ${accessorySvg(neck)}
    </g>
    <g>
      <path d="M70 95C57 86 50 71 56 53L69 19Q70 16 73 20L87 37Q102 39 115 47L138 42Q142 41 140 46L128 72Q118 113 70 95Z"/>
      <path d="M66 42L72 27L81 38ZM119 52L133 48L127 61Z" fill="#ffa99d" stroke="none"/>
      <path d="M66 60Q49 47 34 45M65 65Q43 55 26 56M64 70Q45 65 25 69M109 76Q134 76 152 87M107 81Q127 84 145 97M105 85Q121 92 132 106" fill="none" stroke-width="2"/>
      <g transform="rotate(21 91 61)">
        ${face}
        ${headAcc}
      </g>
    </g>
  </g>`;
}

function heartsRow(
  hearts: number,
  palette: Palette,
  x: number,
  y: number,
  size: number,
  gap: number,
): string {
  const total = 5;
  let out = `<g transform="translate(${x} ${y})">`;
  for (let i = 0; i < total; i++) {
    const full = i < hearts;
    const dx = i * (size + gap);
    const scale = size / 24;
    out += `<g transform="translate(${dx} 0) scale(${scale.toFixed(4)})">
      <path d="M12 20C-10 7 7-5 12 5C18-5 34 7 12 20Z"
        fill="${full ? palette.vermilion : 'none'}"
        stroke="${full ? palette.accent : palette.heartEmpty}"
        stroke-width="1.8" stroke-linejoin="round"/>
    </g>`;
  }
  out += '</g>';
  return out;
}

function brandMark(palette: Palette, serifFont: string, x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <circle cx="6" cy="-7" r="5.5" fill="${palette.vermilion}"/>
    <text x="19" y="0" font-family="${serifFont}" font-size="24" font-weight="600" fill="${palette.text}" letter-spacing="-0.02em">dacapo</text>
  </g>`;
}

// --- Paper Postcard (1200 x 675, 16:9) -----------------------------------------------------------

function renderWeekBody(
  data: ShareCardWeekData,
  p: Palette,
  f: { serif: string; sans: string; mono: string },
): string {
  const maxMin = Math.max(15, ...data.daily.map((d) => d.minutes));
  const bars = data.daily
    .slice(0, 7)
    .map((d, i) => {
      const bx = 34 + i * 90;
      const maxH = 54;
      const h = d.minutes === 0 ? 4 : Math.max(10, Math.round((d.minutes / maxMin) * maxH));
      const by = 82 - h;
      const fill = d.minutes === 0 ? p.border : d.reached ? p.accent : p.barPartial;
      return `<g>
        ${d.minutes > 0 ? `<text x="${bx + 22}" y="${by - 6}" text-anchor="middle" font-family="${f.mono}" font-size="12" fill="${p.muted}">${d.minutes}${esc(data.minuteSuffix)}</text>` : ''}
        <rect x="${bx}" y="${by}" width="44" height="${h}" rx="5" fill="${fill}"/>
        <text x="${bx + 22}" y="106" text-anchor="middle" font-family="${f.sans}" font-size="13" fill="${d.minutes > 0 ? p.text : p.muted}">${esc(clip(d.label, 6))}</text>
      </g>`;
    })
    .join('');

  const rows =
    data.highlights.length > 0
      ? data.highlights
          .slice(0, 3)
          .map(
            (h, i) => `<g transform="translate(0 ${i * 64})">
              <line x1="0" y1="0" x2="676" y2="0" stroke="${p.border}" stroke-width="1"/>
              <text x="0" y="38" font-family="${f.sans}" font-size="17" font-weight="600" fill="${p.text}">${esc(clip(h.label, 30))}</text>
              <text x="676" y="38" text-anchor="end" font-family="${f.sans}" font-size="16" fill="${p.muted}">${esc(clip(h.detail, 34))}</text>
            </g>`,
          )
          .join('')
      : `<g>
          <line x1="0" y1="0" x2="676" y2="0" stroke="${p.border}" stroke-width="1"/>
          <text x="0" y="42" font-family="${f.sans}" font-size="16" fill="${p.muted}">${esc(clip(data.emptyHighlight, 64))}</text>
        </g>`;

  return `
    <text x="64" y="138" font-family="${f.serif}" font-size="36" font-weight="600" fill="${p.text}">${esc(clip(data.headline, 36))}</text>
    <text x="64" y="176" font-family="${f.sans}" font-size="18" fill="${p.muted}">${esc(clip(data.subline, 56))}</text>

    <g transform="translate(64 214)">
      <rect x="0" y="0" width="676" height="128" rx="12" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>
      ${bars}
    </g>

    <g transform="translate(64 374)">
      ${rows}
    </g>

    <g transform="translate(784 114)">
      <rect x="0" y="0" width="352" height="456" rx="18" fill="${p.sunk}" stroke="${p.border}" stroke-width="1"/>
      <circle cx="176" cy="182" r="116" fill="${p.mirror}" fill-opacity="0.72"/>
      <g transform="translate(64 62) scale(1.02)">${rubyCatSvg(data.ruby.look)}</g>
      ${heartsRow(data.ruby.hearts, p, 114, 332, 20, 6)}
      <text x="176" y="386" text-anchor="middle" font-family="${f.serif}" font-size="22" font-weight="600" fill="${p.text}">${esc(clip(data.ruby.title, 26))}</text>
      <text x="176" y="418" text-anchor="middle" font-family="${f.sans}" font-size="15" fill="${p.muted}">${esc(clip(data.ruby.caption, 40))}</text>
    </g>
  `;
}

function renderYearBody(
  data: ShareCardYearData,
  p: Palette,
  f: { serif: string; sans: string; mono: string },
): string {
  const cellSize = 14;
  const gap = 5;
  const step = cellSize + gap;
  let grid = `<g transform="translate(34 62)">`;
  for (const month of data.months) {
    if (month.col < 0 || month.col >= data.columns.length) continue;
    grid += `<text x="${month.col * step}" y="-10" font-family="${f.sans}" font-size="11" fill="${p.muted}">${esc(month.label)}</text>`;
  }
  for (let c = 0; c < data.columns.length; c++) {
    const col = data.columns[c]!;
    for (let r = 0; r < 7; r++) {
      const level = col[r];
      if (level === null || level === undefined) continue;
      grid += `<rect x="${c * step}" y="${r * step}" width="${cellSize}" height="${cellSize}" rx="3" fill="${p.year[level]}"/>`;
    }
  }
  grid += '</g>';

  // Legend positioned from right edge cleanly regardless of label length.
  const legendSquares = p.year
    .map(
      (color, i) => `<rect x="${i * 16}" y="0" width="12" height="12" rx="2.5" fill="${color}"/>`,
    )
    .join('');

  const statPositions = [0, 240, 580] as const;
  const statsSvg = data.stats
    .map(
      (stat, i) => `<g transform="translate(${statPositions[i]} 0)">
        <text x="0" y="20" font-family="${f.sans}" font-size="14" fill="${p.muted}">${esc(clip(stat.label, 24))}</text>
        <text x="0" y="64" font-family="${f.sans}" font-size="38" font-weight="700" fill="${i === 2 ? p.accent : p.text}">${esc(clip(stat.value, 20))}</text>
      </g>`,
    )
    .join('');

  return `
    <g transform="translate(64 116)">
      ${statsSvg}
      <g transform="translate(876 -12)">
        <rect x="0" y="0" width="196" height="104" rx="14" fill="${p.sunk}" stroke="${p.border}" stroke-width="1"/>
        <circle cx="52" cy="52" r="36" fill="${p.mirror}" fill-opacity="0.78"/>
        <g transform="translate(17 11) scale(0.36)">${rubyCatSvg(data.ruby.look)}</g>
        <text x="102" y="45" font-family="${f.serif}" font-size="18" font-weight="600" fill="${p.text}">Ruby</text>
        ${heartsRow(data.ruby.hearts, p, 100, 58, 12, 3)}
      </g>
    </g>

    <g transform="translate(64 236)">
      <rect x="0" y="0" width="1072" height="296" rx="16" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>
      ${grid}
      <text x="34" y="266" font-family="${f.sans}" font-size="14" fill="${p.muted}">${esc(clip(data.gridCaption, 64))}</text>
      <g transform="translate(1038 254)">
        <text x="0" y="10" text-anchor="end" font-family="${f.sans}" font-size="12" fill="${p.muted}">${esc(data.legendMore)}</text>
        <g transform="translate(-112 0)">${legendSquares}</g>
        <text x="-120" y="10" text-anchor="end" font-family="${f.sans}" font-size="12" fill="${p.muted}">${esc(data.legendLess)}</text>
      </g>
    </g>
  `;
}

function renderRubyBody(
  data: ShareCardRubyData,
  p: Palette,
  f: { serif: string; sans: string; mono: string },
): string {
  const shelf = data.wardrobe
    .slice(0, 6)
    .map((item, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = col * 208;
      const cy = row * 126;
      const label = item.wearing ? `${item.name} · ${data.wearingTag}` : item.name;
      return `<g transform="translate(${cx} ${cy})">
        <rect x="0" y="0" width="194" height="112" rx="12"
          fill="${item.wearing ? p.accentSoft : item.unlocked ? p.surface : p.sunk}"
          stroke="${item.wearing ? p.accent : p.border}" stroke-width="${item.wearing ? 1.8 : 1}"/>
        <g transform="translate(97 44) scale(0.75)" opacity="${item.unlocked ? 1 : 0.25}">${accessorySvg(item.look)}</g>
        <text x="97" y="94" text-anchor="middle" font-family="${f.sans}" font-size="14" font-weight="${item.wearing ? 600 : 500}" fill="${item.unlocked ? p.text : p.muted}">${esc(clip(label, 20))}</text>
      </g>`;
    })
    .join('');

  return `
    <g transform="translate(64 114)">
      <rect x="0" y="0" width="420" height="456" rx="18" fill="${p.sunk}" stroke="${p.border}" stroke-width="1"/>
      <circle cx="210" cy="204" r="142" fill="${p.mirror}"/>
      <path fill="${p.sparkle}" d="M46 132q3 12 11 13q-8 1-11 13q-2-12-10-13q8-1 10-13M364 92q3 13 12 14q-10 2-12 15q-2-13-11-15q9-1 11-14"/>
      <g transform="translate(88 76) scale(1.14)">${rubyCatSvg(data.look, true)}</g>
      ${heartsRow(data.hearts, p, 142, 384, 22, 6)}
    </g>

    <g transform="translate(524 126)">
      <text x="0" y="34" font-family="${f.serif}" font-size="36" font-weight="600" fill="${p.text}">${esc(clip(data.headline, 30))}</text>
      <text x="0" y="72" font-family="${f.sans}" font-size="18" fill="${p.muted}">${esc(clip(data.subline, 52))}</text>
      <g transform="translate(0 110)">
        ${shelf}
      </g>
      <text x="0" y="408" font-family="${f.sans}" font-size="16" fill="${p.accent}">${esc(clip(data.nextHint, 54))}</text>
    </g>
  `;
}

/**
 * Renders a self-contained 1200x675 (16:9) Paper Postcard SVG for local practice sharing.
 * Pure, deterministic, zero external assets or fonts so canvas export works offline without CORS.
 */
export function renderShareCardSvg(content: ShareCardContent, options: ShareCardOptions): string {
  const W = SHARE_CARD_WIDTH;
  const H = SHARE_CARD_HEIGHT;
  const p = PALETTES[options.theme];
  const f = fontsFor(options.locale);
  const footerRight = options.footerRight ?? 'playdacapo.com';

  let body: string;
  switch (content.kind) {
    case 'week':
      body = renderWeekBody(content, p, f);
      break;
    case 'year':
      body = renderYearBody(content, p, f);
      break;
    case 'ruby':
      body = renderRubyBody(content, p, f);
      break;
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="${p.bg}"/>` +
    `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" rx="20" fill="${p.bg}" stroke="${p.border}" stroke-width="1.5"/>` +
    brandMark(p, f.serif, 64, 72) +
    `<text x="${W - 64}" y="70" text-anchor="end" font-family="${f.sans}" font-size="16" font-weight="500" fill="${p.muted}">${esc(clip(content.headerTag, 44))}</text>` +
    `<line x1="64" y1="92" x2="${W - 64}" y2="92" stroke="${p.border}" stroke-width="1"/>` +
    body +
    `<line x1="64" y1="600" x2="${W - 64}" y2="600" stroke="${p.border}" stroke-width="1"/>` +
    `<text x="64" y="632" font-family="${f.sans}" font-size="14" fill="${p.muted}">${esc(clip(options.footerLeft, 72))}</text>` +
    `<text x="${W - 64}" y="632" text-anchor="end" font-family="${f.mono}" font-size="14" font-weight="600" fill="${p.text}">${esc(footerRight)}</text>` +
    `</svg>\n`
  );
}

/** Suggested download filename, e.g. `dacapo-week-2026-12-25.png`. */
export function shareCardFileName(kind: ShareCardKind, today: string, ext: 'png' | 'svg'): string {
  return `dacapo-${kind}-${today}.${ext}`;
}
