import { expect, test } from '@playwright/test';

const ROUTES = [
  { path: '/', openLabel: 'Åpne meny', closeLabel: /lukk meny/i },
  { path: '/en', openLabel: 'Open menu', closeLabel: /close menu/i },
] as const;

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 375, height: 568 },
  { width: 390, height: 667 },
  { width: 390, height: 800 },
] as const;

async function assertCloseHitTest(page: import('@playwright/test').Page) {
  const close = page.getByTestId('nav-drawer-close');
  await expect(close).toBeVisible();

  const box = await close.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);

  const center = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
  const hitClose = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    return Boolean(el?.closest('[data-testid="nav-drawer-close"]'));
  }, center);
  expect(hitClose, 'drawer close must be the topmost element at its center').toBe(true);
}

for (const route of ROUTES) {
  for (const { width, height } of VIEWPORTS) {
    test(`drawer close hittable at ${width}x${height} on ${route.path}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route.path);

      const open = page.getByRole('button', { name: route.openLabel, exact: true });
      await open.click();

      const headerToggle = page.locator('button[aria-controls="nav-mobile-drawer"]').first();
      await expect(headerToggle).toBeHidden();

      const closeButtons = page.getByRole('button', { name: route.closeLabel });
      await expect(closeButtons).toHaveCount(1);

      await assertCloseHitTest(page);
    });
  }
}