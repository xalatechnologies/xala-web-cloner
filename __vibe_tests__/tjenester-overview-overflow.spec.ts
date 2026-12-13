import { expect, test } from '@playwright/test';

/**
 * Playwright's Chromium ships a Norwegian hyphenation dictionary, so
 * `hyphens: auto` on headings hides the mobile overflow. Chrome without that
 * dictionary does not. Forcing manual hyphenation on headings reproduces that
 * browser: only soft hyphens (and spaces) may break a title.
 */
const NO_DICTIONARY =
  'h1,h2,h3,h4,h5,h6{hyphens:manual !important;-webkit-hyphens:manual !important;}';

const NO_LINKS = [
  'Saksbehandlingsplattform Les mer',
  'SaaS-applikasjonsutvikling Les mer',
  'Systemintegrasjon Les mer',
  'Modernisering av fagsystemer Les mer',
  'Automatisering og AI Les mer',
  'Forvaltning, drift og sikkerhet Les mer',
] as const;

const EN_LINKS = [
  'Case management platform Read more',
  'SaaS application development Read more',
  'System integration Read more',
  'Legacy system modernisation Read more',
  'Automation and AI Read more',
  'Operations, support and security Read more',
] as const;

async function openThemed(
  page: import('@playwright/test').Page,
  theme: 'light' | 'dark',
  path: string,
  width: number,
) {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript((value) => {
    localStorage.setItem('theme', value);
    localStorage.setItem('gdpr-accepted', 'essential-only');
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(value);
  }, theme);
  await page.goto(path, { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${theme}\\b`));
  await page.locator('#tjenester-oversikt').waitFor();
}

test.describe('tjenester overview overflow without a hyphenation dictionary', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [320, 375, 390] as const) {
      for (const route of ['/tjenester', '/en/tjenester'] as const) {
        test(`${route} at ${width}px ${theme}: document and cards fit`, async ({ page }) => {
          await openThemed(page, theme, route, width);
          await page.addStyleTag({ content: NO_DICTIONARY });

          const box = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          expect(
            box.scrollWidth,
            `scrollWidth ${box.scrollWidth} vs innerWidth ${box.innerWidth}`,
          ).toBe(box.innerWidth);

          const cards = page.locator('section[aria-labelledby="tjenester-oversikt"] > ul > li');
          await expect(cards).toHaveCount(6);
          const rights = await cards.evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().right),
          );
          for (const right of rights) {
            expect(right).toBeLessThanOrEqual(width + 0.5);
          }
        });
      }
    }
  }
});

test.describe('tjenester card titles hyphenate only at soft hyphens', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [768, 1024, 1280] as const) {
      test(`/tjenester titles at ${width}px ${theme}`, async ({ page }) => {
        await openThemed(page, theme, '/tjenester', width);
        const titles = page.locator('section[aria-labelledby="tjenester-oversikt"] ul h3');
        await expect(titles).toHaveCount(6);

        const report = await titles.evaluateAll((nodes) => {
          const SHY = '\u00AD';
          return nodes.map((el) => {
            const chars: { ch: string; top: number | null; width: number }[] = [];
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            let node: Node | null;
            while ((node = walker.nextNode())) {
              const text = node.textContent || '';
              for (let i = 0; i < text.length; i += 1) {
                const range = document.createRange();
                range.setStart(node, i);
                range.setEnd(node, i + 1);
                const rect = range.getClientRects()[0];
                chars.push({
              ch: text[i] ?? '',
              top: rect ? Math.round(rect.top) : null,
              width: rect ? rect.width : 0,
            });
              }
            }
            const bad: { prev: string; next: string }[] = [];
            let prevTop: number | null = null;
            for (let i = 0; i < chars.length; i += 1) {
              const top = chars[i]?.top ?? null;
              if (top == null) continue;
              if (prevTop != null && top > prevTop + 1) {
                const prev = chars[i - 1];
                const prevCh = prev?.ch ?? '';
                const visibleHyphen =
                  (prevCh === SHY || prevCh === '-') && (prev?.width ?? 0) > 0.4;
                if (!visibleHyphen && !/\s/.test(prevCh)) bad.push({ prev: prevCh, next: chars[i]?.ch ?? '' });
              }
              prevTop = top;
            }
            return {
              label: el.getAttribute('aria-label'),
              hyphens: getComputedStyle(el).hyphens,
              bad,
            };
          });
        });

        for (const title of report) {
          expect(title.hyphens, title.label ?? 'title').toBe('manual');
          expect(title.bad, `${title.label}: ${JSON.stringify(title.bad)}`).toEqual([]);
        }
      });
    }
  }
});

test.describe('tjenester card link names', () => {
  test('Norwegian names are the title and Les mer', async ({ page }) => {
    await openThemed(page, 'light', '/tjenester', 1280);
    for (const name of NO_LINKS) {
      const link = page.getByRole('link', { name, exact: true });
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', expect.stringMatching(/^\/tjenester\/.+/));
    }
  });

  test('English names are the title and Read more, under /en', async ({ page }) => {
    await openThemed(page, 'light', '/en/tjenester', 1280);
    for (const name of EN_LINKS) {
      const link = page.getByRole('link', { name, exact: true });
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', expect.stringMatching(/^\/en\/tjenester\/.+/));
    }
  });
});
