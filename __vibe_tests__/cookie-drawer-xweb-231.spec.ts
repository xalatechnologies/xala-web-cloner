import { expect, test, type Locator, type Page } from '@playwright/test';

const CONSENT_KEY = 'gdpr-accepted';

const VIEWPORTS = [
  { width: 320, height: 800 },
  { width: 390, height: 800 },
  { width: 390, height: 667 },
] as const;

const ROUTES = [
  {
    path: '/',
    menuLabel: 'Åpne meny',
    closeLabel: 'Lukk meny',
    declineLabel: /kun nødvendige/i,
    acceptLabel: /godta alle/i,
    kontaktHref: '/kontakt',
  },
  {
    path: '/en',
    menuLabel: 'Open menu',
    closeLabel: 'Close menu',
    declineLabel: /essential only/i,
    acceptLabel: /accept all/i,
    kontaktHref: '/en/kontakt',
  },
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
  await target.scrollIntoViewIfNeeded();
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

async function expectFullyInViewport(page: Page, target: Locator) {
  const box = await target.boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(box!.y, 'control should not clip above the viewport').toBeGreaterThanOrEqual(0);
  expect(
    box!.y + box!.height,
    'control should not clip below the viewport',
  ).toBeLessThanOrEqual(viewport!.height + 0.5);
}

for (const { path, menuLabel, closeLabel, declineLabel, acceptLabel, kontaktHref } of ROUTES) {
  for (const { width, height } of VIEWPORTS) {
    test(`drawer links and CTA stay tappable with cookie banner at ${width}x${height} on ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openDrawerWithCookieBanner(page, path, menuLabel);

      const drawer = page.locator('div.fixed.inset-0.lg\\:hidden').first();
      const drawerLinks = drawer.locator('a[href]');
      const linkCount = await drawerLinks.count();
      expect(linkCount, 'drawer should list every nav item plus the contact CTA').toBeGreaterThanOrEqual(7);

      for (let i = 0; i < linkCount; i += 1) {
        await expectCenterTappable(page, drawerLinks.nth(i));
      }

      if (width === 390 && height === 667 && path === '/') {
        const kontaktCta = drawer.locator(`a[href="${kontaktHref}"]`);
        await expectFullyInViewport(page, kontaktCta);
      }

      await page.getByRole('button', { name: closeLabel, exact: true }).click();
      await expect(drawer).toBeHidden();

      const banner = page.locator('[data-print-hidden]');
      await expect(banner).toBeVisible();
      const decline = banner.getByRole('button', { name: declineLabel });
      const accept = banner.getByRole('button', { name: acceptLabel });
      await expectCenterTappable(page, decline);
      await expectCenterTappable(page, accept);
    });
  }
}
