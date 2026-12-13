import { expect, test } from '@playwright/test';

const MAX_FINE_TOC_LINK = 44;
const DIGDIR_POST = '/blogg/digdir-arkitekturprinsipper-i-praksis-for-kommunen';

async function expectFinePointer(page: import('@playwright/test').Page) {
  const matches = await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches);
  expect(matches, 'Playwright context should emulate fine pointer').toBe(false);
}

test('TOC rows stay compact and digdir sticky nav fits a 680px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  const response = await page.goto(DIGDIR_POST);
  expect(response?.status()).toBe(200);
  await expectFinePointer(page);

  const tocNav = page.locator('aside[aria-label="Artikkelinfo"] nav[data-article-toc]');
  await expect(tocNav).toBeVisible();

  const tocLinks = tocNav.locator('a');
  const linkCount = await tocLinks.count();
  expect(linkCount, 'digdir article TOC entry count').toBe(12);

  const tocHeights: number[] = [];
  for (let i = 0; i < linkCount; i += 1) {
    const metrics = await tocLinks.nth(i).evaluate((el) => {
      const minHeight = parseFloat(getComputedStyle(el).minHeight);
      const height = el.getBoundingClientRect().height;
      return {
        minHeight: Number.isFinite(minHeight) ? minHeight : 0,
        height,
      };
    });
    tocHeights.push(metrics.height);
    expect(metrics.minHeight, `fine-pointer TOC link ${i + 1} min-height`).toBeLessThan(
      MAX_FINE_TOC_LINK,
    );
  }

  const shortestLink = Math.min(...tocHeights);
  expect(shortestLink, 'at least one compact (single-line) TOC row').toBeLessThan(MAX_FINE_TOC_LINK);

  const navBox = await tocNav.boundingBox();
  expect(navBox, 'TOC nav should have a layout box').not.toBeNull();
  expect(navBox!.height, 'fine-pointer TOC nav total height').toBeLessThan(12 * MAX_FINE_TOC_LINK);

  const fit = await page.evaluate(() => {
    const nav = document.querySelector('aside[aria-label="Artikkelinfo"] nav[data-article-toc]');
    if (!nav) return null;

    const stickyHost = nav.parentElement;
    const stickyTop = stickyHost ? parseFloat(getComputedStyle(stickyHost).top) : 112;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    for (let y = 0; y <= maxScroll; y += 25) {
      window.scrollTo(0, y);
      const rect = nav.getBoundingClientRect();
      if (Math.abs(rect.top - stickyTop) <= 1.5) {
        return { top: rect.top, bottom: rect.bottom, innerHeight: window.innerHeight };
      }
    }

    window.scrollTo(0, Math.floor(maxScroll / 2));
    const rect = nav.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom, innerHeight: window.innerHeight };
  });
  expect(fit, 'sticky TOC nav should be measurable').not.toBeNull();
  expect(fit!.bottom, 'sticky TOC should not clip below the viewport').toBeLessThanOrEqual(
    fit!.innerHeight + 0.5,
  );
});