import { expect, test } from '@playwright/test';

const VIEWPORTS = [320, 360, 375] as const;
const ROUTES = ['/', '/en'] as const;

for (const route of ROUTES) {
  for (const width of VIEWPORTS) {
    test(`mobile menu stays on-screen and opens the drawer at ${width}px on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);

      const menuLabel = route === '/en' ? 'Open menu' : 'Åpne meny';
      const menu = page.getByRole('button', { name: menuLabel, exact: true });
      await expect(menu).toBeVisible();

      const menuBox = await menu.boundingBox();
      expect(menuBox).not.toBeNull();
      expect(menuBox!.width).toBeGreaterThanOrEqual(44);
      expect(menuBox!.height).toBeGreaterThanOrEqual(44);
      expect(menuBox!.x + menuBox!.width, 'menu button must not clip past the viewport').toBeLessThanOrEqual(
        width + 0.5,
      );

      const logo = page.locator('nav img[alt="Xala Technologies"]');
      const logoBox = await logo.boundingBox();
      expect(logoBox).not.toBeNull();
      expect(logoBox!.width).toBeGreaterThan(0);
      expect(logoBox!.height).toBeGreaterThan(0);

      await menu.click();
      const homeLabel = route === '/en' ? 'Home' : 'Hjem';
      await expect(page.getByRole('link', { name: homeLabel })).toBeVisible();
    });
  }
}