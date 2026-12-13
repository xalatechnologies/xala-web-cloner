/**
 * URL <-> language, in one place.
 *
 * Norwegian lives at the unprefixed URLs it always had; English lives under
 * /en. The URL is the only source of truth for language, so a link, a crawler
 * and a reload all agree. The blog is Norwegian-only and is never prefixed.
 */
export type SiteLocale = 'no' | 'en';

export const LOCALES: readonly SiteLocale[] = ['no', 'en'];
export const EN_PREFIX = '/en';

/** Sections that exist in Norwegian only; they are never given an /en twin. */
const NORWEGIAN_ONLY = /^\/blogg(\/|$)/;

export function localeFromPath(pathname: string): SiteLocale {
  return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? 'en' : 'no';
}

/** '/en/kontakt' -> '/kontakt', '/en' -> '/'. Unprefixed paths pass through. */
export function stripLocale(pathname: string): string {
  if (localeFromPath(pathname) !== 'en') return pathname;
  return pathname.slice(EN_PREFIX.length) || '/';
}

export function hasEnglishTwin(pathname: string): boolean {
  return !NORWEGIAN_ONLY.test(stripLocale(pathname));
}

/** Puts an internal path into the given language. External targets pass through. */
export function withLocale(path: string, locale: SiteLocale): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const bare = stripLocale(path.split(/[?#]/)[0]);
  const tail = path.slice(path.split(/[?#]/)[0].length);
  if (locale === 'no' || NORWEGIAN_ONLY.test(bare)) return `${bare}${tail}`;
  return `${bare === '/' ? EN_PREFIX : `${EN_PREFIX}${bare}`}${tail}`;
}

/** The same page in another language, for the switcher and hreflang. */
export function switchLocalePath(pathname: string, target: SiteLocale): string {
  return withLocale(stripLocale(pathname), target);
}
