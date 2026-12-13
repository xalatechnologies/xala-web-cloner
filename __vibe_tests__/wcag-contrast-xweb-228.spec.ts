import { expect, test } from '@playwright/test';
import {
  paintedFieldBorderContrast,
  paintedFocusRingContrast,
  paintedTextContrast,
} from './helpers/painted-contrast';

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

  test('tjenester proof numeral and caser badge in dark', async ({ page }) => {
    await gotoThemed(page, 'dark', '/tjenester');
    // The numbered hub sections (the old "03") are gone. The proof strip is the
    // numeral on /tjenester now; it has to stay readable in dark mode.
    const numeral = page.locator('dl').filter({ hasText: 'kundecaser' }).locator('dd').first();
    await expect(numeral).toBeVisible();
    await expect(numeral).toHaveText(/^\d+$/);
    expect(await paintedTextContrast(page, numeral)).toBeGreaterThanOrEqual(4.5);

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
});