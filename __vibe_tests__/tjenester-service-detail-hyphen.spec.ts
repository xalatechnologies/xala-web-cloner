import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pages = JSON.parse(
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/service-pages.json'), 'utf8'),
) as Record<string, { parent?: string }>;

const PARENTS = [
  ...new Set(
    Object.values(pages)
      .map((page) => page.parent)
      .filter((parent): parent is string => Boolean(parent)),
  ),
];

test.describe('service child cards stay inside the border', () => {
  for (const width of [320, 360, 375] as const) {
    for (const slug of PARENTS) {
      test(`/tjenester/${slug} child cards at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(() => {
          localStorage.setItem('theme', 'light');
          localStorage.setItem('gdpr-accepted', 'essential-only');
          document.documentElement.classList.add('light');
        });
        await page.goto(`/tjenester/${slug}`, { waitUntil: 'networkidle' });
        const cards = page.locator('#children-heading ~ ul > li > a');
        await expect(cards.first()).toBeVisible();

        const overflow = await cards.evaluateAll((anchors) =>
          anchors.flatMap((anchor) => {
            const style = getComputedStyle(anchor);
            const box = anchor.getBoundingClientRect();
            const innerRight = box.right - parseFloat(style.borderRightWidth);
            const title = anchor.querySelector('span');
            const arrow = anchor.querySelector('svg');
            const faults: string[] = [];
            const check = (label: string, right: number) => {
              if (right > innerRight + 0.5) faults.push(`${label} ${right.toFixed(1)} > card ${innerRight.toFixed(1)}`);
            };
            if (title) check('title box', title.getBoundingClientRect().right);
            if (arrow) check('arrow', arrow.getBoundingClientRect().right);
            const chars: { ch: string; top: number | null; width: number }[] = [];
            const walker = document.createTreeWalker(title ?? anchor, NodeFilter.SHOW_TEXT);
            let node: Node | null;
            while ((node = walker.nextNode())) {
              const text = node.textContent || '';
              for (let i = 0; i < text.length; i += 1) {
                if (/\s/.test(text[i] ?? '')) continue;
                const range = document.createRange();
                range.setStart(node, i);
                range.setEnd(node, i + 1);
                const rect = range.getClientRects()[0];
                if (rect) {
                  check(`glyph «${text[i]}»`, rect.right);
                  chars.push({ ch: text[i] ?? '', top: Math.round(rect.top), width: rect.width });
                }
              }
            }
            let prevTop: number | null = null;
            for (let i = 0; i < chars.length; i += 1) {
              const top = chars[i]?.top ?? null;
              if (top == null) continue;
              if (prevTop != null && top > prevTop + 1) {
                const prev = chars[i - 1];
                const prevCh = prev?.ch ?? '';
                if (!/\s/.test(prevCh)) {
                  const visible = (prevCh === '\u00AD' || prevCh === '-') && (prev?.width ?? 0) > 0.4;
                  if (!visible) faults.push(`break «${prevCh}»→«${chars[i]?.ch}»`);
                }
              }
              prevTop = top;
            }
            return faults;
          }),
        );
        expect(overflow, overflow.join('; ')).toEqual([]);
      });
    }
  }
});

test('SaaS H1 breaks only after a visible hyphen from 320 to 768', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('gdpr-accepted', 'essential-only');
    document.documentElement.classList.add('light');
  });
  await page.goto('/tjenester/saas-applikasjonsutvikling', { waitUntil: 'networkidle' });
  const heading = page.locator('h1.service-detail-heading');
  await expect(heading).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  const fontSize = await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(fontSize).toBeGreaterThan(25);
  expect(fontSize).toBeLessThan(27);

  const failures: { width: number; detail: string }[] = [];
  for (let width = 320; width <= 768; width += 10) {
    await page.setViewportSize({ width, height: 800 });
    const detail = await page.evaluate(() => {
      const h1 = document.querySelector('h1.service-detail-heading');
      if (!h1) return 'missing h1';
      const chars: { ch: string; top: number | null; width: number }[] = [];
      const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent || '';
        for (let i = 0; i < text.length; i += 1) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getClientRects()[0];
          chars.push({
            ch: text[i] ?? '',
            top: rect ? Math.round(rect.top) : null,
            width: rect ? rect.width : 0,
          });
        }
      }
      const bad: string[] = [];
      let prevTop: number | null = null;
      for (let i = 0; i < chars.length; i += 1) {
        const top = chars[i]?.top ?? null;
        if (top == null) continue;
        if (prevTop != null && top > prevTop + 1) {
          const prev = chars[i - 1];
          const prevCh = prev?.ch ?? '';
          if (!/\s/.test(prevCh)) {
            const visible = (prevCh === '\u00AD' || prevCh === '-') && (prev?.width ?? 0) > 0.4;
            if (!visible) bad.push(`«${prevCh}»→«${chars[i]?.ch}» width ${prev?.width ?? 0}`);
          }
        }
        prevTop = top;
      }
      return bad.join(', ');
    });
    if (detail) failures.push({ width, detail });
  }

  expect(failures, JSON.stringify(failures)).toEqual([]);
});

test('pricing H1 breaks only after a visible hyphen at 320 and 375', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('gdpr-accepted', 'essential-only');
    document.documentElement.classList.add('light');
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/priser', { waitUntil: 'networkidle' });
  const heading = page.locator('h1.page-heading');
  await expect(heading).toBeVisible();

  const failures: { width: number; detail: string }[] = [];
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    const detail = await heading.evaluate((h1) => {
      const chars: { ch: string; top: number | null; width: number }[] = [];
      const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent || '';
        for (let i = 0; i < text.length; i += 1) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getClientRects()[0];
          chars.push({
            ch: text[i] ?? '',
            top: rect ? Math.round(rect.top) : null,
            width: rect ? rect.width : 0,
          });
        }
      }
      const bad: string[] = [];
      let prevTop: number | null = null;
      for (let i = 0; i < chars.length; i += 1) {
        const top = chars[i]?.top ?? null;
        if (top == null) continue;
        if (prevTop != null && top > prevTop + 1) {
          const prev = chars[i - 1];
          const prevCh = prev?.ch ?? '';
          if (!/\s/.test(prevCh)) {
            const visible = (prevCh === '\u00AD' || prevCh === '-') && (prev?.width ?? 0) > 0.4;
            if (!visible) bad.push(`«${prevCh}»→«${chars[i]?.ch}» width ${prev?.width ?? 0}`);
          }
        }
        prevTop = top;
      }
      return bad.join(', ');
    });
    if (detail) failures.push({ width, detail });
  }
  expect(failures, JSON.stringify(failures)).toEqual([]);
});
