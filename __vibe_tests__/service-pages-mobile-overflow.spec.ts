import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const VIEWPORTS = [320, 360, 375, 390] as const;
const SLUGS = Object.keys(
  JSON.parse(
    readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/service-pages.json'), 'utf8'),
  ),
);

const NO_HYPHENS =
  'h1,h2,h3,h4,h5,h6,.heading,.page-heading{hyphens:none !important;-webkit-hyphens:none !important;}';

for (const slug of SLUGS) {
  for (const prefix of ['', '/en'] as const) {
    const route = `${prefix}/tjenester/${slug}`;
    const menuLabel = prefix === '/en' ? 'Open menu' : 'Åpne meny';

    for (const width of VIEWPORTS) {
      test(`service page ${route} has no horizontal overflow at ${width}px without hyphenation`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);

        await expect(page.locator('h1.page-heading')).toBeVisible();

        await page.addStyleTag({ content: NO_HYPHENS });
        await page.waitForTimeout(250);

        const measured = await page.evaluate(() => {
          const root = document.documentElement;
          return {
            scrollWidth: root.scrollWidth,
            innerWidth: window.innerWidth,
          };
        });

        expect(
          measured.scrollWidth,
          `document scrollWidth at ${width}px on ${route}`,
        ).toBe(measured.innerWidth);

        const menu = page.getByRole('button', { name: menuLabel, exact: true });
        await expect(menu).toBeVisible();

        const menuBox = await menu.boundingBox();
        expect(menuBox).not.toBeNull();
        expect(
          menuBox!.x + menuBox!.width,
          `menu button right edge at ${width}px on ${route}`,
        ).toBeLessThanOrEqual(width + 0.5);
      });
    }
  }
}