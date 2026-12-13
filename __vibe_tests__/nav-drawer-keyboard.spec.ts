import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/en'] as const;

for (const route of ROUTES) {
  test(`drawer: Escape, focus trap, focus return on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(route);

    const menu = page.locator('button[aria-controls="nav-mobile-drawer"]');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');

    await menu.focus();
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');

    const dialogName = route === '/en' ? 'Mobile menu' : 'Mobilmeny';
    const dialog = page.getByRole('dialog', { name: dialogName });
    await expect(dialog).toBeVisible();

    const drawerFocusable = dialog.locator(
      'a[href], button:not([disabled]), input:not([disabled])',
    );
    const count = await drawerFocusable.count();
    expect(count).toBeGreaterThan(0);

    const activeInDrawer = () =>
      page.evaluate(() => {
        const panel = document.getElementById('nav-mobile-drawer');
        return Boolean(panel && panel.contains(document.activeElement));
      });

    expect(await activeInDrawer()).toBe(true);

    for (let i = 0; i < count + 2; i++) {
      await page.keyboard.press('Tab');
      expect(await activeInDrawer()).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
  });
}