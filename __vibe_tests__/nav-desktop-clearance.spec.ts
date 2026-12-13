import { expect, test } from '@playwright/test';
import { measureDesktopNavGaps, MIN_CLEARANCE_PX } from './nav-layout-helpers';

const WIDTHS = [
  1024, 1080, 1099, 1100, 1152, 1279, 1280, 1300, 1440, 1536, 1920,
] as const;

const ROUTES = [
  { path: '/', locale: 'no' as const },
  { path: '/en', locale: 'en' as const },
] as const;

const NO_WIDE_PATHS = ['/', '/tjenester', '/blogg'] as const;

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

function lastVisibleHref(width: number) {
  if (width >= 1280) return '/karriere';
  if (width >= 1100) return '/om-oss';
  return '/blogg';
}

async function assertClearance(page: import('@playwright/test').Page, width: number) {
  const m = await measureDesktopNavGaps(page);
  expect(m, 'measurements').not.toBeNull();

  expect(m!.gapAfterLogo, 'first link text must sit to the right of the logo').toBeGreaterThanOrEqual(
    MIN_CLEARANCE_PX,
  );
  expect(m!.gapBeforeControls, 'last link text must end before the controls').toBeGreaterThanOrEqual(
    MIN_CLEARANCE_PX,
  );
  expect(m!.gapLogoToFirstLinkBox, 'first link box must sit to the right of the logo').toBeGreaterThanOrEqual(
    MIN_CLEARANCE_PX,
  );

  return m;
}

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    for (const scroll of ['top', 'scrolled'] as const) {
      test(`${route.locale} nav text clears logo and controls at ${width}px (${scroll})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route.path);
        await page.locator('nav[data-site-header]').first().waitFor({ state: 'visible' });
        await setScroll(page, scroll);

        const first = page.locator(`[data-nav-desktop-link="/tjenester"]`).first();
        await expect(first).toBeVisible();

        const lastHref = lastVisibleHref(width);
        const last = page.locator(`[data-nav-desktop-link="${lastHref}"]`).first();
        await expect(last).toBeVisible();

        const m = await assertClearance(page, width);

        console.log(
          JSON.stringify({
            route: route.path,
            width,
            scroll,
            gapAfterLogo: m!.gapAfterLogo,
            gapBeforeControls: m!.gapBeforeControls,
          }),
        );

        const docOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(docOverflow, 'no horizontal scroll').toBeLessThanOrEqual(0);
      });
    }
  }
}

for (const path of NO_WIDE_PATHS) {
  for (const width of [1536, 1920] as const) {
    for (const scroll of ['top', 'scrolled'] as const) {
      test(`no nav clearance at ${width}px on ${path} (${scroll})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.locator('nav[data-site-header]').first().waitFor({ state: 'visible' });
        await setScroll(page, scroll);

        const karriere = page.locator('[data-nav-desktop-link="/karriere"]').first();
        await expect(karriere).toBeVisible();

        const m = await assertClearance(page, width);
        console.log(JSON.stringify({ path, width, scroll, gapBeforeControls: m!.gapBeforeControls }));
      });
    }
  }
}