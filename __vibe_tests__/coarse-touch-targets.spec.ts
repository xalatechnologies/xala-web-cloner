import { expect, test, devices } from '@playwright/test';

const VIEWPORTS = [320, 390] as const;
const ROUTES = ['/', '/en'] as const;
const MIN_TOUCH = 44;

test.use({
  ...devices['Pixel 5'],
});

async function expectMinTouchBox(
  locator: ReturnType<import('@playwright/test').Page['locator']>,
  label: string,
) {
  const box = await locator.boundingBox();
  expect(box, `${label} should have a layout box`).not.toBeNull();
  expect(box!.width, `${label} width`).toBeGreaterThanOrEqual(MIN_TOUCH - 0.5);
  expect(box!.height, `${label} height`).toBeGreaterThanOrEqual(MIN_TOUCH - 0.5);
}

for (const route of ROUTES) {
  for (const width of VIEWPORTS) {
    test(`coarse-pointer chrome targets are ≥44×44 at ${width}px on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      const langNav = page.getByRole('navigation', { name: 'Language' });
      await expect(langNav).toBeVisible();

      await expectMinTouchBox(langNav.getByRole('link', { name: 'Norsk' }), 'NO language link');
      await expectMinTouchBox(langNav.getByRole('link', { name: 'English' }), 'EN language link');

      const termsLabel = route === '/en' ? 'Terms' : 'Vilkår';
      const terms = page.locator('footer').getByRole('link', { name: termsLabel, exact: true });
      await terms.scrollIntoViewIfNeeded();
      await expect(terms).toBeVisible();
      await expectMinTouchBox(terms, 'footer terms link');
    });
  }
}