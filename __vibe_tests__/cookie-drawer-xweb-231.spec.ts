import { expect, test, type Locator, type Page } from '@playwright/test';

const CONSENT_KEY = 'gdpr-accepted';

const VIEWPORTS = [
  { width: 320, height: 800 },
  { width: 390, height: 800 },
  { width: 390, height: 667 },
  { width: 375, height: 568 },
] as const;

const COMPACT_LAYOUTS = new Set(
  VIEWPORTS.filter(
    (v) => (v.width === 390 && v.height === 667) || (v.width === 375 && v.height === 568),
  ).map((v) => `${v.width}x${v.height}`),
);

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

function headerMenuButton(page: Page, label: string) {
  return page.locator('[data-site-header]').getByRole('button', { name: label, exact: true });
}

function mobileDrawer(page: Page) {
  return page.getByTestId('nav-drawer');
}

/** #298 hides the header toggle while open; use the in-drawer close when present. */
async function closeMobileDrawer(page: Page, closeLabel: string) {
  const inDrawerClose = page.getByTestId('nav-drawer-close');
  if ((await inDrawerClose.count()) > 0) {
    await inDrawerClose.click();
    return;
  }
  await headerMenuButton(page, closeLabel).click();
}

async function openDrawerWithCookieBanner(page: Page, path: string, menuLabel: string) {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);

  await page.goto(path);
  await page.waitForSelector('[data-print-hidden]', { timeout: 15_000 });
  await expect(page.locator('[data-print-hidden]')).toBeVisible();

  await headerMenuButton(page, menuLabel).click();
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

      const drawer = mobileDrawer(page);
      await expect(drawer).toBeVisible();

      const navScroll = page.getByTestId('nav-drawer-scroll');
      const navLinks = navScroll.locator('a[href]');
      const contactCta = drawer.locator(`a[href="${kontaktHref}"]`);

      const navCount = await navLinks.count();
      expect(navCount, 'drawer should list every nav item in the scroll region').toBeGreaterThanOrEqual(6);

      for (let i = 0; i < navCount; i += 1) {
        await expectCenterTappable(page, navLinks.nth(i));
      }
      await expectCenterTappable(page, contactCta);

      const layoutKey = `${width}x${height}`;
      if (COMPACT_LAYOUTS.has(layoutKey)) {
        await navScroll.evaluate((el) => {
          el.scrollTop = el.scrollHeight;
        });
        const lastNavLink = navLinks.last();
        await expectFullyInViewport(page, lastNavLink);
        await expectCenterTappable(page, lastNavLink);
        await expectFullyInViewport(page, contactCta);
        await expectCenterTappable(page, contactCta);
      }

      await closeMobileDrawer(page, closeLabel);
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
