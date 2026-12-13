/**
 * Targeted contrast readings for XWEB-228 spots (computed styles + WCAG ratio).
 *
 *   node scripts/measure-xweb-228.mjs http://localhost:8080
 */
import { chromium } from 'playwright';

const ORIGIN = process.argv[2] ?? 'http://localhost:8080';

function parseRgb(color) {
  const m = color?.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function luminance([r, g, b]) {
  const lin = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return +(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

/** Walk ancestors until an opaque background is found. */
async function backdropRgb(handle) {
  return handle.evaluate((el) => {
    const parse = (c) => {
      const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      const a = m[4] !== undefined ? Number(m[4]) : 1;
      return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], a };
    };
    const blend = (fg, bg) =>
      fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a));

    let base = [255, 255, 255];
    const chain = [];
    let node = el;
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
    return base.map((v) => Math.round(v));
  });
}

async function readSpot(page, { theme, route, label, getHandle, nonText }) {
  await page.goto(`${ORIGIN}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  const handle = await getHandle(page);
  if (!handle) {
    return { label, theme, route, error: 'element not found' };
  }

  const fgColor = await handle.evaluate((el) => getComputedStyle(el).color);
  const fg = parseRgb(fgColor);
  const bg = await backdropRgb(handle);

  let ratio = null;

  if (nonText) {
    await handle.focus().catch(() => {});
    await page.waitForTimeout(120);
    const { borderColor, ringColor } = await handle.evaluate((el) => {
      const cs = getComputedStyle(el);
      const parts = cs.boxShadow?.split(',').map((p) => p.trim()) ?? [];
      const ringPart = parts.find((p) => p && !p.startsWith('inset'));
      const ringMatch = ringPart?.match(/rgba?\([\d.,\s]+\)/);
      return {
        borderColor: cs.borderTopColor,
        ringColor: ringMatch?.[0] ?? (cs.outlineStyle !== 'none' ? cs.outlineColor : null),
      };
    });
    const sample = parseRgb(ringColor) ?? parseRgb(borderColor);
    if (sample) ratio = contrastRatio(sample, bg);
  } else if (fg && bg) {
    ratio = contrastRatio(fg, bg);
  }

  if (typeof handle.dispose === 'function') await handle.dispose();
  return { label, theme, route, ratio, fg: fgColor, bg };
}

const SPOTS = [
  {
    id: 'privacy-cookies-link',
    nonText: false,
    spots: [
      {
        theme: 'dark',
        route: '/privacy',
        label: "informasjonskapsler link",
        getHandle: (page) => page.getByRole('link', { name: 'informasjonskapsler' }).first(),
      },
    ],
  },
  {
    id: 'kontakt-input-border',
    nonText: true,
    spots: [
      {
        theme: 'light',
        route: '/kontakt',
        label: 'contact form name field border',
        getHandle: (page) => page.getByLabel('Navn', { exact: false }).first(),
      },
      {
        theme: 'dark',
        route: '/kontakt',
        label: 'contact form name field border',
        getHandle: (page) => page.getByLabel('Navn', { exact: false }).first(),
      },
    ],
  },
  {
    id: 'navbar-focus-ring',
    nonText: true,
    spots: [
      {
        theme: 'light',
        route: '/',
        label: 'header nav home link focus ring',
        getHandle: (page) => page.locator('nav').getByRole('link', { name: 'Xala Technologies', exact: true }),
      },
    ],
  },
  {
    id: 'case-study-toc-label',
    nonText: false,
    spots: [
      {
        theme: 'light',
        route: '/caser/altinn',
        label: 'case study INNHOLD heading',
        getHandle: (page) => page.locator('aside p').first(),
      },
      {
        theme: 'dark',
        route: '/caser/altinn',
        label: 'case study INNHOLD heading',
        getHandle: (page) => page.locator('aside p').first(),
      },
    ],
  },
  {
    id: 'tjenester-step-03',
    nonText: false,
    spots: [
      {
        theme: 'dark',
        route: '/tjenester',
        label: 'tjenester step 03 numeral',
        getHandle: (page) => page.locator('#hub-case').locator('..').locator('p').first(),
      },
    ],
  },
  {
    id: 'caser-full-case-badge',
    nonText: false,
    spots: [
      {
        theme: 'dark',
        route: '/caser',
        label: 'full case badge',
        getHandle: (page) => page.locator('span').filter({ hasText: /komplett case/i }).first(),
      },
    ],
  },
  {
    id: 'kontakt-form-error',
    nonText: false,
    spots: [
      {
        theme: 'dark',
        route: '/kontakt',
        label: 'form validation error',
        getHandle: async (page) => {
          await page.getByRole('button', { name: /send/i }).click();
          return page.locator('[id$="-form-item-message"]').first();
        },
      },
    ],
  },
];

(async () => {
  const browser = await chromium.launch();
  const rows = [];

  for (const group of SPOTS) {
    for (const spot of group.spots) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'nb-NO' });
      await context.addInitScript((t) => {
        try {
          localStorage.setItem('theme', t);
        } catch {
          /* private */
        }
      }, spot.theme);
      const page = await context.newPage();
      const row = await readSpot(page, { ...spot, nonText: group.nonText });
      rows.push(row);
      console.log(JSON.stringify(row));
      await context.close();
    }
  }

  await browser.close();
  console.log('\n--- summary ---');
  for (const r of rows) {
    if (r.error) console.log(`${r.theme} ${r.label}: ${r.error}`);
    else console.log(`${r.theme.padEnd(5)} ${r.label.padEnd(32)} ${r.ratio}:1`);
  }
})();