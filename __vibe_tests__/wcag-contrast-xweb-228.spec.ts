import { expect, test } from '@playwright/test';

function parseRgb(color: string): [number, number, number] | null {
  const m = color.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  if (!m) return null;
  const a = m[4] !== undefined ? Number(m[4]) : 1;
  if (a < 0.15) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function luminance([r, g, b]: [number, number, number]) {
  const lin = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.05) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(fg: [number, number, number], bg: [number, number, number]) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

async function backdropRgb(locator: import('@playwright/test').Locator) {
  return locator.evaluate((el) => {
    const parse = (c: string) => {
      const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      const a = m[4] !== undefined ? Number(m[4]) : 1;
      return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], a };
    };
    const blend = (fg: { rgb: number[]; a: number }, bg: number[]) =>
      fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a));

    let base = [255, 255, 255];
    const chain: { rgb: number[]; a: number }[] = [];
    let node: HTMLElement | null = el;
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      const bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0.02) chain.push(bg);
      node = node.parentElement;
    }
    for (let i = chain.length - 1; i >= 0; i -= 1) {
      if (chain[i].a >= 0.95) {
        base = chain[i].rgb;
        break;
      }
      base = blend(chain[i], base);
    }
    return base.map((v) => Math.round(v)) as [number, number, number];
  });
}

async function textContrast(locator: import('@playwright/test').Locator) {
  const fgColor = await locator.evaluate((el) => getComputedStyle(el).color);
  const fg = parseRgb(fgColor);
  const bg = await backdropRgb(locator);
  expect(fg).not.toBeNull();
  return contrastRatio(fg!, bg);
}

async function borderContrast(locator: import('@playwright/test').Locator) {
  await locator.focus();
  const borderColor = await locator.evaluate((el) => getComputedStyle(el).borderTopColor);
  const border = parseRgb(borderColor);
  const bg = await backdropRgb(locator);
  expect(border).not.toBeNull();
  return contrastRatio(border!, bg);
}

async function gotoThemed(page: import('@playwright/test').Page, theme: 'light' | 'dark', path: string) {
  await page.goto('about:blank');
  await page.evaluate((t) => {
    try {
      localStorage.setItem('theme', t);
    } catch {
      /* private */
    }
  }, theme);
  await page.goto(path, { waitUntil: 'networkidle' });
}

test.describe('XWEB-228 contrast regressions', () => {
  test('privacy cookies link in dark mode', async ({ page }) => {
    await gotoThemed(page, 'dark', '/privacy');
    const link = page.getByRole('link', { name: 'informasjonskapsler' }).first();
    await expect(link).toBeVisible();
    expect(await textContrast(link)).toBeGreaterThanOrEqual(4.5);
  });

  test('kontakt field borders meet non-text contrast', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await gotoThemed(page, theme, '/kontakt');
      const field = page.getByLabel('Navn', { exact: false }).first();
      await expect(field).toBeVisible();
      expect(await borderContrast(field)).toBeGreaterThanOrEqual(3);
    }
  });

  test('navbar logo link uses full-strength focus ring token', async ({ page }) => {
    await gotoThemed(page, 'light', '/');
    const link = page.locator('nav').getByRole('link', { name: 'Xala Technologies', exact: true });
    await expect(link).toHaveClass(/focus-visible:ring-ring/);
    await expect(link).not.toHaveClass(/focus-visible:ring-primary\/60/);
  });

  test('case study sidebar label contrast', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await gotoThemed(page, theme, '/caser/altinn');
      const heading = page.locator('aside p').first();
      await expect(heading).toBeVisible();
      expect(await textContrast(heading)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('tjenester 03 numeral and caser badge in dark', async ({ page }) => {
    await gotoThemed(page, 'dark', '/tjenester');
    const step = page.locator('#hub-case').locator('xpath=preceding-sibling::p[1]');
    await expect(step).toHaveText('03');
    expect(await textContrast(step)).toBeGreaterThanOrEqual(4.5);

    await page.goto('/caser');
    const badge = page.locator('span').filter({ hasText: /komplett case/i }).first();
    await expect(badge).toBeVisible();
    expect(await textContrast(badge)).toBeGreaterThanOrEqual(4.5);
  });

  test('kontakt validation error text in dark', async ({ page }) => {
    await gotoThemed(page, 'dark', '/kontakt');
    await page.getByRole('button', { name: /send/i }).click();
    const error = page.locator('[id$="-form-item-message"]').first();
    await expect(error).toBeVisible();
    expect(await textContrast(error)).toBeGreaterThanOrEqual(4.5);
  });
});