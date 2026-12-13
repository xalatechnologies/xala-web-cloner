import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The product visual language, enforced (docs/visual-language.md §3, §11, §13).
 *
 * Reads the real CSS and checks the contract rather than a copy of it, so a
 * palette edit that breaks contrast, a semantic token that points at nothing, or
 * a baseline that quietly loses its focus rule fails here instead of in review.
 */
const STYLES = resolve(__dirname, '..');
const read = (file: string) => readFileSync(resolve(STYLES, file), 'utf8');
const indexCss = readFileSync(resolve(STYLES, '..', 'index.css'), 'utf8');

type Hsl = [number, number, number];

function block(source: string, selector: string): string {
  const start = source.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`no ${selector} block`);
  return source.slice(start, source.indexOf('\n}', start));
}

function hslVars(css: string): Record<string, Hsl> {
  const vars: Record<string, Hsl> = {};
  for (const m of css.matchAll(/--([a-z0-9-]+):\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/g)) {
    vars[m[1]] = [Number(m[2]), Number(m[3]), Number(m[4])];
  }
  return vars;
}

const light = hslVars(block(indexCss, ':root'));
// The dark block overrides only what differs, so start from light.
const dark = { ...light, ...hslVars(block(indexCss, '.dark')) };
const THEMES = { light, dark } as const;

function toRgb([h, s, l]: Hsl): [number, number, number] {
  const sat = s / 100;
  const lig = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

const luminance = (rgb: [number, number, number]) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

function ratio(a: [number, number, number], b: [number, number, number]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `color` at `alpha` over `base`: how a tinted status surface actually renders. */
const over = (color: [number, number, number], alpha: number, base: [number, number, number]) =>
  color.map((c, i) => c * alpha + base[i] * (1 - alpha)) as [number, number, number];

describe.each(Object.entries(THEMES))('contrast: %s theme', (_name, v) => {
  const rgb = (token: string) => {
    expect(v[token], `--${token} is defined`).toBeDefined();
    return toRgb(v[token]);
  };

  // WCAG 1.4.3: 4.5:1 for normal text, against the surfaces it sits on.
  const TEXT: [string, string][] = [
    ['foreground', 'background'],
    ['foreground', 'card'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'card'],
    ['muted-foreground', 'muted'],
    ['primary', 'background'],
    ['primary', 'card'],
    ['primary-foreground', 'primary'],
    ['secondary-foreground', 'secondary'],
    ['accent-foreground', 'accent'],
    ['destructive-foreground', 'destructive'],
    ['success-foreground', 'success'],
    ['info-foreground', 'info'],
    ['warning-foreground', 'warning'],
    // Status colours used as text on the page.
    ['destructive', 'background'],
    ['success', 'background'],
    ['info', 'background'],
  ];
  it.each(TEXT)('%s on %s is at least 4.5:1', (fg, bg) => {
    expect(ratio(rgb(fg), rgb(bg))).toBeGreaterThanOrEqual(4.5);
  });

  // WCAG 1.4.11: 3:1 for the cues that identify a control and its focus.
  const NON_TEXT: [string, string][] = [
    ['ring', 'background'],
    ['ring', 'card'],
    ['input', 'background'],
    ['input', 'card'],
  ];
  it.each(NON_TEXT)('%s on %s is at least 3:1', (fg, bg) => {
    expect(ratio(rgb(fg), rgb(bg))).toBeGreaterThanOrEqual(3);
  });

  // Status text on its own tinted surface, with the alpha the tokens really use.
  const tintAlpha = (status: string) =>
    Number(read('visual-language.css').match(new RegExp(`--vl-status-${status}-bg:[^;]*/\\s*([\\d.]+)\\)`))?.[1]);
  it.each([
    ['destructive', 'danger'],
    ['success', 'success'],
    ['info', 'info'],
  ] as const)('%s text holds 4.5:1 on its tint', (token, status) => {
    const tint = over(rgb(token), tintAlpha(status), rgb('background'));
    expect(ratio(rgb(token), tint)).toBeGreaterThanOrEqual(4.5);
  });

  it('warning text holds 4.5:1 on its tint (dark brown on light, bright on dark)', () => {
    const tint = over(rgb('warning'), tintAlpha('warning'), rgb('background'));
    const text = _name === 'dark' ? 'warning' : 'warning-foreground';
    expect(ratio(rgb(text), tint)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('semantic token layer', () => {
  const semantic = read('visual-language.css');
  const declared = new Set([...semantic.matchAll(/--(vl-[a-z0-9-]+):/g)].map((m) => m[1]));

  it('declares every family the standard names', () => {
    for (const family of [
      'surface', 'text', 'border', 'action', 'selection', 'status', 'focus',
      'type', 'space', 'radius', 'control', 'layout', 'elevation', 'motion', 'layer', 'data',
    ]) {
      expect([...declared].some((name) => name.startsWith(`vl-${family}-`)), family).toBe(true);
    }
  });

  it('aliases only reference tokens that exist in both themes', () => {
    const known = (theme: Record<string, Hsl>) => new Set(Object.keys(theme));
    const other = new Set([...indexCss.matchAll(/--([a-z0-9-]+):/g)].map((m) => m[1]));
    for (const m of semantic.matchAll(/hsl\(var\(--([a-z0-9-]+)\)/g)) {
      expect(known(light).has(m[1]), `--${m[1]} (light)`).toBe(true);
      expect(known(dark).has(m[1]), `--${m[1]} (dark)`).toBe(true);
    }
    for (const m of semantic.matchAll(/var\(--((?!vl-)[a-z0-9-]+)\)/g)) {
      expect(other.has(m[1]), `--${m[1]} is defined`).toBe(true);
    }
  });

  it('holds no raw colour values: screens consume roles, the palette lives in index.css', () => {
    const withoutComments = semantic.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(withoutComments).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(withoutComments).not.toMatch(/\brgba?\(/);
  });

  it('keeps layers ordered, with the site\'s existing z-index values', () => {
    const layer = (name: string) => Number(semantic.match(new RegExp(`--vl-layer-${name}:\\s*(\\d+)`))?.[1]);
    const order = ['base', 'raised', 'sticky', 'popover', 'modal', 'notification'].map(layer);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(layer('modal')).toBe(50);
  });
});

describe('global baseline', () => {
  const baseline = read('baseline.css');

  it('is imported site-wide, not by a single app', () => {
    expect(indexCss).toContain("./styles/visual-language.css");
    expect(indexCss).toContain("./styles/baseline.css");
  });

  it.each([
    ['visible keyboard focus', /:focus-visible\s*{[^}]*outline:/],
    ['reduced motion', /prefers-reduced-motion:\s*reduce/],
    ['coarse-pointer targets', /pointer:\s*coarse[\s\S]*min-height:\s*var\(--vl-control-comfortable\)/],
    ['forced colours', /forced-colors:\s*active/],
    ['print', /@media print/],
  ])('covers %s', (_label, pattern) => {
    expect(baseline).toMatch(pattern);
  });

  it('does not override a high-contrast user\'s palette with a blanket border', () => {
    expect(read('digilist-root.css')).not.toMatch(/border:\s*2px solid currentColor\s*!important/);
    expect(baseline).not.toMatch(/!important[\s\S]{0,40}currentColor/);
  });
});
