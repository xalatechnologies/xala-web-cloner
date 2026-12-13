import { expect, test } from '@playwright/test';

/**
 * When a lazy route chunk fails once (stale deploy), lazyRoute + chunk-reload
 * hard-reload the document once. Visitors must not land on «Ops! Noe gikk galt».
 */
test('recovers from one failed lazy chunk load without the error boundary', async ({ page }) => {
  let failChunkOnce = true;

  await page.route('**/assets/*.js', async (route) => {
    const name = route.request().url();
    const isLazyRouteChunk =
      /\/assets\/[A-Za-z]+Page-/.test(name) ||
      /\/assets\/NotFound-/.test(name) ||
      /\/assets\/Index-/.test(name);

    if (failChunkOnce && isLazyRouteChunk) {
      failChunkOnce = false;
      await route.abort('failed');
      return;
    }
    await route.continue();
  });

  await page.goto('/');
  await page.goto('/caser');

  await expect(page.getByRole('heading', { level: 1, name: /Hva vi har levert/i })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByText(/Ops!/)).not.toBeVisible();
  await expect(page.getByText(/Noe gikk galt/)).not.toBeVisible();
});