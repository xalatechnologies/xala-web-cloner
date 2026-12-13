import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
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
                const rects = [...range.getClientRects()];
                const rect = rects.reduce<(typeof rects)[number] | null>(
                  (best, rc) => (!best || rc.width >= best.width ? rc : best),
                  null,
                );
                if (rect && rect.width > 0) {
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
                const nextCh = chars[i]?.ch ?? '';
                const atSpace = /\s/.test(prevCh) || /\s/.test(nextCh);
                const visible = (prevCh === '\u00AD' || prevCh === '-') && (prev?.width ?? 0) > 0.4;
                if (!atSpace && !visible) faults.push(`break «${prevCh}»→«${nextCh}»`);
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
          const rects = [...range.getClientRects()];
          const rect = rects.reduce<(typeof rects)[number] | null>(
            (best, rc) => (!best || rc.width >= best.width ? rc : best),
            null,
          );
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
          const nextCh = chars[i]?.ch ?? '';
          if (!/\s/.test(prevCh) && !/\s/.test(nextCh)) {
            const visible = (prevCh === '\u00AD' || prevCh === '-') && (prev?.width ?? 0) > 0.4;
            if (!visible) bad.push(`«${prevCh}»→«${nextCh}» width ${prev?.width ?? 0}`);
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

async function breakFaults(page: import('@playwright/test').Page, selector: string) {
  return page.locator(selector).evaluateAll((nodes) => {
    const SHY = '\u00AD';
    const faults: string[] = [];
    for (const el of nodes) {
      const chars: { ch: string; top: number | null; width: number }[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent || '';
        for (let i = 0; i < text.length; i += 1) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rects = [...range.getClientRects()];
          const rect = rects.reduce<(typeof rects)[number] | null>(
            (best, rc) => (!best || rc.width >= best.width ? rc : best),
            null,
          );
          chars.push({
            ch: text[i] ?? '',
            top: rect ? Math.round(rect.top) : null,
            width: rect ? rect.width : 0,
          });
        }
      }
      let prevTop: number | null = null;
      for (let i = 0; i < chars.length; i += 1) {
        const top = chars[i]?.top ?? null;
        if (top == null) continue;
        if (prevTop != null && top > prevTop + 1) {
          const prev = chars[i - 1];
          const prevCh = prev?.ch ?? '';
          const nextCh = chars[i]?.ch ?? '';
          const atSpace = /\s/.test(prevCh) || /\s/.test(nextCh);
          const lexical = prevCh === '-' && (chars[i - 2]?.ch ?? '') !== '' && !/\s/.test(chars[i - 2]?.ch ?? ' ');
          const paintedShy = prevCh === SHY && (prev?.width ?? 0) > 0.4;
          const paintedLexical = lexical && (prev?.width ?? 0) > 0.4;
          if (!atSpace && !paintedShy && !paintedLexical) {
            faults.push(`${(el.textContent || '').slice(0, 40)} «${prevCh}»→«${chars[i]?.ch}» w ${prev?.width ?? 0}`);
          }
        }
        prevTop = top;
      }
    }
    return faults;
  });
}

test('narrow titles break only on a painted soft hyphen', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('gdpr-accepted', 'essential-only');
    document.documentElement.classList.add('light');
  });
  const failures: string[] = [];
  for (const width of [320, 360, 375, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/tjenester', { waitUntil: 'networkidle' });
    const cards = await breakFaults(page, 'section[aria-labelledby="tjenester-oversikt"] ul h3');
    for (const fault of cards) failures.push(`${width} overview ${fault}`);

    await page.goto('/tjenester/saksbehandlingsplattform', { waitUntil: 'networkidle' });
    const children = await breakFaults(page, '#children-heading ~ ul span.card-heading, #children-heading ~ ul h3');
    for (const fault of children) failures.push(`${width} child ${fault}`);

    await page.goto('/tjenester/saas-applikasjonsutvikling', { waitUntil: 'networkidle' });
    const saas = await breakFaults(page, 'h1.service-detail-heading, h1.page-heading');
    for (const fault of saas) failures.push(`${width} saas ${fault}`);

    await page.goto('/priser', { waitUntil: 'networkidle' });
    const prices = await breakFaults(page, 'h1.page-heading');
    for (const fault of prices) failures.push(`${width} priser ${fault}`);
  }
  expect(failures, failures.join('\n')).toEqual([]);
});

test('fitted titles at 1280 paint no hyphen', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('gdpr-accepted', 'essential-only');
    document.documentElement.classList.add('light');
  });
  await page.setViewportSize({ width: 1280, height: 900 });

  async function fitted(selector: string) {
    return page.locator(selector).evaluateAll((nodes) =>
      nodes.map((el) => {
        const text = el.textContent || '';
        const shyWidths: number[] = [];
        const tops = new Set<number>();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const value = node.textContent || '';
          for (let i = 0; i < value.length; i += 1) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rects = [...range.getClientRects()];
            const rect = rects.reduce<(typeof rects)[number] | null>(
              (best, rc) => (!best || rc.width >= best.width ? rc : best),
              null,
            );
            if (!rect) continue;
            tops.add(Math.round(rect.top));
            if (value[i] === '\u00AD') shyWidths.push(rect.width);
          }
        }
        return {
          label: (el.getAttribute('aria-label') || text).replaceAll('\u00AD', ''),
          strayHyphen: text.replaceAll('SaaS-', '').includes('-'),
          lines: tops.size,
          shyWidths,
        };
      }),
    );
  }

  await page.goto('/tjenester/saksbehandlingsplattform', { waitUntil: 'networkidle' });
  const children = await fitted('#children-heading ~ ul span.card-heading, #children-heading ~ ul h3');
  expect(children.length).toBeGreaterThan(0);
  await page.goto('/tjenester/saas-applikasjonsutvikling', { waitUntil: 'networkidle' });
  const saas = await fitted('h1.service-detail-heading, h1.page-heading');
  await page.goto('/priser', { waitUntil: 'networkidle' });
  const prices = await fitted('h1.page-heading');

  for (const title of [...children, ...saas, ...prices]) {
    expect(title.lines, title.label).toBe(1);
    expect(title.strayHyphen, title.label).toBe(false);
    expect(title.shyWidths.length, title.label).toBeGreaterThan(0);
    for (const width of title.shyWidths) expect(width, title.label).toBe(0);
  }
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
          const rects = [...range.getClientRects()];
          const rect = rects.reduce<(typeof rects)[number] | null>(
            (best, rc) => (!best || rc.width >= best.width ? rc : best),
            null,
          );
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
          const nextCh = chars[i]?.ch ?? '';
          if (!/\s/.test(prevCh) && !/\s/.test(nextCh)) {
            const visible = (prevCh === '\u00AD' || prevCh === '-') && (prev?.width ?? 0) > 0.4;
            if (!visible) bad.push(`«${prevCh}»→«${nextCh}» width ${prev?.width ?? 0}`);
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
