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
    await page.goto('/blogg');
    const search = page.getByRole('searchbox', { name: 'Søk i artikler og sider' });
    await search.fill('altinn');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/blogg\?q=altinn/);
    await expect(page.getByText(/\d+ av \d+ artikler/)).toBeVisible();
    const articleLinks = page.locator('main ol a[href^="/blogg/"]');
    await expect(articleLinks.first()).toBeVisible();
    expect(await articleLinks.count()).toBeGreaterThan(0);
  });

  test('language switcher on /en/search points NO to /blogg', async ({ page }) => {
    await page.goto('/en/search');
    await expect(
      page.getByRole('navigation', { name: 'Language' }).getByRole('link', { name: 'Norsk' }),
    ).toHaveAttribute('href', '/blogg');
  });
});
