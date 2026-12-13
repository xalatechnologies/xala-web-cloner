/**
 * Derives contrast-relevant colours from ToastClose's merged className so token
 * tests stay tied to the real utilities in toast.tsx.
 */

export type CloseTheme = 'light' | 'dark';
export type CloseVariant = 'default' | 'destructive';
export type TextSpec = { token: string; alpha: number };

export type ResolvedCloseStates = {
  restingIcon: TextSpec;
  hoverIcon: TextSpec;
  focusRing: TextSpec;
  focusRingOffsetSurface: 'background' | 'destructive';
  iconSurface: 'background' | 'destructive';
  /** Opacity when the dismiss control is shown (after group-hover / focus). */
  visibleElementOpacity: number;
};

const TEXT_RE =
  /^(?:(group-\[\.destructive\]):)?(?:(dark):)?(?:(hover|focus):)?text-([a-z]+(?:-[a-z]+)*)(?:\/(\d+))?$/;
const RING_RE =
  /^(?:(group-\[\.destructive\]):)?(?:(dark):)?focus:ring-(?!offset)(\d+|[a-z]+(?:-[a-z]+)*)$/;
const RING_OFFSET_RE = /^(?:(group-\[\.destructive\]):)?focus:ring-offset-([a-z]+(?:-[a-z]+)*)$/;
const OPACITY_RE =
  /^(?:(group-\[\.destructive\]):)?(?:(dark):)?(?:(hover|focus|group-hover):)?opacity-(\d+)$/;

type ParsedText = {
  destructive: boolean;
  dark: boolean;
  pseudo: 'none' | 'hover' | 'focus';
  token: string;
  alpha: number;
  index: number;
};

function parseTextClasses(className: string): ParsedText[] {
  const out: ParsedText[] = [];
  className.split(/\s+/).forEach((raw, index) => {
    const m = raw.match(TEXT_RE);
    if (!m) return;
    out.push({
      destructive: m[1] === 'group-[.destructive]',
      dark: m[2] === 'dark',
      pseudo: (m[3] as ParsedText['pseudo']) ?? 'none',
      token: m[4],
      alpha: m[5] !== undefined ? Number(m[5]) / 100 : 1,
      index,
    });
  });
  return out;
}

function parseOpacityClasses(className: string): ParsedOpacity[] {
  const out: ParsedOpacity[] = [];
  className.split(/\s+/).forEach((raw, index) => {
    const m = raw.match(OPACITY_RE);
    if (!m) return;
    out.push({
      destructive: m[1] === 'group-[.destructive]',
      dark: m[2] === 'dark',
      pseudo: (m[3] as ParsedOpacity['pseudo']) ?? 'none',
      value: Number(m[4]) / 100,
      index,
    });
  });
  return out;
}

/**
 * Opacity when the toast group is hovered (how the pixel e2e samples the dismiss control).
 * Utilities are applied in merged class order; the last matching rule wins. When a
 * `group-hover:opacity-*` utility is present it models the hovered toast (the close
 * is visible); any later theme opacity utility still applies on top.
 */
export function pickVisibleElementOpacity(className: string, theme: CloseTheme): number {
  let opacity = 1;
  let sawGroupHover = false;
  for (const raw of className.split(/\s+/)) {
    const m = raw.match(OPACITY_RE);
    if (!m || m[1] === 'group-[.destructive]') continue;
    if ((m[2] === 'dark') !== (theme === 'dark')) continue;
    const pseudo = m[3] ?? 'none';
    if (pseudo === 'hover' || pseudo === 'focus') continue;
    if (pseudo === 'group-hover') {
      sawGroupHover = true;
      opacity = Number(m[4]) / 100;
    } else if (!sawGroupHover || pseudo !== 'none') {
      opacity = Number(m[4]) / 100;
    }
  }
  return opacity;
}

function pickTextColor(
  className: string,
  theme: CloseTheme,
  variant: CloseVariant,
  interaction: 'rest' | 'hover',
): TextSpec {
  const candidates = parseTextClasses(className).filter((rule) => {
    if (rule.destructive !== (variant === 'destructive')) return false;
    if (rule.dark !== (theme === 'dark')) return false;
    if (interaction === 'hover') {
      return rule.pseudo === 'hover';
    }
    return rule.pseudo === 'none';
  });

  if (!candidates.length) {
    throw new Error(`no text colour for ${variant}/${theme}/${interaction} in: ${className}`);
  }

  const best = candidates[candidates.length - 1];
  return { token: best.token, alpha: best.alpha };
}

function pickFocusRing(
  className: string,
  variant: CloseVariant,
): { ring: TextSpec; offsetSurface: 'background' | 'destructive' } {
  const tokens = className.split(/\s+/);
  let ringToken: string | undefined;
  let offsetToken: string | undefined;

  for (const raw of tokens) {
    const ring = raw.match(RING_RE);
    if (ring && (ring[1] === 'group-[.destructive]') === (variant === 'destructive')) {
      const token = ring[3];
      if (token !== '2' && token !== '1') {
        ringToken = token;
      }
    }
    const off = raw.match(RING_OFFSET_RE);
    if (off && (off[1] === 'group-[.destructive]') === (variant === 'destructive')) {
      offsetToken = off[2];
    }
  }

  if (!ringToken) {
    throw new Error(`no focus ring token for ${variant} in: ${className}`);
  }

  const offsetSurface: 'background' | 'destructive' =
    offsetToken === 'destructive' ? 'destructive' : 'background';

  return { ring: { token: ringToken, alpha: 1 }, offsetSurface };
}

export function resolveCloseStates(
  className: string,
  theme: CloseTheme,
  variant: CloseVariant,
): ResolvedCloseStates {
  const iconSurface = variant === 'destructive' ? 'destructive' : 'background';
  const { ring, offsetSurface } = pickFocusRing(className, variant);

  return {
    iconSurface,
    restingIcon: pickTextColor(className, theme, variant, 'rest'),
    hoverIcon: pickTextColor(className, theme, variant, 'hover'),
    focusRing: ring,
    focusRingOffsetSurface: offsetSurface,
    visibleElementOpacity: pickVisibleElementOpacity(className, theme),
  };
}