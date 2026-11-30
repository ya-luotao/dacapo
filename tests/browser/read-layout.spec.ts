import { expect, test } from '@playwright/test';
import { normalURL } from './servers.ts';

const SAFE_BOTTOM = 21;

for (const viewport of [
  { width: 874, height: 402 },
  { width: 844, height: 390 },
  { width: 667, height: 375 },
]) {
  test(`Read: notation and piano fit a ${viewport.width}×${viewport.height} landscape screen`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(`${normalURL}/#/read?family=notes&level=L1`);
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    const staff = page.locator('.read-card .grand-staff');
    await expect(staff.locator('svg')).toBeVisible();
    // Starting from the setup may retain its scroll offset; measure the layout at its top.
    await page.evaluate((inset) => {
      document.documentElement.style.setProperty('--safe-bottom', `${inset}px`);
      window.scrollTo(0, 0);
    }, SAFE_BOTTOM);
    const expectLayout = async () => {
      // Wrong answers briefly nudge the card; check its resting layout after that animation.
      await page.locator('.read-card').evaluate(async (card) => {
        await Promise.all(card.getAnimations().map((animation) => animation.finished));
      });
      const box = await staff.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(140);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      // Feedback must not pull the notation away from the viewport's horizontal centre.
      expect(Math.abs(box!.x + box!.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(1);
      const feedback = await page.locator('.read-feedback').boundingBox();
      const card = await page.locator('.read-card').boundingBox();
      expect(feedback!.x).toBeGreaterThanOrEqual(card!.x + card!.width);
      const piano = await page.locator('.piano-scroller').boundingBox();
      // Piano must clear the simulated home-indicator inset, not only the raw viewport edge.
      expect(piano!.y + piano!.height).toBeLessThanOrEqual(viewport.height - SAFE_BOTTOM);
      const stop = await page.getByRole('button', { name: 'Stop', exact: true }).boundingBox();
      expect(stop!.y).toBeGreaterThanOrEqual(0);
      const bar = await page.locator('.read-bar').boundingBox();
      expect(bar!.height).toBeLessThanOrEqual(stop!.height + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        viewport.width,
      );
      // Card count stays beside the level name, not beside the hint toggle.
      const level = await page.locator('.read-level').boundingBox();
      const count = await page.locator('.read-count').first().boundingBox();
      const hint = await page.locator('.read-bar .check').boundingBox();
      expect(count!.x).toBeGreaterThan(level!.x);
      expect(count!.x + count!.width).toBeLessThan(hint!.x);
      expect(count!.x - (level!.x + level!.width)).toBeLessThan(48);
    };
    await expectLayout();
    // Force overflow independently of the host's system-font metrics (macOS vs Linux CI).
    await page.locator('.read-level').evaluate((title) => {
      title.textContent = `${title.textContent} · ${title.textContent} · ${title.textContent}`;
    });
    await expectLayout();
    const title = page.locator('.read-level');
    await expect(title).toHaveCSS('text-overflow', 'ellipsis');
    expect(await title.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await page.getByRole('checkbox', { name: 'Show letter names' }).check();
    await expect(page.locator('.read-hint')).not.toBeEmpty();
    // A4 is outside L1's C4–G4 pool, so this is always a wrong answer.
    await page.locator('.piano [data-midi="69"]').click();
    await expect(page.locator('.read-card')).toHaveClass(/is-wrong/);
    await expect(page.locator('.read-target')).toBeVisible();
    await expectLayout();
    await page.setViewportSize({ width: viewport.height, height: viewport.width });
    const portrait = await staff.boundingBox();
    expect(portrait!.height).toBeGreaterThan(140);
    await page.setViewportSize(viewport);
    await expectLayout();
    await context.close();
  });
}

test('Read: Japanese wrong answer stays on a 667×375 landscape screen', async ({ browser }) => {
  const viewport = { width: 667, height: 375 };
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
    locale: 'ja-JP',
  });
  const page = await context.newPage();
  await page.goto(`${normalURL}/?lang=ja#/read?family=notes&level=L1`);
  await page.getByRole('button', { name: '開始', exact: true }).click();
  await expect(page.locator('.read-card .grand-staff svg')).toBeVisible();
  await page.evaluate((inset) => {
    document.documentElement.style.setProperty('--safe-bottom', `${inset}px`);
    window.scrollTo(0, 0);
  }, SAFE_BOTTOM);
  await page.locator('.piano [data-midi="69"]').click();
  await expect(page.locator('.read-card')).toHaveClass(/is-wrong/);
  await expect(page.locator('.read-target')).toBeVisible();
  await page.locator('.read-card').evaluate(async (card) => {
    await Promise.all(card.getAnimations().map((animation) => animation.finished));
  });
  const piano = await page.locator('.piano-scroller').boundingBox();
  expect(piano!.y + piano!.height).toBeLessThanOrEqual(viewport.height - SAFE_BOTTOM);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
    viewport.height,
  );
  await context.close();
});

test('Read: staff height stays continuous across the 32rem compact boundary', async ({
  browser,
}) => {
  const measure = async (height: number) => {
    const context = await browser.newContext({
      viewport: { width: 874, height },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto(`${normalURL}/#/read?family=notes&level=L1`);
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page.locator('.read-card .grand-staff svg')).toBeVisible();
    const box = await page.locator('.read-card .grand-staff').boundingBox();
    await context.close();
    return box!.height;
  };
  const atCompact = await measure(512);
  const justAbove = await measure(520);
  // Before continuous chrome this fell from ~288px to ~160px; keep the step small.
  expect(Math.abs(atCompact - justAbove)).toBeLessThanOrEqual(40);
  expect(justAbove).toBeGreaterThan(220);
});

test('Read: phone landscape keeps a 7rem piano; very short landscape still fits', async ({
  browser,
}) => {
  const phone = await browser.newContext({
    viewport: { width: 874, height: 402 },
    isMobile: true,
    hasTouch: true,
  });
  const phonePage = await phone.newPage();
  await phonePage.goto(`${normalURL}/#/read?family=notes&level=L1`);
  await phonePage.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(phonePage.locator('.read-card .grand-staff svg')).toBeVisible();
  const phonePiano = await phonePage.locator('.piano').boundingBox();
  expect(phonePiano!.height).toBeGreaterThanOrEqual(111);
  expect(phonePiano!.height).toBeLessThanOrEqual(113);
  await phone.close();

  const short = { width: 568, height: 320 };
  const context = await browser.newContext({ viewport: short, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto(`${normalURL}/#/read?family=notes&level=L1`);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.locator('.read-card .grand-staff svg')).toBeVisible();
  await page.evaluate((inset) => {
    document.documentElement.style.setProperty('--safe-bottom', `${inset}px`);
    window.scrollTo(0, 0);
  }, SAFE_BOTTOM);
  const staff = await page.locator('.read-card .grand-staff').boundingBox();
  expect(staff!.height).toBeGreaterThanOrEqual(100);
  const piano = await page.locator('.piano-scroller').boundingBox();
  expect(piano!.height).toBeLessThan(112);
  expect(piano!.y + piano!.height).toBeLessThanOrEqual(short.height - SAFE_BOTTOM);
  await context.close();
});

for (const session of [
  {
    name: 'Ear',
    path: '/#/ear?family=interval',
    root: '.ear-session',
    card: '.ear-card',
    sideFeedback: true,
  },
  {
    name: 'Theory',
    path: '/#/read?family=readChord',
    root: '.theory-session',
    card: '.theory-card',
    sideFeedback: true,
  },
  {
    name: 'Harmony',
    path: '/#/harmony?practice=chords',
    root: '.harmony-session',
    card: '.harmony-card',
    sideFeedback: true,
  },
] as const) {
  test(`${session.name}: piano flashcards fit a 874×402 landscape screen`, async ({ browser }) => {
    const viewport = { width: 874, height: 402 };
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(`${normalURL}${session.path}`);
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page.locator(session.root)).toBeVisible();
    await page.evaluate((inset) => {
      document.documentElement.style.setProperty('--safe-bottom', `${inset}px`);
      window.scrollTo(0, 0);
    }, SAFE_BOTTOM);
    const card = await page.locator(session.card).boundingBox();
    // Harmony's compact symbol card is shorter than staff/ear prompts.
    expect(card!.height).toBeGreaterThanOrEqual(session.name === 'Harmony' ? 64 : 80);
    expect(Math.abs(card!.x + card!.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(2);
    const pianoKey = await page.locator(`${session.root} .piano`).boundingBox();
    expect(pianoKey!.height).toBeGreaterThanOrEqual(111);
    expect(pianoKey!.height).toBeLessThanOrEqual(113);
    const piano = await page.locator(`${session.root} .piano-scroller`).boundingBox();
    expect(piano!.y + piano!.height).toBeLessThanOrEqual(viewport.height - SAFE_BOTTOM);
    expect(card!.y + card!.height).toBeLessThanOrEqual(piano!.y + 1);
    if (session.sideFeedback) {
      const feedback = await page.locator(`${session.root} .read-feedback`).boundingBox();
      expect(feedback!.x).toBeGreaterThanOrEqual(card!.x + card!.width - 1);
      // Prompt/result in the side column must stay above the piano (Harmony regressed here).
      expect(feedback!.y + feedback!.height).toBeLessThanOrEqual(piano!.y + 1);
    }
    if (session.name === 'Ear') {
      // Waiting prompt needs text width; staff-aspect alone left the card ~230px and clipped Space.
      expect(card!.width).toBeGreaterThanOrEqual(280);
      const again = page.locator(`${session.root} .ear-again`);
      await expect(again).toBeVisible();
      expect(await again.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      expect(await again.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
      const space = await again.locator('kbd').boundingBox();
      const againBox = await again.boundingBox();
      expect(space!.y + space!.height).toBeLessThanOrEqual(card!.y + card!.height + 1);
      expect(space!.x + space!.width).toBeLessThanOrEqual(againBox!.x + againBox!.width + 1);
      expect(space!.y + space!.height).toBeLessThanOrEqual(piano!.y + 1);
    }
    const bar = await page.locator(`${session.root} .read-bar`).boundingBox();
    const stop = await page.locator(`${session.root} .read-bar .button`).last().boundingBox();
    expect(bar!.height).toBeLessThanOrEqual(stop!.height + 1);
    await context.close();
  });
}
