import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const MOBILE_VIEWPORTS = [320, 360, 375, 390] as const;
const EXTRA_VIEWPORTS = [768, 1280] as const;
const SLUGS = Object.keys(
  JSON.parse(
    readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/service-pages.json'), 'utf8'),
  ),
);

/** Disables automatic hyphenation so overflow must be solved by layout/soft hyphens. */
const NO_HYPHENS =
  'h1,h2,h3,h4,h5,h6,.heading,.page-heading{hyphens:none !important;-webkit-hyphens:none !important;}';

/** Words split across lines except at soft hyphen or ASCII hyphen. */
async function h1MidWordBreaks(page: import('@playwright/test').Page): Promise<string[]> {
  return page.evaluate(() => {
    const h1 = document.querySelector('header h1.page-heading');
    if (!h1) return [];

    const breaks: string[] = [];
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    let node: Node | null;

    while ((node = walker.nextNode())) {
      const text = node.textContent || '';
      const tokens = text.split(/(\s+)/);
      let cursor = 0;
      for (const token of tokens) {
        if (!token || /^\s+$/.test(token)) {
          cursor += token.length;
          continue;
        }

        const tokenStart = cursor;
        const segments = token.split(/([\u00AD-])/);
        let within = 0;
        for (const segment of segments) {
          if (segment === '\u00AD' || segment === '-') {
            within += segment.length;
            continue;
          }
          if (segment.length < 2) {
            within += segment.length;
            continue;
          }

          const start = tokenStart + within;
          const wordRange = document.createRange();
          wordRange.setStart(node, start);
          wordRange.setEnd(node, start + segment.length);
          const tops = new Set(
            Array.from(wordRange.getClientRects()).map((rect) => Math.round(rect.top)),
          );
          if (tops.size > 1) breaks.push(segment);

          within += segment.length;
        }
        cursor += token.length;
      }
    }

    return breaks;
  });
}

for (const slug of SLUGS) {
  for (const prefix of ['', '/en'] as const) {
    const route = `${prefix}/tjenester/${slug}`;
    const menuLabel = prefix === '/en' ? 'Open menu' : 'Åpne meny';
    const isNo = prefix === '';

    for (const width of [...MOBILE_VIEWPORTS, ...EXTRA_VIEWPORTS]) {
      test(`service page ${route} at ${width}px: no overflow, menu on-screen, clean H1 wraps`, async ({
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

        if (width < 1024) {
          const menu = page.getByRole('button', { name: menuLabel, exact: true });
          await expect(menu).toBeVisible();

          const menuBox = await menu.boundingBox();
          expect(menuBox).not.toBeNull();
          expect(
            menuBox!.x + menuBox!.width,
            `menu button right edge at ${width}px on ${route}`,
          ).toBeLessThanOrEqual(width + 0.5);
        }

        if (isNo) {
          const breaks = await h1MidWordBreaks(page);
          expect(
            breaks,
            `H1 must not break mid-word without hyphen at ${width}px on ${route}: ${breaks.join(', ')}`,
          ).toHaveLength(0);
        }
      });
    }
  }
}