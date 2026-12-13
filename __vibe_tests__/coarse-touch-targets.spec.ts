import { expect, test, devices } from '@playwright/test';

const MOBILE_WIDTHS = [320, 390] as const;
const HOME_ROUTES = ['/', '/en'] as const;
const OVERFLOW_ROUTES = ['/', '/en'] as const;
const MIN_TOUCH = 44;
const BLOG_POST = '/blogg/automatisering-av-saksbehandling-hva-boer-og-ikke';

const pixel5 = devices['Pixel 5'];

test.use({ ...pixel5 });

async function expectCoarsePointer(page: import('@playwright/test').Page) {
  const matches = await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches);
  expect(matches, 'Playwright context should emulate coarse pointer').toBe(true);
}

async function expectMinTouchBox(
  locator: ReturnType<import('@playwright/test').Page['locator']>,
  label: string,
) {
  const box = await locator.boundingBox();
  expect(box, `${label} should have a layout box`).not.toBeNull();
  expect(box!.width, `${label} width`).toBeGreaterThanOrEqual(MIN_TOUCH);
  expect(box!.height, `${label} height`).toBeGreaterThanOrEqual(MIN_TOUCH);
}

for (const route of HOME_ROUTES) {
  for (const width of MOBILE_WIDTHS) {
    test(`language switcher and footer terms are ≥44×44 at ${width}px on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: pixel5.viewport.height });
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expectCoarsePointer(page);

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

for (const route of OVERFLOW_ROUTES) {
  test(`no horizontal overflow at 1024px tablet width on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(route);
    await expectCoarsePointer(page);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBe(overflow.innerWidth);
  });
}

test('blog TOC and breadcrumb links are ≥44 on coarse', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: pixel5.viewport.height });
  await page.goto(BLOG_POST);
  await expectCoarsePointer(page);

  const tocLink = page.locator('nav[aria-label="I denne artikkelen"] a').first();
  await expect(tocLink).toBeVisible();
  await expectMinTouchBox(tocLink, 'TOC link');

  const crumb = page.locator('nav[aria-label="Brødsmuler"] a').first();
  await expect(crumb).toBeVisible();
  await expectMinTouchBox(crumb, 'breadcrumb link');
});

test('blogg Forside breadcrumb is ≥44 on coarse', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: pixel5.viewport.height });
  await page.goto('/blogg');
  await expectCoarsePointer(page);

  const forside = page.locator('nav[aria-label="Brødsmuler"]').getByRole('link', { name: 'Forside' });
  await expect(forside).toBeVisible();
  await expectMinTouchBox(forside, 'blogg Forside breadcrumb');
});