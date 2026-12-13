import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/en'] as const;
const VIEWPORTS = [
  { width: 390, label: '390' },
  { width: 768, label: '768' },
] as const;

for (const route of ROUTES) {
  for (const { width, label } of VIEWPORTS) {
    test(`drawer: Escape, focus trap, focus return at ${label}px on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);

      const menu = page.locator('button[aria-controls="nav-mobile-drawer"]').first();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');

      await menu.focus();
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');

      const dialogName = route === '/en' ? 'Mobile menu' : 'Mobilmeny';
      const dialog = page.getByRole('dialog', { name: dialogName });
      await expect(dialog).toBeVisible();

      const activeInDrawer = () =>
        page.evaluate(() => {
          const panel = document.getElementById('nav-mobile-drawer');
          return Boolean(panel && panel.contains(document.activeElement));
        });

      await expect.poll(activeInDrawer).toBe(true);

      const closeInDialog = dialog.getByRole('button', { name: /lukk meny|close menu/i });
      await expect(closeInDialog).toBeVisible();

      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        expect(await activeInDrawer()).toBe(true);
      }

      const firstFocusable = dialog.locator('a[href], button, input').first();
      await firstFocusable.focus();
      await page.keyboard.press('Shift+Tab');
      expect(await activeInDrawer()).toBe(true);

      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await expect(menu).toBeFocused();
    });
  }
}