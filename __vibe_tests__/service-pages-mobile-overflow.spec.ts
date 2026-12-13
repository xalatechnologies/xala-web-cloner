import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const MOBILE_VIEWPORTS = [320, 360, 375, 390] as const;
const DESKTOP_VIEWPORTS = [768, 1024, 1280, 1440] as const;
const SLUGS = Object.keys(
  JSON.parse(
    readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/service-pages.json'), 'utf8'),
  ),
);

/* Service H1s hyphenate manually (soft hyphens). none !important would hide
   those breaks and make a long compound overflow the viewport. */
const NO_HYPHENS =
  'h1:not(.service-detail-heading),h2,h3,h4,h5,h6,.heading,.page-heading:not(.service-detail-heading){hyphens:none !important;-webkit-hyphens:none !important;}';

type H1Layout = {
  scrollWidth: number;
  innerWidth: number;
  lineCount: number;
  midWordSegments: string[];
  orphanLines: string[];
};

async function measureServiceH1(page: import('@playwright/test').Page): Promise<H1Layout> {
  return page.evaluate(() => {
    const h1 = document.querySelector('header h1.page-heading');
    const root = document.documentElement;
    const innerWidth = window.innerWidth;
    const scrollWidth = root.scrollWidth;

    if (!h1) {
      return {
        scrollWidth,
        innerWidth,
        lineCount: 0,
        midWordSegments: ['missing-h1'],
        orphanLines: [],
      };
    }

    const SHY = '\u00AD';
    const midWordSegments: string[] = [];
    const lineTexts = new Map<number, string>();

    const addToLine = (top: number, chunk: string) => {
      const key = Math.round(top);
      lineTexts.set(key, (lineTexts.get(key) ?? '') + chunk);
    };

    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent || '';
      const tokens = text.split(/(\s+)/);
      let cursor = 0;

      for (const token of tokens) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          for (let i = 0; i < token.length; i += 1) {
            const charRange = document.createRange();
            charRange.setStart(node, cursor + i);
            charRange.setEnd(node, cursor + i + 1);
            const rect = charRange.getClientRects()[0];
            if (rect) addToLine(rect.top, token[i] ?? '');
          }
          cursor += token.length;
          continue;
        }

        const tokenStart = cursor;
        const segments = token.split(/([\u00AD-])/);
        let within = 0;
        for (const segment of segments) {
          if (segment === SHY || segment === '-') {
            within += segment.length;
            continue;
          }
          if (!segment) continue;

          const start = tokenStart + within;
          // The letter after a soft hyphen has a 0-width caret plus a decoy
          // rect on the previous line. The widest rect is the painted glyph.
          const tops = new Set<number>();
          for (let i = 0; i < segment.length; i += 1) {
            const charRange = document.createRange();
            charRange.setStart(node, start + i);
            charRange.setEnd(node, start + i + 1);
            const rects = [...charRange.getClientRects()];
            const rect = rects.reduce<(typeof rects)[number] | null>(
              (best, rc) => (!best || rc.width >= best.width ? rc : best),
              null,
            );
            if (!rect || rect.width <= 0) continue;
            tops.add(Math.round(rect.top));
            addToLine(rect.top, segment[i] ?? '');
          }
          if (segment.length >= 2 && tops.size > 1) {
            midWordSegments.push(segment);
          }

          within += segment.length;
        }
        cursor += token.length;
      }
    }

    const orphanLines: string[] = [];
    for (const line of lineTexts.values()) {
      const trimmed = line.replace(/\s+/g, ' ').trim();
      if (!trimmed) continue;
      if (trimmed === 's' || trimmed === 'er') orphanLines.push(trimmed);
    }

    return {
      scrollWidth,
      innerWidth,
      lineCount: lineTexts.size,
      midWordSegments,
      orphanLines,
    };
  });
}

for (const slug of SLUGS) {
  for (const prefix of ['', '/en'] as const) {
    const route = `${prefix}/tjenester/${slug}`;
    const menuLabel = prefix === '/en' ? 'Open menu' : 'Åpne meny';

    for (const width of [...MOBILE_VIEWPORTS, ...DESKTOP_VIEWPORTS]) {
      test(`service page ${route} at ${width}px: layout and H1 wrap quality`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);

        await expect(page.locator('h1.page-heading')).toBeVisible();
        await page.addStyleTag({ content: NO_HYPHENS });
        await page.waitForTimeout(250);

        const layout = await measureServiceH1(page);

        expect(layout.scrollWidth, `scrollWidth at ${width}px on ${route}`).toBe(layout.innerWidth);

        if (width < 1024) {
          const menu = page.getByRole('button', { name: menuLabel, exact: true });
          await expect(menu).toBeVisible();
          const menuBox = await menu.boundingBox();
          expect(menuBox).not.toBeNull();
          expect(menuBox!.x + menuBox!.width, `menu at ${width}px on ${route}`).toBeLessThanOrEqual(
            width + 0.5,
          );
        }

        expect(
          layout.midWordSegments,
          `mid-word H1 segments at ${width}px on ${route}`,
        ).toHaveLength(0);

        expect(
          layout.orphanLines,
          `orphan H1 line fragments at ${width}px on ${route}: ${layout.orphanLines.join(' | ')}`,
        ).toHaveLength(0);

        if (width === 320) {
          expect(
            layout.lineCount,
            `H1 line count at 320px on ${route}`,
          ).toBeLessThanOrEqual(4);
        }
      });
    }
  }
}