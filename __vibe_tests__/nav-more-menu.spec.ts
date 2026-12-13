import { expect, test } from '@playwright/test';
import { measureDesktopNavGaps, MIN_CLEARANCE_PX } from './nav-layout-helpers';

async function runDisclosureTest(page: import('@playwright/test').Page, moreLabel: 'Mer' | 'More') {
  const mer = page.getByRole('button', { name: moreLabel });
  await expect(mer).toBeVisible();
  await expect(mer).toHaveAttribute('aria-expanded', 'false');
  await expect(mer).toHaveAttribute('aria-controls', 'nav-more-panel');

  await mer.focus();
  await page.keyboard.press('Enter');
  await expect(mer).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#nav-more-panel')).toBeVisible();
  await expect(page.locator('#nav-more-panel a[href]').first()).toBeVisible();

  await page.keyboard.press('Tab');
  const tag = await page.evaluate(() => document.activeElement?.tagName.toLowerCase());
  expect(tag).toBe('a');

  await page.keyboard.press('Escape');
  await expect(mer).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#nav-more-panel')).toBeHidden();
  await expect(mer).toBeFocused();

  await mer.click();
  await expect(page.locator('#nav-more-panel')).toBeVisible();
  const viewport = page.viewportSize();
  await page.mouse.click(viewport!.width / 2, viewport!.height - 24);
  await expect(page.locator('#nav-more-panel')).toBeHidden();
}

test('Mer disclosure: aria, keyboard, Escape, outside click on / @1024px', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');
  await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await runDisclosureTest(page, 'Mer');
});

test('More disclosure: same pattern on /en when overflow menu is shown', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/en');
  await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);

  const more = page.getByRole('button', { name: 'More' });
  if ((await more.count()) === 0) {
    const nav = page.locator('[data-testid="nav-center-links"]');
    await expect(nav.getByRole('link', { name: 'Careers' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'About Us' })).toBeVisible();
    await page.goto('/');
    await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });
    await page.waitForTimeout(200);
    await runDisclosureTest(page, 'Mer');
    return;
  }

  await runDisclosureTest(page, 'More');
});

async function waitForNavOverflowSettled(page: import('@playwright/test').Page) {
  await expect(page.locator('nav[data-site-header][data-nav-overflow-ready="true"]')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await expect(page.locator('nav[data-site-header][data-nav-overflow-ready="true"]')).toBeVisible();
}

test('Mer visible at natural NO 1024px, hidden once every link fits at 1100px', async ({ page }) => {
  await page.goto('/');
  await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });

  for (const width of [1024, 1100] as const) {
    await page.setViewportSize({ width, height: 900 });
    await waitForNavOverflowSettled(page);
    // With no header search icon below 1536px, all six links fit from 1100px.
    await expect(page.getByRole('button', { name: 'Mer' })).toHaveCount(width === 1024 ? 1 : 0);
    const gaps = await measureDesktopNavGaps(page);
    expect(gaps?.gapBeforeControls).toBeGreaterThanOrEqual(MIN_CLEARANCE_PX);
  }
});

test('Mer hides when Om oss and Karriere both fit inline @1920px on /', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/');
  await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);

  await expect(page.locator('[data-nav-desktop-link="/karriere"]:visible')).toBeVisible();
  await expect(page.locator('[data-nav-desktop-link="/om-oss"]:visible')).toBeVisible();
  await expect(page.locator('[data-nav-more-button]')).toHaveCount(0);
});