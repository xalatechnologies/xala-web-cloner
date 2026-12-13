import { expect, test } from '@playwright/test';

const EN_HOME_TITLE = 'Xala Technologies | Custom Software and AI';
const NO_NOT_FOUND_TITLE = 'Siden finnes ikke | Xala';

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

  for (const width of [1280, 390] as const) {
    test(`legacy /search?q= switches to plain /en with English home title at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/search?q=licensing');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');

      const enLink = page.getByRole('navigation', { name: 'Language' }).getByRole('link', {
        name: 'English',
      });
      await expect(enLink).toHaveAttribute('href', '/en');
      await enLink.click();

      await expect(page).toHaveURL('/en');
      await expect(page).toHaveTitle(EN_HOME_TITLE);
      await expect(page).not.toHaveTitle(NO_NOT_FOUND_TITLE);
    });
  }
});
