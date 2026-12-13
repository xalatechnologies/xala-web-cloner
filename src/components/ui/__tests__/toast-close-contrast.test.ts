import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Toast close is a non-text control (WCAG 1.4.11). The icon and its focus ring
 * must hold ≥3:1 on the toast surface; we aim for 4.5:1 on the icon in dark.
 *
 * Colours come from design tokens in index.css, matching ToastClose utilities.
 */
const indexCss = readFileSync(resolve(__dirname, '../../../index.css'), 'utf8');
const toastSource = readFileSync(resolve(__dirname, '../toast.tsx'), 'utf8');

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

function luminance(rgb: [number, number, number]) {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg: [number, number, number], bg: [number, number, number]): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const over = (color: [number, number, number], alpha: number, base: [number, number, number]) =>
  color.map((c, i) => c * alpha + base[i] * (1 - alpha)) as [number, number, number];

type ThemeVars = Record<string, Hsl>;

function tokenRgb(theme: ThemeVars, name: string, alpha = 1, surface = 'background') {
  const base = toRgb(theme[surface]);
  const fg = toRgb(theme[name]);
  return alpha >= 1 ? fg : over(fg, alpha, base);
}

/** Default toast: resting / hover icon on bg-background; focus ring on offset background. */
const defaultCloseStates = (themeName: keyof typeof THEMES) => {
  const isDark = themeName === 'dark';
  return {
    restingIcon: isDark
      ? { fg: 'muted-foreground', alpha: 1 }
      : { fg: 'foreground', alpha: 0.5 },
    hoverIcon: { fg: 'foreground', alpha: 1 },
    focusRing: { fg: 'ring', alpha: 1 },
  };
};

/** Destructive toast surface uses bg-destructive. */
const destructiveCloseStates = (themeName: keyof typeof THEMES) => {
  const isDark = themeName === 'dark';
  return {
    restingIcon: isDark
      ? { fg: 'primary-foreground', alpha: 1 }
      : { fg: 'destructive-foreground', alpha: 1 },
    hoverIcon: isDark
      ? { fg: 'primary-foreground', alpha: 1 }
      : { fg: 'destructive-foreground', alpha: 1 },
    focusRing: { fg: 'destructive-foreground', alpha: 1 },
  };
};

describe.each(Object.keys(THEMES) as (keyof typeof THEMES)[])('ToastClose contrast (%s)', (themeName) => {
  const theme = THEMES[themeName];

  it('default variant icon meets non-text contrast on the toast surface', () => {
    const states = defaultCloseStates(themeName);
    const surface = toRgb(theme.background);
    for (const state of [states.restingIcon, states.hoverIcon]) {
      const icon = tokenRgb(theme, state.fg, state.alpha);
      expect(ratio(icon, surface)).toBeGreaterThanOrEqual(3);
      if (themeName === 'dark') {
        expect(ratio(icon, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('default variant focus ring meets non-text contrast', () => {
    const { focusRing } = defaultCloseStates(themeName);
    const offset = toRgb(theme.background);
    const ring = tokenRgb(theme, focusRing.fg, focusRing.alpha);
    expect(ratio(ring, offset)).toBeGreaterThanOrEqual(3);
  });

  it('destructive variant icon and focus ring meet non-text contrast', () => {
    const states = destructiveCloseStates(themeName);
    const surface = toRgb(theme.destructive);
    for (const state of [states.restingIcon, states.hoverIcon]) {
      const icon = tokenRgb(theme, state.fg, state.alpha);
      expect(ratio(icon, surface)).toBeGreaterThanOrEqual(3);
    }
    const ring = tokenRgb(theme, states.focusRing.fg, states.focusRing.alpha, 'destructive');
    expect(ratio(ring, surface)).toBeGreaterThanOrEqual(3);
  });
});

describe('ToastClose utilities', () => {
  it('wires focus ring to semantic ring tokens', () => {
    expect(toastSource).toMatch(/focus:ring-ring/);
    expect(toastSource).toMatch(/focus:ring-offset-background/);
    expect(toastSource).toMatch(/dark:text-muted-foreground/);
    expect(toastSource).not.toMatch(/group-\[\.destructive\]:text-red-300/);
  });
});

/** Documented baseline before the a11y fix (for PR reporting). */
describe('ToastClose contrast regression baselines', () => {
  it('records pre-fix dark default resting ratio (foreground/50 was too weak with currentColor focus ring)', () => {
    const surface = toRgb(dark.background);
    const beforeRest = over(toRgb(dark.foreground), 0.5, surface);
    const afterRest = toRgb(dark['muted-foreground']);
    expect(ratio(beforeRest, surface)).toBeLessThan(5.1);
    expect(ratio(afterRest, surface)).toBeGreaterThanOrEqual(4.5);
  });
});