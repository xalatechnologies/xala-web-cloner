import { test, expect } from '@playwright/test';
import { measureDesktopNavGaps, MIN_CLEARANCE_PX } from './nav-layout-helpers';

const WIDTHS = [
  320, 1024, 1080, 1099, 1100, 1152, 1279, 1280, 1300, 1440, 1536, 1920,
] as const;

function noHorizontalOverlap(
  a: { x: number; width: number },
  b: { x: number; width: number },
  minGap = 0,
) {
  const aRight = a.x + a.width;
  const bRight = b.x + b.width;
  return aRight + minGap <= b.x || bRight + minGap <= a.x;
}

test.describe('/en header nav layout (no EN nav search, XWEB-226)', () => {
  for (const width of WIDTHS) {
    test(`logo, nav link text and controls do not overlap at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/en');
      await page.locator('nav[data-site-header]').first().waitFor({ state: 'visible' });

      const logo = page.locator('nav[data-site-header] a[aria-label="Xala Technologies"] img').first();
      const controls = page.locator('[data-testid="nav-controls"]').first();

      const logoBox = await logo.boundingBox();
      const controlsBox = await controls.boundingBox();

      expect(logoBox, 'logo box').toBeTruthy();
      expect(controlsBox, 'controls box').toBeTruthy();

      const controlsRight = controlsBox!.x + controlsBox!.width;
      expect(controlsRight, 'controls must not overflow the viewport').toBeLessThanOrEqual(width + 0.5);

      if (width >= 1024) {
        const gaps = await measureDesktopNavGaps(page);
        expect(gaps, 'desktop link text measurements').not.toBeNull();
        console.log(JSON.stringify({ width, ...gaps }, null, 2));
        expect(gaps!.gapAfterLogo).toBeGreaterThanOrEqual(MIN_CLEARANCE_PX);
        expect(gaps!.gapBeforeControls).toBeGreaterThanOrEqual(MIN_CLEARANCE_PX);
        expect(gaps!.gapLogoToFirstLinkBox).toBeGreaterThanOrEqual(MIN_CLEARANCE_PX);

        const blog = page.getByRole('link', { name: /Blog \(in Norwegian\)/i }).first();
        await expect(blog).toBeVisible();
      } else {
        expect(noHorizontalOverlap(logoBox!, controlsBox!, MIN_CLEARANCE_PX)).toBe(true);
      }

      const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(docOverflow, `document horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    });
  }
});