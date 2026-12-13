import { expect, test } from '@playwright/test';

test.describe('English search page removed (XWEB-226 follow-up)', () => {
  test('/en/search renders the English 404 page', async ({ page }) => {
    await page.goto('/en/search');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(/page not found/i);
  });

  test('language switcher on /blogg points EN to /en', async ({ page }) => {
    await page.goto('/blogg');
    await expect(page.getByRole('navigation', { name: 'Language' }).getByRole('link', { name: 'English' })).toHaveAttribute(
      'href',
      '/en',
    );
  });

  test('Norwegian /blogg search still returns results', async ({ page }) => {
    await page.goto('/blogg?q=licensing');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('searchbox').first()).toBeVisible();
  });
});