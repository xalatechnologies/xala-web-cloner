import { expect, test } from '@playwright/test';

const CONSENT_KEY = 'gdpr-accepted';
const THEME_KEY = 'theme';

const ROUTES = [
  { path: '/', label: 'homepage' },
  { path: '/en', label: 'English homepage' },
  { path: '/blogg/ki-pa-gamle-vaner-holder-ikke', label: 'blog post' },
  { path: '/kontakt', label: 'kontakt' },
] as const;

function parseRgb(rgb: string): [number, number, number, number] | null {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return null;
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] === undefined ? 1 : Number(match[4]),
  ];
}

function isWhite(rgb: string): boolean {
  const parsed = parseRgb(rgb);
  if (!parsed) return false;
  const [r, g, b] = parsed;
  return r >= 250 && g >= 250 && b >= 250;
}

function isNearBlack(rgb: string): boolean {
  const parsed = parseRgb(rgb);
  if (!parsed) return false;
  const [r, g, b, a] = parsed;
  if (a < 0.95) return false;
  return r <= 40 && g <= 40 && b <= 40;
}

/** Print muted-foreground is ~20% gray; still readable on white. */
function isReadableOnWhite(rgb: string): boolean {
  const parsed = parseRgb(rgb);
  if (!parsed) return false;
  const [r, g, b, a] = parsed;
  if (a < 0.95) return false;
  return r <= 90 && g <= 90 && b <= 90;
}

async function emulatePrint(page: import('@playwright/test').Page) {
  await page.emulateMedia({ media: 'print' });
}

async function expectPrintLayout(page: import('@playwright/test').Page) {
  await emulatePrint(page);

  const snapshot = await page.evaluate(() => {
    const bodyStyle = getComputedStyle(document.body);
    const htmlStyle = getComputedStyle(document.documentElement);

    const banner = document.querySelector('[data-print-hidden]');
    const bannerStyle = banner ? getComputedStyle(banner) : null;

    const fixedBottom = Array.from(document.querySelectorAll('.fixed.bottom-0')).map((el) => ({
      hidden: getComputedStyle(el).display === 'none',
      text: (el.textContent || '').trim().slice(0, 40),
    }));

    const nav = document.querySelector('nav');
    const footer = document.querySelector('footer');

    return {
      bodyBg: bodyStyle.backgroundColor,
      htmlBg: htmlStyle.backgroundColor,
      bannerDisplay: bannerStyle?.display ?? 'missing',
      fixedBottom,
      navDisplay: nav ? getComputedStyle(nav).display : 'missing',
      footerDisplay: footer ? getComputedStyle(footer).display : 'missing',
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

  return snapshot;
}

for (const { path, label } of ROUTES) {
  test(`${label} hides cookie banner and prints on white (${path})`, async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.removeItem(key);
    }, CONSENT_KEY);

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);

    await page.waitForSelector('[data-print-hidden]', { timeout: 5000 });
    await expect(page.locator('[data-print-hidden]')).toBeVisible();

    const snapshot = await expectPrintLayout(page);
    expect(snapshot.navDisplay, 'nav should be hidden in print').toBe('none');
    expect(snapshot.footerDisplay, 'footer should be hidden in print').toBe('none');
  });
}

test('dark theme prints white canvas with dark body and heading text (/)', async ({ page }) => {
  await page.addInitScript(
    ({ consentKey, themeKey }) => {
      window.localStorage.removeItem(consentKey);
      window.localStorage.setItem(themeKey, 'dark');
    },
    { consentKey: CONSENT_KEY, themeKey: THEME_KEY },
  );

  await page.goto('/');
  await page.reload();
  await page.waitForSelector('[data-print-hidden]', { timeout: 5000 });

  await emulatePrint(page);

  const colors = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const h1 = document.querySelector('h1');
    const headingStyle = h1 ? getComputedStyle(h1) : null;
    return {
      bodyBg: body.backgroundColor,
      bodyColor: body.color,
      h1Color: headingStyle?.color ?? 'missing',
      h1Fill: headingStyle?.webkitTextFillColor ?? 'missing',
      isDarkHtml: document.documentElement.classList.contains('dark'),
    };
  });

  expect(colors.isDarkHtml, 'screen theme should still be dark before print emulation').toBe(true);
  expect(isWhite(colors.bodyBg), `body background is ${colors.bodyBg}`).toBe(true);
  expect(isNearBlack(colors.bodyColor), `body text is ${colors.bodyColor}`).toBe(true);
  expect(
    isNearBlack(colors.h1Fill !== 'missing' && colors.h1Fill !== 'initial' ? colors.h1Fill : colors.h1Color),
    `heading ink is ${colors.h1Fill} / ${colors.h1Color}`,
  ).toBe(true);
});

test('blog post keeps cover image visible in print', async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);

  await page.goto('/blogg/ki-pa-gamle-vaner-holder-ikke');
  await page.waitForSelector('main figure img', { timeout: 10000 });

  await emulatePrint(page);

  const cover = await page.evaluate(() => {
    const img = document.querySelector('main figure img') as HTMLImageElement | null;
    if (!img) return { found: false as const };
    const style = getComputedStyle(img);
    const rect = img.getBoundingClientRect();
    return {
      found: true as const,
      display: style.display,
      visibility: style.visibility,
      width: rect.width,
      height: rect.height,
      src: img.currentSrc || img.src,
    };
  });

  expect(cover.found, 'blog cover image should exist').toBe(true);
  if (!cover.found) return;
  expect(cover.display, 'cover should not be display:none').not.toBe('none');
  expect(cover.visibility, 'cover should stay visible').not.toBe('hidden');
  expect(cover.width, 'cover should have layout width').toBeGreaterThan(0);
  expect(cover.height, 'cover should have layout height').toBeGreaterThan(0);
  expect(cover.src, 'cover should resolve to the post asset').toContain('ki-pa-gamle-vaner-holder-ikke');
});

test('404 gradient heading prints with opaque dark text', async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);

  await page.goto('/this-route-does-not-exist-for-print-test');
  await expect(page.locator('main h1.bg-clip-text')).toHaveText('404');

  await emulatePrint(page);

  const opaque = await page.evaluate(() => {
    const h1 = document.querySelector('main h1.bg-clip-text');
    if (!h1) return { found: false as const };
    const style = getComputedStyle(h1);
    const fill =
      style.webkitTextFillColor && style.webkitTextFillColor !== 'initial'
        ? style.webkitTextFillColor
        : style.color;
    const parsed = fill.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!parsed) return { found: true as const, opaque: false, fill };
    const a = parsed[4] === undefined ? 1 : Number(parsed[4]);
    const opaque =
      a >= 0.95 &&
      Number(parsed[1]) <= 40 &&
      Number(parsed[2]) <= 40 &&
      Number(parsed[3]) <= 40;
    return { found: true as const, opaque, fill };
  });

  expect(opaque.found, '404 page should render a gradient-clipped h1').toBe(true);
  if (!opaque.found) return;
  expect(opaque.opaque, `404 heading should not print transparent (${opaque.fill})`).toBe(true);
});

test('/kontakt contact details stay visible in print', async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);

  await page.goto('/kontakt');
  await expect(page.locator('#contact').getByText('+47 966 65 001').first()).toBeVisible();

  await emulatePrint(page);

  const details = await page.evaluate(() => {
    const needle = ['+47 966 65 001', 'info@xala.no', 'Olav Brunborgs vei 6, 1396 Billingstad'];
   
    return needle.map((text) => {
      const el = Array.from(document.querySelectorAll('#contact *')).find(
        (node) => node.childElementCount === 0 && (node.textContent || '').trim() === text,
      );
      if (!el) return { text, found: false as const };
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        text,
        found: true as const,
        display: style.display,
        visibility: style.visibility,
        color: style.color,
        height: rect.height,
      };
    });
  });

  for (const row of details) {
    expect(row.found, `missing contact detail: ${row.text}`).toBe(true);
    if (!row.found) continue;
    expect(row.display, `${row.text} should not be hidden`).not.toBe('none');
    expect(row.visibility, `${row.text} should stay visible`).not.toBe('hidden');
    expect(row.height, `${row.text} should keep layout height`).toBeGreaterThan(0);
    expect(
      isReadableOnWhite(row.color),
      `${row.text} should print readable dark ink on white (${row.color})`,
    ).toBe(true);
  }
});