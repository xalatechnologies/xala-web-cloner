import { expect, test } from '@playwright/test';

const LOAD_COUNT_KEY = 'pw-document-loads';

async function installLoadCounter(page: import('@playwright/test').Page): Promise<void> {
  await page.addInitScript((key) => {
    if ((window as unknown as { __loadCounterHooked?: boolean }).__loadCounterHooked) return;
    (window as unknown as { __loadCounterHooked?: boolean }).__loadCounterHooked = true;
    window.addEventListener(
      'load',
      () => {
        const n = Number(sessionStorage.getItem(key) || '0');
        sessionStorage.setItem(key, String(n + 1));
      },
      true
    );
  }, LOAD_COUNT_KEY);
}

async function readDocumentLoadCount(page: import('@playwright/test').Page): Promise<number> {
  return Number(await page.evaluate((key) => sessionStorage.getItem(key) || '0', LOAD_COUNT_KEY));
}

/** Observes the whole document for the route error copy for the rest of the test. */
async function watchForOops(page: import('@playwright/test').Page): Promise<() => Promise<boolean>> {
  await page.evaluate(() => {
    (window as unknown as { __oopsSeen?: boolean }).__oopsSeen = false;
    const mark = () => {
      const text = document.body?.innerText ?? '';
      if (/Ops!|Noe gikk galt/.test(text)) {
        (window as unknown as { __oopsSeen?: boolean }).__oopsSeen = true;
      }
    };
    mark();
    new MutationObserver(mark).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  return () => page.evaluate(() => Boolean((window as unknown as { __oopsSeen?: boolean }).__oopsSeen));
}

test.describe('stale lazy chunk recovery (preview build)', () => {
  test('client-side navigation: one extra document load, no Oops', async ({ page }) => {
    let failCaserChunkOnce = true;
    let simulateStaleChunk = false;

    await installLoadCounter(page);
    const sawOops = await watchForOops(page);

    await page.route('**/assets/*.js', async (route) => {
      const url = route.request().url();
      if (
        simulateStaleChunk &&
        failCaserChunkOnce &&
        /\/assets\/CaserPage-[^/]+\.js$/.test(url)
      ) {
        failCaserChunkOnce = false;
        await route.fulfill({ status: 404, body: 'not found', contentType: 'text/plain' });
        return;
      }
      await route.continue();
    });

    await page.goto('/');
    simulateStaleChunk = true;
    const loadsAfterHome = await readDocumentLoadCount(page);

    await page.getByRole('navigation').getByRole('link', { name: 'Caser', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1, name: /Hva vi har levert/i })).toBeVisible({
      timeout: 20_000,
    });

    expect(await readDocumentLoadCount(page)).toBe(loadsAfterHome + 1);
    expect(await sawOops()).toBe(false);
  });

  test('permanent missing chunk after reload window: shows Oops once, no reload loop', async ({ page }) => {
    await installLoadCounter(page);

    await page.route('**/assets/CaserPage-*.js', async (route) => {
      await route.fulfill({ status: 404, body: 'not found', contentType: 'text/plain' });
    });

    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.setItem('xala-chunk-reloaded', String(Date.now()));
    });
    const loadsAfterHome = await readDocumentLoadCount(page);

    await page.getByRole('navigation').getByRole('link', { name: 'Caser', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Ops!' })).toBeVisible({ timeout: 15_000 });
    expect(await readDocumentLoadCount(page)).toBe(loadsAfterHome);
  });
});