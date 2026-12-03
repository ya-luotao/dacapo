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

test('Read: staff height stays continuous and piano fits mid landscape heights', async ({
  browser,
}) => {
  const measure = async (height: number, inset = SAFE_BOTTOM) => {
    const context = await browser.newContext({
      viewport: { width: 874, height },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto(`${normalURL}/#/read?family=notes&level=L1`);
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page.locator('.read-card .grand-staff svg')).toBeVisible();
    await page.evaluate((bottom) => {
      document.documentElement.style.setProperty('--safe-bottom', `${bottom}px`);
      window.scrollTo(0, 0);
    }, inset);
    const staff = await page.locator('.read-card .grand-staff').boundingBox();
    const piano = await page.locator('.piano-scroller').boundingBox();
    await context.close();
    return { staffHeight: staff!.height, pianoBottom: piano!.y + piano!.height };
  };
  // Continuous across the 36rem (576px) compact-to-desktop handoff, with and without a safe inset.
  const at576 = await measure(576);
  const at584 = await measure(584);
  expect(Math.abs(at576.staffHeight - at584.staffHeight)).toBeLessThanOrEqual(40);
  expect(at584.staffHeight).toBeGreaterThan(170);
  const at576Desktop = await measure(576, 0);
  const at584Desktop = await measure(584, 0);
  expect(Math.abs(at576Desktop.staffHeight - at584Desktop.staffHeight)).toBeLessThanOrEqual(40);
  expect(at584Desktop.staffHeight).toBeGreaterThan(190);
  // Piano stays inside the viewport across the compact/desktop transition and mid heights.
  for (const height of [520, 584, 600, 700] as const) {
    const { pianoBottom } = height === 584 ? at584 : await measure(height);
    expect(pianoBottom).toBeLessThanOrEqual(height - SAFE_BOTTOM);
  }
});

test('Read & Named Theory: laptop viewports keep the desktop layout', async ({ browser }) => {
  for (const viewport of [
    { width: 1280, height: 700 },
    { width: 1280, height: 768 },
    { width: 1280, height: 800 },
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto(`${normalURL}/#/read?family=notes&level=L1`);
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    const staff = page.locator('.read-card .grand-staff');
    await expect(staff.locator('svg')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    const card = await page.locator('.read-card').boundingBox();
    const feedback = await page.locator('.read-feedback').boundingBox();
    const staffBox = await staff.boundingBox();
    const scroller = await page.locator('.piano-scroller').boundingBox();
    const piano = await page.locator('.piano-scroller .piano').boundingBox();
    // Vertical desktop stack: feedback sits below the card, not in a phone-landscape side column.
    expect(feedback!.y).toBeGreaterThanOrEqual(card!.y + card!.height - 1);
    expect(scroller!.y + scroller!.height).toBeLessThanOrEqual(viewport.height);
    expect(piano!.width).toBeGreaterThanOrEqual(scroller!.width - 1);
    if (viewport.height === 800) {
      expect(staffBox!.height).toBeGreaterThanOrEqual(420);
    }
    await context.close();
  }

  for (const viewport of [
    { width: 1280, height: 768 },
    { width: 1280, height: 800 },
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto(`${normalURL}/#/read?family=readChord`);
    await page.getByRole('radio', { name: 'Name it', exact: true }).click();
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    const root = page.locator('.theory-session.is-named');
    await expect(root).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    const piano = root.locator('.piano-scroller');
    await expect(piano).toBeVisible();
    const box = await piano.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
    await context.close();
  }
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
  for (const viewport of [
    { width: 874, height: 402 },
    { width: 667, height: 375 },
    { width: 568, height: 320 },
  ]) {
    test(`${session.name}: piano flashcards fit a ${viewport.width}×${viewport.height} landscape screen`, async ({
      browser,
    }) => {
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
      expect(card!.height).toBeGreaterThanOrEqual(session.name === 'Harmony' ? 48 : 64);
      expect(Math.abs(card!.x + card!.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(2);
      const pianoKey = await page.locator(`${session.root} .piano`).boundingBox();
      if (viewport.height > 345) {
        expect(pianoKey!.height).toBeGreaterThanOrEqual(111);
        expect(pianoKey!.height).toBeLessThanOrEqual(113);
      } else {
        // Very short landscape shrinks the keyboard so the scroller clears the safe inset.
        expect(pianoKey!.height).toBeLessThan(112);
      }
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
        expect(card!.width).toBeGreaterThanOrEqual(viewport.width >= 667 ? 280 : 220);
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
      if (session.name === 'Harmony') {
        const latch = await page.locator(`${session.root} .harmony-latch`).boundingBox();
        const help = page.locator(`${session.root} .read-keyboard`);
        if ((await help.count()) > 0) {
          const keyboard = await help.boundingBox();
          // Latch and keyboard help must stack, not share one cell with overlapping align-self.
          expect(keyboard!.y).toBeGreaterThanOrEqual(latch!.y + latch!.height - 1);
        }
      }
      const bar = await page.locator(`${session.root} .read-bar`).boundingBox();
      const stop = await page.locator(`${session.root} .read-bar .button`).last().boundingBox();
      expect(bar!.height).toBeLessThanOrEqual(stop!.height + 1);
      await context.close();
    });
  }
}

for (const viewport of [
  { width: 874, height: 402 },
  { width: 667, height: 375 },
  { width: 568, height: 320 },
]) {
  test(`Named Theory: feedback and answer buttons stay on a ${viewport.width}×${viewport.height} landscape screen`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(`${normalURL}/#/read?family=readChord`);
    await page.getByRole('radio', { name: 'Name it', exact: true }).click();
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    const root = page.locator('.theory-session.is-named');
    await expect(root).toBeVisible();
    await page.evaluate((inset) => {
      document.documentElement.style.setProperty('--safe-bottom', `${inset}px`);
      window.scrollTo(0, 0);
    }, SAFE_BOTTOM);
    await expect(root.locator('.piano-scroller')).toBeHidden();
    const card = await root.locator('.theory-card').boundingBox();
    const feedback = await root.locator('.read-feedback').boundingBox();
    const names = await root.locator('.theory-names').boundingBox();
    expect(feedback!.y).toBeGreaterThanOrEqual(0);
    expect(feedback!.y + feedback!.height).toBeLessThanOrEqual(viewport.height - SAFE_BOTTOM);
    expect(names!.y).toBeGreaterThanOrEqual(0);
    expect(names!.y + names!.height).toBeLessThanOrEqual(viewport.height - SAFE_BOTTOM);
    // Wide enough: names sit beside the card. Narrow short landscape may stack, but both stay in view.
    if (viewport.width >= 874) {
      expect(names!.x).toBeGreaterThanOrEqual(card!.x + card!.width - 1);
    }
    await context.close();
  });
}

test('Harmony: Japanese latch and keyboard help do not overlap at 667×375', async ({ browser }) => {
  const viewport = { width: 667, height: 375 };
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
    locale: 'ja-JP',
  });
  const page = await context.newPage();
  await page.goto(`${normalURL}/?lang=ja#/harmony?practice=chords`);
  await page.getByRole('button', { name: '開始', exact: true }).click();
  await expect(page.locator('.harmony-session')).toBeVisible();
  await page.evaluate((inset) => {
    document.documentElement.style.setProperty('--safe-bottom', `${inset}px`);
    window.scrollTo(0, 0);
  }, SAFE_BOTTOM);
  const latch = await page.locator('.harmony-latch').boundingBox();
  const help = page.locator('.harmony-session .read-keyboard');
  if ((await help.count()) > 0) {
    const keyboard = await help.boundingBox();
    expect(keyboard!.y).toBeGreaterThanOrEqual(latch!.y + latch!.height - 1);
  }
  const piano = await page.locator('.harmony-session .piano-scroller').boundingBox();
  expect(piano!.y + piano!.height).toBeLessThanOrEqual(viewport.height - SAFE_BOTTOM);
  await context.close();
});
