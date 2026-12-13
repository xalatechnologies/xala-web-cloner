import type { Locator, Page } from '@playwright/test';

type Rgb = [number, number, number];

function relLuminance(v: number) {
  v /= 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function luminance(rgb: Rgb) {
  return 0.2126 * relLuminance(rgb[0]) + 0.7152 * relLuminance(rgb[1]) + 0.0722 * relLuminance(rgb[2]);
}

export function contrastRatio(fg: Rgb, bg: Rgb): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return +(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function parseRgba(color: string): { rgb: Rgb; a: number } | null {
  const m = color.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  if (!m) return null;
  return {
    rgb: [Number(m[1]), Number(m[2]), Number(m[3])],
    a: m[4] !== undefined ? Number(m[4]) : 1,
  };
}

export function composite(fg: Rgb, alpha: number, bg: Rgb): Rgb {
  return fg.map((c, i) => c * alpha + bg[i] * (1 - alpha)) as Rgb;
}

function avgRow(data: Uint8ClampedArray, width: number, y: number, x0: number, x1: number): Rgb {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  const y0 = y * width * 4;
  for (let x = x0; x < x1; x += 1) {
    const i = y0 + x * 4;
    if (data[i + 3] < 16) continue;
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    n += 1;
  }
  if (!n) return [0, 0, 0];
  return [r / n, g / n, b / n];
}

async function decodePng(page: Page, png: Buffer) {
  return page.evaluate(async (dataUrl) => {
    const img = new Image();
    const ok = await new Promise<boolean>((res) => {
      img.onload = () => res(true);
      img.onerror = () => res(false);
      img.src = dataUrl;
    });
    if (!ok || !img.width || !img.height) return null;
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx!.drawImage(img, 0, 0);
    const image = ctx!.getImageData(0, 0, canvas.width, canvas.height);
    return { data: Array.from(image.data), width: canvas.width, height: canvas.height };
  }, `data:image/png;base64,${png.toString('base64')}`);
}

/**
 * Text contrast from pixels inside the element box (audit-contrast.mjs approach).
 */
export async function paintedTextContrast(page: Page, locator: Locator): Promise<number> {
  await locator.scrollIntoViewIfNeeded();
  const foreground = await locator.evaluate((el) => getComputedStyle(el).color);
  const fg = parseRgba(foreground);
  if (!fg || fg.a < 0.5) throw new Error(`unmeasurable text color: ${foreground}`);

  const shot = await locator.screenshot({ timeout: 8000 });
  const decoded = await decodePng(page, shot);
  if (!decoded) throw new Error('could not decode text screenshot');

  const { data, width, height } = decoded;
  const u8 = new Uint8ClampedArray(data);
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < u8.length; i += 4) {
    if (u8[i + 3] < 200) continue;
    const key = ((u8[i] >> 5) << 6) | ((u8[i + 1] >> 5) << 3) | (u8[i + 2] >> 5);
    const entry = buckets.get(key);
    if (entry) {
      entry.n += 1;
      entry.r += u8[i];
      entry.g += u8[i + 1];
      entry.b += u8[i + 2];
    } else {
      buckets.set(key, { n: 1, r: u8[i], g: u8[i + 1], b: u8[i + 2] });
    }
  }
  const ranked = [...buckets.values()]
    .map((e) => ({ n: e.n, rgb: [e.r / e.n, e.g / e.n, e.b / e.n] as Rgb }))
    .sort((a, b) => b.n - a.n);
  if (!ranked.length) throw new Error('empty text screenshot');

  const fgRgb = composite(fg.rgb, fg.a, ranked[0].rgb);
  let background = ranked[0].rgb;
  if (contrastRatio(fgRgb, background) < 1.2) {
    const alt = ranked.find((e) => contrastRatio(fgRgb, e.rgb) >= 1.2);
    if (!alt) throw new Error('text screenshot had no backdrop cluster');
    background = alt.rgb;
  }
  return contrastRatio(fgRgb, background);
}

/**
 * Non-text border contrast: pixel-sample border row vs interior and vs exterior
 * (handles semi-transparent fills and card gradients).
 */
export async function paintedFieldBorderContrast(
  page: Page,
  locator: Locator,
): Promise<{ interior: number; exterior: number }> {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('no bounding box');

  const borderCss = await locator.evaluate((el) => getComputedStyle(el).borderTopColor);
  const borderParsed = parseRgba(borderCss);
  if (!borderParsed) throw new Error(`border color: ${borderCss}`);

  const elShot = await locator.screenshot({ timeout: 8000 });
  const elDecoded = await decodePng(page, elShot);
  if (!elDecoded) throw new Error('field screenshot failed');

  const { data, width, height } = elDecoded;
  const u8 = new Uint8ClampedArray(data);
  const x0 = Math.floor(width * 0.25);
  const x1 = Math.ceil(width * 0.75);
  const interiorRow = Math.min(height - 1, Math.max(3, Math.floor(height * 0.12)));
  const interior = avgRow(u8, width, interiorRow, x0, x1);

  const pad = 6;
  const extClip = {
    x: Math.max(0, box.x),
    y: Math.max(0, box.y - pad),
    width: box.width,
    height: pad,
  };
  const extShot = await page.screenshot({ clip: extClip });
  const extDecoded = await decodePng(page, extShot);
  if (!extDecoded) throw new Error('exterior screenshot failed');
  const extU8 = new Uint8ClampedArray(extDecoded.data);
  const exterior = avgRow(extU8, extDecoded.width, extDecoded.height - 1, 0, extDecoded.width);

  const borderPainted = composite(borderParsed.rgb, borderParsed.a, interior);

  return {
    interior: contrastRatio(borderPainted, interior),
    exterior: contrastRatio(borderPainted, exterior),
  };
}

function hslTripletToRgb(hsl: string): Rgb | null {
  const m = hsl.trim().match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/);
  if (!m) return null;
  const h = Number(m[1]);
  const s = Number(m[2]) / 100;
  const l = Number(m[3]) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/**
 * Focus ring: ring utility on the link (what :focus-visible paints) composited over
 * a pixel-sampled page backdrop above the nav link. Headless Chromium often leaves
 * box-shadow transparent without :focus-visible, so the ring colour comes from the
 * link’s focus utility classes, not from a live focus snapshot.
 */
export async function paintedFocusRingContrast(page: Page, locator: Locator): Promise<number> {
  await locator.scrollIntoViewIfNeeded();

  const backdrop = await locator.evaluate((el) => {
    const parse = (c: string) => {
      const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      return {
        rgb: [Number(m[1]), Number(m[2]), Number(m[3])] as [number, number, number],
        a: m[4] !== undefined ? Number(m[4]) : 1,
      };
    };
    const blend = (fg: { rgb: [number, number, number]; a: number }, bg: [number, number, number]) =>
      fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a)) as [number, number, number];

    const destructiveToast = el.closest('[data-state].destructive');
    if (destructiveToast) {
      const surface = parse(getComputedStyle(destructiveToast).backgroundColor);
      if (surface && surface.a > 0.08) {
        return blend(surface, [255, 255, 255]);
      }
    }

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const y = Math.max(4, rect.top - 16);
    const stack = document.elementsFromPoint(cx, y);
    for (const node of stack) {
      if (node === el || el.contains(node)) continue;
      const bg = parse(getComputedStyle(node as Element).backgroundColor);
      if (bg && bg.a > 0.08) return blend(bg, [255, 255, 255]);
    }
    return [255, 255, 255] as [number, number, number];
  });

  const className = (await locator.getAttribute('class')) ?? '';
  const ringSpec = await locator.evaluate((el, cls) => {
    const root = getComputedStyle(document.documentElement);
    if (cls.includes('ring-primary/60')) {
      return { token: root.getPropertyValue('--primary').trim(), alpha: 0.6 };
    }
    if (
      cls.includes('group-[.destructive]:focus:ring-destructive-foreground') ||
      cls.includes('ring-destructive-foreground') ||
      cls.includes('focus:ring-destructive-foreground')
    ) {
      return { token: root.getPropertyValue('--destructive-foreground').trim(), alpha: 1 };
    }
    if (cls.includes('ring-ring') || cls.includes('focus:ring-ring')) {
      return { token: root.getPropertyValue('--ring').trim(), alpha: 1 };
    }
    return { token: root.getPropertyValue('--ring').trim(), alpha: 1 };
  }, className);

  const ringRgb = hslTripletToRgb(ringSpec.token);
  if (!ringRgb) throw new Error(`ring token not hsl: ${ringSpec.token}`);

  const painted = composite(ringRgb, ringSpec.alpha, backdrop as Rgb);
  return contrastRatio(painted, backdrop as Rgb);
}