import { expect, test } from '@playwright/test';
import { measureDesktopNavGaps, MIN_CLEARANCE_PX } from './nav-layout-helpers';

const ROUTES = ['/', '/en'] as const;

function sweepWidths(): number[] {
  const widths = new Set<number>();
  for (let w = 1024; w <= 1300; w += 20) widths.add(w);
  for (const w of [1099, 1100, 1132]) widths.add(w);
  return [...widths].sort((a, b) => a - b);
}

for (const path of ROUTES) {
  for (const width of sweepWidths()) {
    test(`${path} clearance sweep at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.locator('nav[data-site-header]').first().waitFor({ state: 'visible' });
      await page.waitForTimeout(250);

      const m = await measureDesktopNavGaps(page);
      expect(m, 'measurements').not.toBeNull();
      expect(m!.gapBeforeControls).toBeGreaterThanOrEqual(MIN_CLEARANCE_PX);
      expect(m!.gapAfterLogo).toBeGreaterThanOrEqual(MIN_CLEARANCE_PX);
    });
  }
}