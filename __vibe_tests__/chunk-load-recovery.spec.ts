import { expect, test, type Page } from '@playwright/test';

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

const OOPS_PROBE = 'xala-oops-probe';

/**
 * Oops seen on a document that then reloads must still be visible afterwards.
 * `__oopsSeen` alone resets when the next document's init script runs.
 * window.name survives that navigation, including when sessionStorage throws.
 */
async function watchForOops(page: Page): Promise<() => Promise<boolean>> {
  await page.addInitScript((probeId: string) => {
    const pattern = /Ops!|Noe gikk galt/;
    type State = { probe: string; oops: boolean };
    let state: State = { probe: probeId, oops: false };
    try {
      const parsed = JSON.parse(window.name) as State;
      if (parsed?.probe === probeId && parsed.oops) state = { probe: probeId, oops: true };
    } catch {
      state = { probe: probeId, oops: false };
    }
    const publish = () => {
      window.name = JSON.stringify(state);
      (window as unknown as { __oopsSeen?: boolean }).__oopsSeen = state.oops;
    };
    const check = () => {
      const text = document.body?.innerText ?? '';
      if (pattern.test(text)) {
        state.oops = true;
        publish();
      }
    };
    publish();
    check();
    const loop = () => {
      check();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    if (document.documentElement) {
      new MutationObserver(check).observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
  }, OOPS_PROBE);
  return () =>
    page.evaluate((probeId) => {
      try {
        const parsed = JSON.parse(window.name) as { probe?: string; oops?: boolean };
        if (parsed?.probe === probeId) return Boolean(parsed.oops);
      } catch {
        /* fall through */
      }
      return Boolean((window as unknown as { __oopsSeen?: boolean }).__oopsSeen);
    }, OOPS_PROBE);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Document starts, counted in the Node process so a reload storm is still visible. */
async function installReloadProbe(page: Page): Promise<{ loads: number }> {
  const probe = { loads: 0 };
  await page.exposeBinding('__xalaDocumentStart', () => {
    probe.loads += 1;
  });
  await page.addInitScript(() => {
    const bump = (window as unknown as { __xalaDocumentStart?: () => void }).__xalaDocumentStart;
    if (typeof bump === 'function') void bump();
  });
  return probe;
}

/** Privacy mode: the sessionStorage getter and setter throw, so getItem and setItem throw. */
async function blockSessionStorage(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const throwBlocked = () => {
      throw new DOMException('sessionStorage is blocked', 'SecurityError');
    };
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get: throwBlocked,
      set: throwBlocked,
    });
  });
}

async function failCaserChunkAlways(page: Page): Promise<void> {
  await page.route('**/assets/CaserPage-*.js', async (route) => {
    await route.fulfill({ status: 404, body: 'not found', contentType: 'text/plain' });
  });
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
    test.setTimeout(60_000);
    await installLoadCounter(page);

    await page.route('**/assets/CaserPage-*.js', async (route) => {
      await route.fulfill({ status: 404, body: 'not found', contentType: 'text/plain' });
    });

    await page.goto('/caser');

    await expect(page.getByRole('heading', { level: 1, name: 'Ops!' })).toBeVisible({
      timeout: 15_000,
    });

    expect(await readDocumentLoadCount(page)).toBeLessThanOrEqual(2);
    await sleep(15_000);
    const loads = await readDocumentLoadCount(page);
    expect(loads).toBeLessThanOrEqual(2);
    expect(loads).toBeGreaterThanOrEqual(1);
  });

  test('direct load with sessionStorage blocked does not reload', async ({ page }) => {
    test.setTimeout(60_000);
    const probe = await installReloadProbe(page);
    await blockSessionStorage(page);
    await failCaserChunkAlways(page);
    const baseline = probe.loads;
    void page.goto('/caser', { waitUntil: 'commit', timeout: 15_000 }).catch(() => {});
    await sleep(15_000);
    const reloads = Math.max(0, probe.loads - baseline - 1);
    console.log(JSON.stringify({ case: 'direct-blocked', reloads, loads: probe.loads }));
    expect(reloads, 'reloads within 15s').toBe(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Ops!' })).toBeVisible();
  });

  test('client-side navigation with sessionStorage blocked does not reload', async ({ page }) => {
    test.setTimeout(60_000);
    const probe = await installReloadProbe(page);
    await blockSessionStorage(page);
    await failCaserChunkAlways(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const caser = page.getByRole('navigation').getByRole('link', { name: 'Caser', exact: true });
    await expect(caser).toBeVisible();
    const baseline = probe.loads;
    void caser.click({ noWaitAfter: true, timeout: 15_000 }).catch(() => {});
    await sleep(15_000);
    const reloads = Math.max(0, probe.loads - baseline);
    console.log(JSON.stringify({ case: 'client-blocked', reloads, loads: probe.loads }));
    expect(reloads, 'reloads within 15s').toBe(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Ops!' })).toBeVisible();
  });

  test('Ops flash before a reload is still reported on the next document', async ({ page }) => {
    const sawOops = await watchForOops(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      const heading = document.createElement('h1');
      heading.textContent = 'Ops!';
      document.body.appendChild(heading);
    });
    await expect.poll(sawOops).toBe(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(await sawOops()).toBe(true);
  });
});
