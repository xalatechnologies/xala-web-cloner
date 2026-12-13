import { expect, test } from '@playwright/test';

const LOAD_COUNT_KEY = 'pw-document-loads';
const OOPS_PATTERN = /Ops!|Noe gikk galt/;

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

/** Records Oops text via MutationObserver and rAF polling for the whole test. */
async function watchForOops(page: import('@playwright/test').Page): Promise<() => Promise<boolean>> {
  await page.addInitScript(() => {
    const pattern = /Ops!|Noe gikk galt/;
    (window as unknown as { __oopsSeen?: boolean }).__oopsSeen = false;
    const check = () => {
      const text = document.body?.innerText ?? '';
      if (pattern.test(text)) {
        (window as unknown as { __oopsSeen?: boolean }).__oopsSeen = true;
      }
    };
    check();
    const loop = () => {
      check();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    new MutationObserver(check).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  return () => page.evaluate(() => Boolean((window as unknown as { __oopsSeen?: boolean }).__oopsSeen));
}

async function staleChunkClientNav(
  page: import('@playwright/test').Page,
  chunkBody: { body: string; contentType: string }
): Promise<void> {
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
      await route.fulfill({ status: 404, ...chunkBody });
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
}

test.describe('stale lazy chunk recovery (preview build)', () => {
  test('client-side navigation: stale chunk 404 plain body, one reload, no Oops', async ({ page }) => {
    await staleChunkClientNav(page, { body: '', contentType: 'text/plain' });
  });

  test('client-side navigation: stale chunk 404 text/html body, one reload, no Oops', async ({ page }) => {
    await staleChunkClientNav(page, {
      body: '<!doctype html><title>x</title>',
      contentType: 'text/html',
    });
  });

  test('direct load with permanently missing chunk: at most two document loads, ends on Oops', async ({
    page,
  }) => {
    await installLoadCounter(page);

    await page.route('**/assets/CaserPage-*.js', async (route) => {
      await route.fulfill({ status: 404, body: 'not found', contentType: 'text/plain' });
    });

    await page.goto('/caser');

    await expect(page.getByRole('heading', { level: 1, name: 'Ops!' })).toBeVisible({
      timeout: 15_000,
    });

    const loads = await readDocumentLoadCount(page);
    expect(loads).toBeLessThanOrEqual(2);
    expect(loads).toBeGreaterThanOrEqual(1);
  });
});