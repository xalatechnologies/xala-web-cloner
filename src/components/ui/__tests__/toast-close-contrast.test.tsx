import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as ToastPrimitives from '@radix-ui/react-toast';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ToastClose } from '../toast';
import {
  pickVisibleElementOpacity,
  resolveCloseStates,
  type CloseVariant,
} from './toast-close-class-spec';

/**
 * Toast close is a non-text control (WCAG 1.4.11). The icon and its focus ring
 * must hold ≥3:1 on the toast surface; we aim for 4.5:1 on the icon in dark.
 */
const indexCss = readFileSync(resolve(__dirname, '../../../index.css'), 'utf8');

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

function visibleIconContrast(
  theme: ThemeVars,
  themeName: keyof typeof THEMES,
  className: string,
  variant: CloseVariant,
  interaction: 'restingIcon' | 'hoverIcon',
) {
  const states = resolveCloseStates(className, themeName, variant);
  const spec = states[interaction];
  const surface = toRgb(theme[states.iconSurface]);
  const iconRgb = toRgb(theme[spec.token]);
  const effectiveAlpha = Math.min(1, spec.alpha * states.visibleElementOpacity);
  const painted = over(iconRgb, effectiveAlpha, surface);
  return ratio(painted, surface);
}

function renderToastCloseClassName(variant: CloseVariant): string {
  const groupClass = variant === 'destructive' ? 'group destructive' : 'group';
  const { container } = render(
    <ToastPrimitives.Provider>
      <div className={groupClass}>
        <ToastClose />
      </div>
    </ToastPrimitives.Provider>,
  );
  const button = container.querySelector('button[toast-close]');
  if (!button) throw new Error('ToastClose button not rendered');
  return button.className;
}

const toastCloseClassName = renderToastCloseClassName('default');

describe('ToastClose class contract', () => {
  it('parses every theme/variant state from the rendered className', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const variant of ['default', 'destructive'] as const) {
        expect(() => resolveCloseStates(toastCloseClassName, theme, variant)).not.toThrow();
      }
    }
  });

  it('fails when a required resting colour utility is removed', () => {
    const stripped = toastCloseClassName
      .replace('dark:text-muted-foreground', '')
      .replace('text-foreground/50', '');
    expect(() => resolveCloseStates(stripped, 'dark', 'default')).toThrow(/no text colour/);
  });

  it('drops contrast below 7:1 when dark resting colour reverts to foreground/50', () => {
    const reverted = toastCloseClassName
      .replace('dark:text-muted-foreground', 'dark:text-foreground/50');
    const value = visibleIconContrast(dark, 'dark', reverted, 'default', 'restingIcon');
    expect(value).toBeLessThan(7);
  });

  it('fails contrast when dark:opacity-40 is applied while visible', () => {
    const faded = `${toastCloseClassName} dark:opacity-40`;
    expect(pickVisibleElementOpacity(faded, 'dark')).toBe(0.4);
    const value = visibleIconContrast(dark, 'dark', faded, 'default', 'restingIcon');
    expect(value).toBeLessThan(7);
  });
});

describe.each(Object.keys(THEMES) as (keyof typeof THEMES)[])('ToastClose contrast (%s)', (themeName) => {
  const theme = THEMES[themeName];

  const contrastIcon = (
    variant: CloseVariant,
    interaction: 'restingIcon' | 'hoverIcon',
    className = toastCloseClassName,
  ) => visibleIconContrast(theme, themeName, className, variant, interaction);

  it('default variant icon meets non-text contrast on the toast surface', () => {
    for (const interaction of ['restingIcon', 'hoverIcon'] as const) {
      const value = contrastIcon('default', interaction);
      expect(value).toBeGreaterThanOrEqual(3);
      if (themeName === 'dark' && interaction === 'restingIcon') {
        expect(value).toBeGreaterThanOrEqual(7);
      }
      if (themeName === 'dark' && interaction === 'hoverIcon') {
        expect(value).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('default variant focus ring meets non-text contrast', () => {
    const states = resolveCloseStates(toastCloseClassName, themeName, 'default');
    const offset = toRgb(theme[states.focusRingOffsetSurface]);
    const ring = tokenRgb(theme, states.focusRing.token, states.focusRing.alpha);
    expect(ratio(ring, offset)).toBeGreaterThanOrEqual(3);
  });

  it('destructive variant icon and focus ring meet non-text contrast', () => {
    const states = resolveCloseStates(toastCloseClassName, themeName, 'destructive');
    const surface = toRgb(theme[states.iconSurface]);
    for (const interaction of ['restingIcon', 'hoverIcon'] as const) {
      const spec = states[interaction];
      const iconRgb = toRgb(theme[spec.token]);
      const painted = over(
        iconRgb,
        Math.min(1, spec.alpha * states.visibleElementOpacity),
        surface,
      );
      expect(ratio(painted, surface)).toBeGreaterThanOrEqual(3);
    }
    const ring = tokenRgb(theme, states.focusRing.token, states.focusRing.alpha);
    expect(ratio(ring, surface)).toBeGreaterThanOrEqual(3);
  });
});