import { expect, test } from '@playwright/test';
import { measureDesktopNavGaps } from './nav-layout-helpers';

const WIDTHS = [1024, 1080, 1152, 1280, 1300, 1440] as const;
const ROUTES = [
  { path: '/', locale: 'no' as const, first: 'Tjenester', last: 'Karriere' },
  { path: '/en', locale: 'en' as const, first: 'Services', last: 'Careers' },
] as const;

type ScrollMode = 'top' | 'scrolled';

async function setScroll(page: import('@playwright/test').Page, mode: ScrollMode) {
  if (mode === 'top') {
    await page.evaluate(() => window.scrollTo(0, 0));
    return;
  }
  await page.evaluate(() => {
    const target = document.body.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.max(400, target * 0.25));
  });
  await page.waitForTimeout(100);
}

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    for (const scroll of ['top', 'scrolled'] as const) {
      test(`${route.locale} nav text clears logo and controls at ${width}px (${scroll})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route.path);
        await page.locator('nav').first().waitFor({ state: 'visible' });
        await setScroll(page, scroll);

        const first = page.locator(`[data-nav-desktop-link="/tjenester"]`).first();
        await expect(first).toBeVisible();

        const lastHref = width >= 1280 ? '/karriere' : width >= 1100 ? '/om-oss' : '/blogg';
        const last = page.locator(`[data-nav-desktop-link="${lastHref}"]`).first();
        await expect(last).toBeVisible();

        const m = await measureDesktopNavGaps(page);
        expect(m, 'measurements').not.toBeNull();

        console.log(
          JSON.stringify({
            route: route.path,
            width,
            scroll,
            gapAfterLogo: m!.gapAfterLogo,
            gapBeforeControls: m!.gapBeforeControls,
          }),
        );

        expect(m!.gapAfterLogo, 'first link text must sit to the right of the logo').toBeGreaterThanOrEqual(
          -0.5,
        );
        expect(m!.gapBeforeControls, 'last link text must end before the controls').toBeGreaterThanOrEqual(
          -0.5,
        );

        const docOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(docOverflow, 'no horizontal scroll').toBeLessThanOrEqual(0);
      });
    }
  }
}