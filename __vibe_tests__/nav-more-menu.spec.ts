import { expect, test } from '@playwright/test';

const ROUTES = [
  { path: '/', moreLabel: 'Mer' },
  { path: '/en', moreLabel: 'More' },
] as const;

/** At 1024px every label may still fit inline; widen controls to force Mer without changing viewport. */
async function ensureMoreMenuVisible(page: import('@playwright/test').Page) {
  const mer = page.locator('[data-nav-more-button]');
  if (await mer.isVisible()) return mer;

  await page.evaluate(() => {
    const controls = document.querySelector('[data-testid="nav-controls"]');
    if (controls instanceof HTMLElement) {
      controls.style.minWidth = '280px';
      controls.style.flexShrink = '0';
    }
    window.dispatchEvent(new Event('resize'));
  });
  await page.waitForTimeout(300);
  await expect(mer).toBeVisible();
  return mer;
}

for (const route of ROUTES) {
  test(`${route.moreLabel} menu: aria, keyboard, Escape, outside click on ${route.path} @1024px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(route.path);
    await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });
    await page.waitForTimeout(250);

    const mer = await ensureMoreMenuVisible(page);
    await expect(mer).toBeVisible();
    await expect(mer).toHaveAttribute('aria-haspopup', 'menu');
    await expect(mer).toHaveAttribute('aria-expanded', 'false');
    await expect(mer).toHaveAttribute('aria-controls', 'nav-more-panel');

    await mer.focus();
    await page.keyboard.press('Enter');
    await expect(mer).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#nav-more-panel')).toBeVisible();

    const menuItems = page.locator('#nav-more-panel [role="menuitem"]');
    expect(await menuItems.count()).toBeGreaterThan(0);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.getAttribute('role'))).toBe('menuitem');

    await page.keyboard.press('Escape');
    await expect(mer).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#nav-more-panel')).toBeHidden();
    await expect(mer).toBeFocused();

    await mer.click();
    await expect(page.locator('#nav-more-panel')).toBeVisible();
    const viewport = page.viewportSize();
    await page.mouse.click(viewport!.width / 2, viewport!.height - 24);
    await expect(page.locator('#nav-more-panel')).toBeHidden();
  });
}

test('Mer hides when Om oss and Karriere both fit inline @1920px on /', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/');
  await page.locator('nav[data-site-header]').waitFor({ state: 'visible' });
  await page.waitForTimeout(300);

  await expect(page.locator('[data-nav-desktop-link="/karriere"]:visible')).toBeVisible();
  await expect(page.locator('[data-nav-desktop-link="/om-oss"]:visible')).toBeVisible();
  await expect(page.locator('[data-nav-more-button]')).toHaveCount(0);
});