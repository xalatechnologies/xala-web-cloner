import { expect, test, type Locator, type Page } from '@playwright/test';

const CONSENT_KEY = 'gdpr-accepted';

const VIEWPORTS = [320, 390] as const;
const ROUTES = [
  { path: '/', menuLabel: 'Åpne meny', karriere: 'Karriere', kontakt: 'Kontakt' },
  { path: '/en', menuLabel: 'Open menu', karriere: 'Careers', kontakt: 'Contact' },
] as const;

async function openDrawerWithCookieBanner(page: Page, path: string, menuLabel: string) {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);

  await page.goto(path);
  await page.waitForSelector('[data-print-hidden]', { timeout: 15_000 });
  await expect(page.locator('[data-print-hidden]')).toBeVisible();

  const menu = page.getByRole('button', { name: menuLabel, exact: true });
  await menu.click();
}

/** Centre hit-test: banner must not sit above the control. */
async function expectCenterTappable(page: Page, target: Locator) {
  await expect(target).toBeVisible();

  const hit = await target.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const top = document.elementFromPoint(x, y);
    return Boolean(top && (el === top || el.contains(top)));
  });

  expect(hit, 'elementFromPoint at centre should hit the control, not the cookie banner').toBe(true);
  await target.click({ trial: true });
}

for (const { path, menuLabel, karriere, kontakt } of ROUTES) {
  for (const width of VIEWPORTS) {
    test(`drawer Karriere and ${kontakt} stay above cookie banner at ${width}px on ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await openDrawerWithCookieBanner(page, path, menuLabel);

      const drawer = page.locator('div.fixed.inset-0.lg\\:hidden').first();
      const karriereHref = path === '/en' ? '/en/karriere' : '/karriere';
      const kontaktHref = path === '/en' ? '/en/kontakt' : '/kontakt';
      const karriereLink = drawer.locator(`a[href="${karriereHref}"]`);
      const kontaktLink = drawer.locator(`a[href="${kontaktHref}"]`);

      await expectCenterTappable(page, karriereLink);
      await expectCenterTappable(page, kontaktLink);
    });
  }
}