import { test, expect } from '@playwright/test';

const WIDTHS = [320, 1024, 1152, 1280] as const;

function edges(box: { x: number; width: number }) {
  return { left: box.x, right: box.x + box.width };
}

function noHorizontalOverlap(
  a: { x: number; width: number },
  b: { x: number; width: number },
  minGap = 0,
) {
  const ea = edges(a);
  const eb = edges(b);
  return ea.right + minGap <= eb.left || eb.right + minGap <= ea.left;
}

test.describe('/en header nav layout (no EN nav search, XWEB-226)', () => {
  for (const width of WIDTHS) {
    test(`logo, nav links and controls do not overlap at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/en');
      await page.locator('nav').first().waitFor({ state: 'visible' });

      const row = page.locator('nav .max-w-\\[1440px\\] > .flex.min-w-0.items-center.justify-between').first();
      const logo = row.locator('> a').first();
      const centerNav = row.locator('> .hidden.lg\\:flex').first();
      const controls = row.locator('> .flex.shrink-0.items-center').last();

      const logoBox = await logo.boundingBox();
      const centerBox = await centerNav.boundingBox();
      const controlsBox = await controls.boundingBox();

      expect(logoBox, 'logo box').toBeTruthy();
      expect(centerBox, 'center nav box').toBeTruthy();
      expect(controlsBox, 'controls box').toBeTruthy();

      const report = {
        width,
        logo: { ...logoBox!, ...edges(logoBox!) },
        centerNav: { ...centerBox!, ...edges(centerBox!) },
        controls: { ...controlsBox!, ...edges(controlsBox!) },
      };
      console.log(JSON.stringify(report, null, 2));

      const controlsRight = controlsBox!.x + controlsBox!.width;
      expect(controlsRight, 'controls must not overflow the viewport').toBeLessThanOrEqual(width + 0.5);

      if (width >= 1024) {
        expect(centerBox, 'center nav box at lg+').toBeTruthy();
        expect(noHorizontalOverlap(logoBox!, centerBox!, 0)).toBe(true);
        expect(noHorizontalOverlap(centerBox!, controlsBox!, 0)).toBe(true);
        const blog = page.getByRole('link', { name: /Blog \(in Norwegian\)/i }).first();
        await expect(blog).toBeVisible();
      } else {
        expect(noHorizontalOverlap(logoBox!, controlsBox!, 0)).toBe(true);
      }

      const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(docOverflow, `document horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    });
  }
});