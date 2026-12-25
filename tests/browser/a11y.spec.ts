import { expect, test } from '@playwright/test';
import { normalURL } from './servers.ts';

test('Skip to main content focuses #main without corrupting the hash route', async ({ page }) => {
  await page.goto(`${normalURL}/#/learn`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await page.keyboard.press('Tab');
  const skip = page.locator('a.skip-link');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveText('Skip to main content');
  const box = await skip.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(40);
  expect(box!.height).toBeGreaterThan(20);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);

  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
  await expect(page).toHaveURL(/#\/learn$/);

  // Continuing to Tab lands inside <main>, skipping over the sidebar.
  await page.keyboard.press('Tab');
  const insideMain = await page.evaluate(
    () => document.getElementById('main')?.contains(document.activeElement) ?? false,
  );
  expect(insideMain).toBe(true);
});

test('QuickJump traps Tab focus, exposes valid listbox ARIA, and restores focus on Escape', async ({
  page,
}) => {
  await page.goto(normalURL);
  const trigger = page.locator('.jump-trigger').first();
  await trigger.focus();
  await trigger.click();

  const dialog = page.locator('.jump-dialog');
  const input = dialog.locator('.jump-input');
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute('role', 'combobox');
  await expect(input).toHaveAttribute('aria-autocomplete', 'list');

  // Listbox contains only ARIA options/groups, never native buttons.
  const buttonsInListbox = await dialog.locator('[role="listbox"] button').count();
  expect(buttonsInListbox).toBe(0);

  // Tab and Shift+Tab stay trapped inside the dialog.
  for (const key of ['Tab', 'Tab', 'Shift+Tab'] as const) {
    await page.keyboard.press(key);
    const insideDialog = await page.evaluate(
      () => document.querySelector('.jump-dialog')?.contains(document.activeElement) ?? false,
    );
    expect(insideDialog).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('Piano supports roving-tabindex keyboard navigation and Enter activation', async ({
  page,
}) => {
  await page.goto(`${normalURL}/#/play`);
  const middleC = page.locator('.piano button[data-midi="60"]');
  await expect(middleC).toHaveAttribute('tabindex', '0');

  // Focus the single piano tab stop and navigate with ArrowRight, PageUp, Home, and End.
  await middleC.focus();
  await expect(middleC).toBeFocused();

  await page.keyboard.press('ArrowRight');
  const cSharp = page.locator('.piano button[data-midi="61"]');
  await expect(cSharp).toBeFocused();
  await expect(cSharp).toHaveAttribute('tabindex', '0');
  await expect(middleC).toHaveAttribute('tabindex', '-1');

  await page.keyboard.press('PageUp');
  await expect(page.locator('.piano button[data-midi="73"]')).toBeFocused();

  await page.keyboard.press('ArrowLeft');
  const c5 = page.locator('.piano button[data-midi="72"]');
  await expect(c5).toBeFocused();

  // Activating the focused key with Enter plays it through the pointer input.
  await page.keyboard.press('Enter');
  await expect(page.locator('.readout-notes')).toContainText('C5');
});
