import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/en'] as const;
const VIEWPORTS = [
  { width: 390, label: '390' },
  { width: 768, label: '768' },
] as const;

async function expectH1Focused(page: import('@playwright/test').Page) {
  await expect.poll(async () =>
    page.evaluate(() => {
      const heading = document.querySelector('main h1');
      return heading?.getAttribute('tabindex') === '-1' && document.activeElement === heading;
    }),
  ).toBe(true);
}

async function expectH1NotFocused(page: import('@playwright/test').Page) {
  await expect.poll(async () =>
    page.evaluate(
      () => document.activeElement !== document.querySelector('main h1'),
    ),
  ).toBe(true);
}

for (const route of ROUTES) {
  for (const { width, label } of VIEWPORTS) {
    test(`drawer: Escape, focus trap, focus return at ${label}px on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);

      const menu = page.locator('button[aria-controls="nav-mobile-drawer"]').first();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');

      await menu.focus();
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');

      const dialogName = route === '/en' ? 'Mobile menu' : 'Mobilmeny';
      const dialog = page.getByRole('dialog', { name: dialogName });
      await expect(dialog).toBeVisible();

      const activeInDrawer = () =>
        page.evaluate(() => {
          const panel = document.getElementById('nav-mobile-drawer');
          return Boolean(panel && panel.contains(document.activeElement));
        });

      await expect.poll(activeInDrawer).toBe(true);

      const closeInDialog = dialog.getByRole('button', { name: /lukk meny|close menu/i });
      await expect(closeInDialog).toBeVisible();

      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        expect(await activeInDrawer()).toBe(true);
      }

      const firstFocusable = dialog.locator('a[href], button, input').first();
      await firstFocusable.focus();
      await page.keyboard.press('Shift+Tab');
      expect(await activeInDrawer()).toBe(true);

      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await expect(menu).toBeFocused();
    });
  }
}

const DRAWER_FOCUS_PAGES = [
  {
    startPath: '/tjenester',
    locale: 'no' as const,
    linkName: 'Blogg' as const,
    expectPath: /\/blogg\/?$/,
  },
  {
    startPath: '/blogg',
    locale: 'no' as const,
    linkName: 'Tjenester' as const,
    expectPath: /\/tjenester\/?$/,
  },
  {
    startPath: '/en/tjenester',
    locale: 'en' as const,
    linkName: 'Products' as const,
    expectPath: /\/en\/produkter\/?$/,
  },
  {
    startPath: '/en',
    locale: 'en' as const,
    linkHref: '/blogg' as const,
    expectPath: /\/blogg\/?$/,
  },
] as const;

for (const pageCase of DRAWER_FOCUS_PAGES) {
  test(`drawer link focuses main h1 at 390x800 from ${pageCase.startPath}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(pageCase.startPath);

    const openLabel = pageCase.locale === 'en' ? 'Open menu' : 'Åpne meny';
    await page.getByRole('button', { name: openLabel, exact: true }).click();

    const dialog = page.getByTestId('nav-drawer');
    const navLink =
      'linkHref' in pageCase
        ? dialog.locator(`a[href="${pageCase.linkHref}"]`).first()
        : dialog.getByRole('link', { name: pageCase.linkName, exact: true });
    await navLink.click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(pageCase.expectPath);
    await expectH1Focused(page);
  });
}

const SAME_ROUTE_TAPS = [
  { path: '/tjenester', locale: 'no' as const, linkName: 'Tjenester' as const },
  { path: '/blogg', locale: 'no' as const, linkName: 'Blogg' as const },
  { path: '/', locale: 'no' as const, linkName: 'Hjem' as const },
  { path: '/en/tjenester', locale: 'en' as const, linkName: 'Services' as const },
] as const;

for (const same of SAME_ROUTE_TAPS) {
  test(`same-route drawer link focuses h1 at 390x800 on ${same.path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(same.path);

    const openLabel = same.locale === 'en' ? 'Open menu' : 'Åpne meny';
    await page.getByRole('button', { name: openLabel, exact: true }).click();

    const dialog = page.getByTestId('nav-drawer');
    await dialog.getByRole('link', { name: same.linkName, exact: true }).click();
    await expect(dialog).toBeHidden();
    if (same.path === '/') {
      await expect(page).toHaveURL(/\/$/);
    } else {
      await expect(page).toHaveURL(new RegExp(`${same.path.replace(/\//g, '\\/')}\\/?$`));
    }
    await expectH1Focused(page);
  });
}

test('same-route drawer tap does not steal focus on the next in-page navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/tjenester');

  await page.getByRole('button', { name: 'Åpne meny', exact: true }).click();
  await page.getByTestId('nav-drawer').getByRole('link', { name: 'Tjenester', exact: true }).click();
  await expectH1Focused(page);

  await page.getByRole('contentinfo').getByRole('link', { name: 'Karriere' }).click();
  await expect(page).toHaveURL(/\/karriere\/?$/);
  await expectH1NotFocused(page);
});

test('same-route drawer tap does not focus h1 after reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/tjenester');

  await page.getByRole('button', { name: 'Åpne meny', exact: true }).click();
  await page.getByTestId('nav-drawer').getByRole('link', { name: 'Tjenester', exact: true }).click();
  await expectH1Focused(page);

  await page.reload();
  await page.waitForLoadState('load');
  await expectH1NotFocused(page);
});