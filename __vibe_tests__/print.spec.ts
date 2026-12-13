import { expect, test } from '@playwright/test';

const CONSENT_KEY = 'gdpr-accepted';

const ROUTES = [
  { path: '/', label: 'homepage' },
  { path: '/en', label: 'English homepage' },
  { path: '/blogg/ki-pa-gamle-vaner-holder-ikke', label: 'blog post' },
  { path: '/kontakt', label: 'kontakt' },
] as const;

function isWhite(rgb: string): boolean {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return false;
  const [, r, g, b] = match.map(Number);
  return r >= 250 && g >= 250 && b >= 250;
}

async function expectPrintLayout(page: import('@playwright/test').Page) {
  await page.emulateMedia({ media: 'print' });

  const snapshot = await page.evaluate(() => {
    const bodyStyle = getComputedStyle(document.body);
    const htmlStyle = getComputedStyle(document.documentElement);

    const banner = document.querySelector('[data-print-hidden]');
    const bannerStyle = banner ? getComputedStyle(banner) : null;

    const fixedBottom = Array.from(document.querySelectorAll('.fixed.bottom-0')).map((el) => ({
      hidden: getComputedStyle(el).display === 'none',
      text: (el.textContent || '').trim().slice(0, 40),
    }));

    return {
      bodyBg: bodyStyle.backgroundColor,
      htmlBg: htmlStyle.backgroundColor,
      bannerDisplay: bannerStyle?.display ?? 'missing',
      fixedBottom,
    };
  });

  expect(isWhite(snapshot.bodyBg), `body background is ${snapshot.bodyBg}, expected white`).toBe(
    true,
  );
  expect(isWhite(snapshot.htmlBg), `html background is ${snapshot.htmlBg}, expected white`).toBe(
    true,
  );
  expect(snapshot.bannerDisplay, 'cookie banner should be hidden in print').toBe('none');

  for (const node of snapshot.fixedBottom) {
    expect(node.hidden, `fixed bottom overlay still visible: «${node.text}»`).toBe(true);
  }
}

for (const { path, label } of ROUTES) {
  test(`${label} hides cookie banner and prints on white (${path})`, async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.removeItem(key);
    }, CONSENT_KEY);

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);

    // Banner mounts after a short delay when consent is unset.
    await page.waitForSelector('[data-print-hidden]', { timeout: 5000 });
    await expect(page.locator('[data-print-hidden]')).toBeVisible();

    await expectPrintLayout(page);
  });
}

test('dark theme still prints on white background (/)', async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);

  await page.goto('/');
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
  });
  await page.waitForSelector('[data-print-hidden]', { timeout: 5000 });

  await expectPrintLayout(page);
});