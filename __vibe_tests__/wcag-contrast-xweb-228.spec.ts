import { expect, test } from '@playwright/test';
import {
  paintedFieldBorderContrast,
  paintedFocusRingContrast,
  paintedTextContrast,
} from './helpers/painted-contrast';

const CONSENT_KEY = 'gdpr-accepted';

async function gotoThemed(page: import('@playwright/test').Page, theme: 'light' | 'dark', path: string) {
  await page.goto('about:blank');
  await page.evaluate((t) => {
    try {
      localStorage.setItem('theme', t);
    } catch {
      /* private */
    }
  }, theme);
  await page.goto(path, { waitUntil: 'networkidle' });
}

test.describe('XWEB-228 contrast regressions (pixel-sampled)', () => {
  test('privacy cookies link in dark mode', async ({ page }) => {
    await gotoThemed(page, 'dark', '/privacy');
    const link = page.getByRole('link', { name: 'informasjonskapsler' }).first();
    await expect(link).toBeVisible();
    expect(await paintedTextContrast(page, link)).toBeGreaterThanOrEqual(4.5);
  });

  test('kontakt field borders meet non-text contrast inside and outside', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await gotoThemed(page, theme, '/kontakt');
      const name = page.getByLabel('Navn', { exact: false }).first();
      const message = page.getByLabel('Melding', { exact: false });
      await expect(name).toBeVisible();

      const nameBorder = await paintedFieldBorderContrast(page, name);
      expect(nameBorder.interior).toBeGreaterThanOrEqual(3);
      expect(nameBorder.exterior).toBeGreaterThanOrEqual(3);

      const areaBorder = await paintedFieldBorderContrast(page, message);
      expect(areaBorder.interior).toBeGreaterThanOrEqual(3);
      expect(areaBorder.exterior).toBeGreaterThanOrEqual(3);
    }
  });

  test('navbar logo focus ring contrast in light mode', async ({ page }) => {
    await gotoThemed(page, 'light', '/');
    const link = page.locator('nav').getByRole('link', { name: 'Xala Technologies', exact: true });
    await expect(link).toBeVisible();
    expect(await paintedFocusRingContrast(page, link)).toBeGreaterThanOrEqual(3);
  });

  test('case study sidebar label contrast', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await gotoThemed(page, theme, '/caser/altinn');
      const heading = page.locator('aside p').first();
      await expect(heading).toBeVisible();
      expect(await paintedTextContrast(page, heading)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('tjenester 03 numeral and caser badge in dark', async ({ page }) => {
    await gotoThemed(page, 'dark', '/tjenester');
    const step = page.locator('#hub-case').locator('xpath=preceding-sibling::p[1]');
    await expect(step).toHaveText('03');
    expect(await paintedTextContrast(page, step)).toBeGreaterThanOrEqual(4.5);

    await page.goto('/caser', { waitUntil: 'networkidle' });
    const badge = page.locator('span').filter({ hasText: /komplett case/i }).first();
    await expect(badge).toBeVisible();
    expect(await paintedTextContrast(page, badge)).toBeGreaterThanOrEqual(4.5);
  });

  test('kontakt validation error text in dark', async ({ page }) => {
    await gotoThemed(page, 'dark', '/kontakt');
    await page.getByRole('button', { name: /send/i }).click();
    const error = page.locator('[id$="-form-item-message"]').first();
    await expect(error).toBeVisible();
    expect(await paintedTextContrast(page, error)).toBeGreaterThanOrEqual(4.5);
  });

  test('cookie banner essential-only button border (XWEB-233)', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.goto('about:blank');
      await page.evaluate(
        ({ consentKey, t }) => {
          try {
            localStorage.removeItem(consentKey);
            localStorage.setItem('theme', t);
          } catch {
            /* private */
          }
        },
        { consentKey: CONSENT_KEY, t: theme },
      );
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-print-hidden]', { timeout: 15_000 });

      const decline = page
        .locator('[data-print-hidden]')
        .getByRole('button', { name: /kun nødvendige|essential only/i });
      await expect(decline).toBeVisible();
      const border = await paintedFieldBorderContrast(page, decline);
      expect(border.interior).toBeGreaterThanOrEqual(3);
      expect(border.exterior).toBeGreaterThanOrEqual(3);
    }
  });

  test('caser sector count badge text (XWEB-228)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    for (const theme of ['light', 'dark'] as const) {
      await gotoThemed(page, theme, '/caser');
      const allSectors = page.getByRole('button', { name: /alle sektorer/i }).first();
      await expect(allSectors).toBeVisible();

      const activeCount = allSectors.locator('span').last();
      expect(await paintedTextContrast(page, activeCount)).toBeGreaterThanOrEqual(4.5);

      const sectorRow = page
        .getByRole('button')
        .filter({ has: page.locator('span.rounded-full') })
        .first();
      await sectorRow.click();
      const inactiveAllCount = allSectors.locator('span').last();
      expect(await paintedTextContrast(page, inactiveAllCount)).toBeGreaterThanOrEqual(4.5);

      const selectedCount = sectorRow.locator('span').last();
      expect(await paintedTextContrast(page, selectedCount)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
