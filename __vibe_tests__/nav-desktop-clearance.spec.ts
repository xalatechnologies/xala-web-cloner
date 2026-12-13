import { expect, test } from '@playwright/test';
import { measureDesktopNavGaps, MIN_CLEARANCE_PX } from './nav-layout-helpers';

const WIDTHS = [
  1024, 1080, 1099, 1100, 1152, 1279, 1280, 1300, 1440, 1536, 1920,
] as const;

const ROUTES = [
  { path: '/', locale: 'no' as const, careers: 'Karriere' },
  { path: '/en', locale: 'en' as const, careers: 'Careers' },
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
  await page.waitForTimeout(150);
}

async function assertClearance(page: import('@playwright/test').Page) {
  const m = await measureDesktopNavGaps(page);
  expect(m, 'measurements').not.toBeNull();

  expect(m!.gapAfterLogo, 'first link text must sit to the right of the logo').toBeGreaterThanOrEqual(
    MIN_CLEARANCE_PX,
  );
  expect(m!.gapBeforeControls, 'last bar item must end before the controls').toBeGreaterThanOrEqual(
    MIN_CLEARANCE_PX,
  );
  expect(m!.gapLogoToFirstLinkBox, 'first link box must sit to the right of the logo').toBeGreaterThanOrEqual(
    MIN_CLEARANCE_PX,
  );

  return m;
}

async function expectCareersReachable(page: import('@playwright/test').Page, careersLabel: string) {
  const inline = page.locator('[data-nav-desktop-link="/karriere"]:visible');
  if ((await inline.count()) > 0) {
    await expect(inline.first()).toBeVisible();
    return;
  }
  const mer = page.locator('[data-nav-more-button]');
  await expect(mer).toBeVisible();
  await mer.click();
  await expect(page.locator('#nav-more-panel').getByRole('link', { name: new RegExp(careersLabel, 'i') })).toBeVisible();
  await page.keyboard.press('Escape');
}

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    for (const scroll of ['top', 'scrolled'] as const) {
      test(`${route.locale} nav text clears logo and controls at ${width}px (${scroll})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route.path);
        await page.locator('nav[data-site-header]').first().waitFor({ state: 'visible' });
        await page.waitForTimeout(200);
        await setScroll(page, scroll);

        await expect(page.locator('[data-nav-desktop-link="/tjenester"]').first()).toBeVisible();
        await expectCareersReachable(page, route.careers);

        const m = await assertClearance(page);

        console.log(
          JSON.stringify({
            route: route.path,
            width,
            scroll,
            gapAfterLogo: m!.gapAfterLogo,
            gapBeforeControls: m!.gapBeforeControls,
            hasMer: (await page.locator('[data-nav-more-button]').count()) > 0,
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
        await page.waitForTimeout(200);
        await setScroll(page, scroll);

        await expectCareersReachable(page, 'Karriere');

        const m = await assertClearance(page);
        console.log(JSON.stringify({ path, width, scroll, gapBeforeControls: m!.gapBeforeControls }));
      });
    }
  }
}