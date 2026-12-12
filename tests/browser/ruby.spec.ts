import { expect, test } from '@playwright/test';
import { normalURL } from './servers.ts';

test('Ruby counts active time across sessions and remembers only unlocked outfits', async ({
  page,
}) => {
  const tag = page.getByRole('button', { name: /^Ruby/ });
  const room = page.getByRole('dialog', { name: 'Ruby & you' });
  const daisy = room.getByRole('button', { name: /Daisy/ });
  const now = Date.now();
  await page.clock.setFixedTime(now);
  await page.goto(normalURL);
  await tag.click();
  await expect(room.getByText('Just met')).toBeVisible();
  await room.getByRole('link', { name: /Play for hearts/ }).click();

  // Finish two short practices on different days. Time away should neither count nor reset them.
  for (const [offset, length] of [
    [0, 41_000],
    [86_400_000, 19_000],
  ] as const) {
    await expect(page.getByRole('heading', { name: 'Play', exact: true })).toBeVisible();
    await page.clock.setFixedTime(now + offset);
    await page.keyboard.press('a');
    await page.clock.setFixedTime(now + offset + length);
    await page.keyboard.press('g');
    await page.getByRole('link', { name: 'dacapo', exact: true }).first().click();
    await tag.click();
    if (!offset) {
      await expect(room.getByRole('status')).toHaveText('19 s of practice to unlock Daisy.');
      await daisy.click();
      await expect(daisy).toHaveAttribute('aria-pressed', 'false');
      await page.keyboard.press('Escape');
      await page.goto(`${normalURL}/#/play`);
    }
  }

  await expect(room.getByText('New friends')).toBeVisible();
  await expect(daisy).toHaveAttribute('aria-pressed', 'false');
  await daisy.click();
  await room.getByRole('button', { name: /Crown/ }).click();
  await expect(room.getByRole('status')).toContainText('119 min');
  await page.keyboard.press('Escape');
  await expect(tag).toBeFocused();
  await page.reload();
  await tag.click();
  await expect(daisy).toHaveAttribute('aria-pressed', 'true');
  await expect(room.getByRole('status')).toHaveText('4 min of practice to unlock Mint scarf.');
  await page.keyboard.press('Escape');
  await page.goto(`${normalURL}/#/learn/keyboard`);
  await expect(page.locator('.lesson-coach [data-look="daisy"]')).toBeVisible();
});

test('Ruby guides the player to a new group without answering for them', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${normalURL}/#/learn/keyboard`);
  await page.getByRole('button', { name: 'Practise with Ruby' }).click();
  const exercise = page.locator('.exercise').first();
  await expect(exercise).toBeFocused();
  await exercise.getByRole('button', { name: 'Start' }).click();
  await exercise.getByRole('button', { name: 'Show me' }).click();
  const marked = exercise.locator('.is-marked');
  await expect(marked).toHaveAttribute('data-midi', '61');
  await expect(exercise.getByText('0 of 3 found')).toBeVisible();
  await page.keyboard.press('w'); // C♯4
  await page.keyboard.press('e'); // D♯4 belongs to the same pair
  await expect(exercise.getByText('1 of 3 found')).toBeVisible();
  await expect(exercise.locator('.exercise-message')).toContainText('another octave');
  await expect(marked).toHaveAttribute('data-midi', '73');
  await exercise.locator('[data-midi="73"]').click();
  await page.keyboard.press('a');
  await expect(exercise.locator('.exercise-message')).toContainText('Move left to D♯3');
  await marked.click();
  await expect(exercise.getByText('3 of 3 found')).toBeVisible();
  await exercise.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.exercise').nth(1)).toBeFocused();
});

test('Ruby stays with a missed card until the player corrects it on a phone', async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 667 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await page.goto(`${normalURL}/#/read?family=notes&level=L1`);
  await page.getByRole('button', { name: 'Start', exact: true }).tap();
  await expect(page.locator('.read-card .grand-staff svg')).toBeVisible();
  const ruby = page.locator('.coach-track .coach');
  await expect(page.locator('.read-bar')).toBeInViewport({ ratio: 1 });
  await expect(ruby).toBeInViewport({ ratio: 1 });
  await page.locator('.piano [data-midi="69"]').tap(); // A4 sits above every note in L1.
  await expect(ruby).toHaveAttribute('data-mood', 'wrong');
  await expect(page.locator('.read-result')).toContainText('Lower than A4');
  await expect(page.locator('.coach-path')).toHaveCSS('width', '0px');
  await expect(page.locator('.piano-scroller')).toBeInViewport({ ratio: 1 });
  await page.locator('.piano .is-marked').tap();
  await expect(page.locator('.read-count')).toContainText('Card 2 of');
  await expect(page.locator('.coach-path')).not.toHaveCSS('width', '0px');
  await page.close();
});
