import { expect, test } from '@playwright/test';
import {
  COMPANY_CONTACT,
  COMPANY_ORG_NUMBER,
  ORGANIZATION,
} from '../src/lib/companyIdentity';
import { analyzePdfPages, pdfPageCount } from './helpers/pdf-print';

const CONSENT_KEY = 'gdpr-accepted';
const THEME_KEY = 'theme';

const PRINT_FORMATS = [
  { format: 'A4' as const, label: 'A4' },
  { format: 'Letter' as const, label: 'Letter' },
] as const;

function relativeLuminance(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const fgL =
    0.2126 * relativeLuminance(fg[0]) +
    0.7152 * relativeLuminance(fg[1]) +
    0.0722 * relativeLuminance(fg[2]);
  const bgL =
    0.2126 * relativeLuminance(bg[0]) +
    0.7152 * relativeLuminance(bg[1]) +
    0.0722 * relativeLuminance(bg[2]);
  const lighter = Math.max(fgL, bgL);
  const darker = Math.min(fgL, bgL);
  return (lighter + 0.05) / (darker + 0.05);
}

function rgbTriplet(rgb: string): [number, number, number] | null {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

async function withConsent(page: import('@playwright/test').Page) {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, CONSENT_KEY);
}

async function withTheme(
  page: import('@playwright/test').Page,
  theme: 'light' | 'dark',
) {
  await page.addInitScript(
    ({ consentKey, themeKey, themeValue }) => {
      window.localStorage.removeItem(consentKey);
      window.localStorage.setItem(themeKey, themeValue);
    },
    { consentKey: CONSENT_KEY, themeKey: THEME_KEY, themeValue: theme },
  );
}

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
  // Print styles can settle a tick after media emulation in headless Chromium.
  await page.waitForTimeout(150);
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

for (const theme of ['light', 'dark'] as const) {
  test(`company line hidden on screen and visible in print (/, ${theme})`, async ({ page }) => {
    await withTheme(page, theme);
    await page.goto('/');
    if (theme === 'dark') await page.reload();
    await page.waitForSelector('[data-print-company]', { state: 'attached', timeout: 5000 });

    const onScreen = await page.evaluate(() => {
      const el = document.querySelector('[data-print-company]');
      if (!el) return { found: false as const };
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        found: true as const,
        display: style.display,
        height: rect.height,
        text: (el.textContent || '').trim(),
      };
    });

    expect(onScreen.found).toBe(true);
    if (!onScreen.found) return;
    expect(onScreen.display, 'company line should not take screen layout').toBe('none');
    expect(onScreen.height).toBe(0);
    expect(onScreen.text).toContain(ORGANIZATION);
    expect(onScreen.text).toContain(COMPANY_ORG_NUMBER);
    expect(onScreen.text).toContain(COMPANY_CONTACT.email);

    await emulatePrint(page);

    const inPrint = await page.evaluate(() => {
      const el = document.querySelector('[data-print-company]');
      if (!el) return { found: false as const };
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        found: true as const,
        display: style.display,
        height: rect.height,
        text: (el.textContent || '').trim(),
      };
    });

    expect(inPrint.found).toBe(true);
    if (!inPrint.found) return;
    expect(inPrint.display).not.toBe('none');
    expect(inPrint.height).toBeGreaterThan(0);
    expect(inPrint.text).toContain(COMPANY_CONTACT.phone);
    expect(inPrint.text).toContain(COMPANY_CONTACT.address);
  });
}

test('external link URL suffix wraps within a few lines in print', async ({ page }) => {
  await withConsent(page);
  await page.goto('/');
  await page.waitForSelector('a[href="https://digilist.no"]', { timeout: 10000 });
  await emulatePrint(page);

  const layout = await page.evaluate(() => {
    const link = document.querySelector(
      'a[data-print-external-link][href="https://digilist.no"]',
    ) as HTMLElement | null;
    if (!link) return { found: false as const };
    const style = getComputedStyle(link);
    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
    const after = getComputedStyle(link, '::after');
    return {
      found: true as const,
      linkHeight: link.offsetHeight,
      lineHeight,
      afterWhiteSpace: after.whiteSpace,
      afterWordBreak: after.wordBreak,
      linkDisplay: style.display,
    };
  });

  expect(layout.found).toBe(true);
  if (!layout.found) return;
  expect(['inline', 'block']).toContain(layout.linkDisplay);
  expect(layout.afterWordBreak).toBe('break-all');
  expect(layout.linkHeight / layout.lineHeight).toBeLessThan(3);
});

const PDF_SPARSE_ROUTES = [
  { path: '/', label: 'homepage', themes: ['light', 'dark'] as const },
  { path: '/en', label: 'English homepage', themes: ['light'] as const },
  { path: '/blogg/ki-pa-gamle-vaner-holder-ikke', label: 'blog post', themes: ['light', 'dark'] as const },
  { path: '/kontakt', label: 'kontakt', themes: ['light'] as const },
  { path: '/tjenester/integrasjoner', label: 'service integrasjoner', themes: ['light'] as const },
  { path: '/this-route-does-not-exist', label: '404', themes: ['light'] as const },
] as const;

async function expectNoSparsePdfPages(
  page: import('@playwright/test').Page,
  path: string,
  format: 'A4' | 'Letter',
) {
  const layoutHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(
    layoutHeight,
    'viewport-height wrappers must not inflate print document height',
  ).toBeLessThan(10_000);

  const pdf = await page.pdf({ format, printBackground: true });
  const { pageCount, texts, blanks } = await analyzePdfPages(pdf);

  expect(texts.length, `text layer should cover all ${pageCount} pages`).toBe(pageCount);
  expect(
    blanks,
    `sparse or blank pages on ${path} (${format}): ${blanks
      .map((b) => `#${b.index} «${b.text.slice(0, 80)}»`)
      .join('; ')}`,
  ).toEqual([]);
}

for (const { path, label, themes } of PDF_SPARSE_ROUTES) {
  for (const theme of themes) {
    for (const { format, label: formatLabel } of PRINT_FORMATS) {
      test(`${label} ${formatLabel} PDF has no sparse trailing pages (${path}, ${theme})`, async ({
        page,
      }) => {
        await withTheme(page, theme);
        await withConsent(page);
        await page.goto(path);
        if (theme === 'dark') await page.reload();
        await page.waitForSelector('[data-print-company]', { state: 'attached', timeout: 15_000 });
        await emulatePrint(page);
        await expectNoSparsePdfPages(page, path, format);
      });
    }
  }
}

test('primary CTA link uses dark ink in print and stays readable without background graphics (/)', async ({
  page,
}) => {
  await withConsent(page);
  await page.goto('/');
  await page.waitForSelector('a[href="/tjenester"].bg-primary', { timeout: 10_000 });
  await emulatePrint(page);

  const ink = await page.evaluate(() => {
    const link = document.querySelector(
      'a[href="/tjenester"].bg-primary.text-primary-foreground',
    ) as HTMLElement | null;
    if (!link) return { found: false as const, label: '' };
    const style = getComputedStyle(link);
    const fill =
      style.webkitTextFillColor && style.webkitTextFillColor !== 'initial'
        ? style.webkitTextFillColor
        : style.color;
    return { found: true as const, fill, label: (link.textContent || '').trim() };
  });

  expect(ink.found).toBe(true);
  if (!ink.found) return;
  expect(isNearBlack(ink.fill), `CTA ink should be dark in print, got ${ink.fill}`).toBe(true);

  const pdf = await page.pdf({ format: 'A4', printBackground: false });
  const count = await pdfPageCount(pdf);
  expect(count).toBeGreaterThan(0);

  const inkAfterPdf = await page.evaluate(() => {
    const link = document.querySelector(
      'a[href="/tjenester"].bg-primary.text-primary-foreground',
    ) as HTMLElement | null;
    if (!link) return { found: false as const };
    const style = getComputedStyle(link);
    const fill =
      style.webkitTextFillColor && style.webkitTextFillColor !== 'initial'
        ? style.webkitTextFillColor
        : style.color;
    return { found: true as const, fill };
  });

  expect(inkAfterPdf.found).toBe(true);
  if (!inkAfterPdf.found) return;
  expect(
    isNearBlack(inkAfterPdf.fill),
    `CTA ink must stay dark when background graphics are off (${inkAfterPdf.fill})`,
  ).toBe(true);
});

for (const theme of ['light', 'dark'] as const) {
  test(`primary button text is opaque dark on white in print (/, ${theme})`, async ({ page }) => {
    await withTheme(page, theme);
    await page.goto('/');
    if (theme === 'dark') await page.reload();
    await page.waitForSelector('a[href="https://digilist.no"]', { timeout: 10000 });
    await emulatePrint(page);
    await page.waitForFunction(
      () => {
        const el = document.querySelector(
          'a[data-print-external-link][href="https://digilist.no"] [data-print-primary-ink]',
        );
        if (!el) return false;
        const style = getComputedStyle(el);
        const fill =
          style.webkitTextFillColor && style.webkitTextFillColor !== 'initial'
            ? style.webkitTextFillColor
            : style.color;
        return fill === 'rgb(0, 0, 0)';
      },
      undefined,
      { timeout: 5000 },
    );

    const buttonInk = await page.evaluate(() => {
      const btn = document.querySelector(
        'a[data-print-external-link][href="https://digilist.no"] [data-print-primary-ink]',
      ) as HTMLElement | null;
      if (!btn) return { found: false as const };
      const style = getComputedStyle(btn);
      const fill =
        style.webkitTextFillColor && style.webkitTextFillColor !== 'initial'
          ? style.webkitTextFillColor
          : style.color;
      const parsed = fill.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      const opacity = parsed?.[4] === undefined ? 1 : Number(parsed[4]);
      return { found: true as const, fill, opacity };
    });

    expect(buttonInk.found).toBe(true);
    if (!buttonInk.found) return;
    expect(buttonInk.opacity).toBeGreaterThanOrEqual(0.95);
    const triplet = rgbTriplet(buttonInk.fill);
    expect(triplet, `unexpected fill ${buttonInk.fill}`).not.toBeNull();
    if (!triplet) return;
    const ratio = contrastRatio(triplet, [255, 255, 255]);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}

const DARK_BLOG_PROSE_SLUGS = [
  'ki-pa-gamle-vaner-holder-ikke',
  'hvem-eier-koden-i-en-kundeleveranse',
  'responstid-per-hendelsestype',
] as const;

for (const slug of DARK_BLOG_PROSE_SLUGS) {
  test(`dark theme blog prose prints with light ink on white (/blogg/${slug})`, async ({ page }) => {
    await withTheme(page, 'dark');
    await page.goto(`/blogg/${slug}`);
    await page.reload();
    await page.waitForSelector('main .prose', { timeout: 15_000 });

    await emulatePrint(page);

    const colors = await page.evaluate(() => {
      const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
      const prose = document.querySelector('main .prose.prose-lg') ?? document.querySelector('main .prose');
      const paragraph = prose?.querySelector('p');
      const h2 = prose?.querySelector('h2');
      const pick = (el: Element | null | undefined) => {
        if (!el) return { found: false as const };
        const style = getComputedStyle(el);
        const fill =
          style.webkitTextFillColor && style.webkitTextFillColor !== 'initial'
            ? style.webkitTextFillColor
            : style.color;
        return { found: true as const, fill };
      };
      return {
        htmlBg,
        isDarkHtml: document.documentElement.classList.contains('dark'),
        body: pick(paragraph),
        h2: pick(h2),
      };
    });

    expect(colors.isDarkHtml, 'screen theme should remain dark before print').toBe(true);
    expect(isWhite(colors.htmlBg), `html background is ${colors.htmlBg}, expected white`).toBe(true);
    expect(colors.body.found, 'blog prose should include a paragraph').toBe(true);
    expect(colors.h2.found, 'blog prose should include an h2').toBe(true);
    if (!colors.body.found || !colors.h2.found) return;

    const bodyRgb = rgbTriplet(colors.body.fill);
    const h2Rgb = rgbTriplet(colors.h2.fill);
    expect(bodyRgb, `body ink ${colors.body.fill}`).not.toBeNull();
    expect(h2Rgb, `h2 ink ${colors.h2.fill}`).not.toBeNull();
    if (!bodyRgb || !h2Rgb) return;

    expect(contrastRatio(bodyRgb, [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(h2Rgb, [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
  });
}
