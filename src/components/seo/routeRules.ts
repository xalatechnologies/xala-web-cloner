import { SITE_ORIGIN } from '@/lib/blog/seo';
import type { Language, PageId } from './seoContent';
import { hasEnglishTwin, localeFromPath, stripLocale, switchLocalePath } from '@/lib/locale-path';

/**
 * Maps a URL path to the SEO copy and head-tag behaviour for that route.
 *
 * Kept apart from RouteSEO.tsx so the component file exports only a component
 * (react-refresh) and so these rules can be unit-tested without rendering.
 */
export interface RouteRule {
  pattern: RegExp;
  pageId: PageId;
  ogType?: 'website' | 'article';
  noIndex?: boolean;
  /** The page renders its own <Helmet>; RouteSEO must not compete with it. */
  selfManaged?: boolean;
}

export const ROUTE_RULES: RouteRule[] = [
  { pattern: /^\/$/, pageId: 'home' },
  { pattern: /^\/tjenester\/?$/, pageId: 'services' },
  // The landing pages own their head tags, including Service and FAQPage schema.
  { pattern: /^\/tjenester\/[^/]+\/?$/, pageId: 'services', selfManaged: true },
  { pattern: /^\/produkter\/?$/, pageId: 'products' },
  // The product pages own their head tags, including SoftwareApplication schema.
  { pattern: /^\/produkter\/[^/]+\/?$/, pageId: 'products', selfManaged: true },
  { pattern: /^\/caser\/?$/, pageId: 'cases', selfManaged: true },
  { pattern: /^\/caser\/[^/]+\/?$/, pageId: 'caseStudy', ogType: 'article', selfManaged: true },
  // Alias: same copy as /caser, but canonicalFor rewrites the URL.
  { pattern: /^\/use-cases\/?$/, pageId: 'cases' },
  { pattern: /^\/slik-vi-jobber\/?$/, pageId: 'process' },
  { pattern: /^\/priser\/?$/, pageId: 'pricing' },
  // Alias: same copy as /priser, but canonicalFor rewrites the URL.
  { pattern: /^\/pris\/?$/, pageId: 'pricing' },
  { pattern: /^\/faq\/?$/, pageId: 'faq' },
  { pattern: /^\/status\/?$/, pageId: 'status' },
  { pattern: /^\/transparens\/?$/, pageId: 'transparens' },
  // Alias: same copy as /transparens, but canonicalFor rewrites the URL.
  { pattern: /^\/transparency\/?$/, pageId: 'transparens' },
  { pattern: /^\/teknologi\/?$/, pageId: 'technology' },
  { pattern: /^\/om-oss\/?$/, pageId: 'about' },
  { pattern: /^\/kontakt\/?$/, pageId: 'contact' },
  { pattern: /^\/book-demo\/?$/, pageId: 'bookDemo' },
  { pattern: /^\/karriere\/?$/, pageId: 'careers' },
  { pattern: /^\/blogg\/?$/, pageId: 'blog', selfManaged: true },
  { pattern: /^\/blogg\/[^/]+\/?$/, pageId: 'blogPost', ogType: 'article', selfManaged: true },
  // English site search: results, not content. The page sets its own noindex.
  { pattern: /^\/search\/?$/, pageId: 'blog', noIndex: true, selfManaged: true },
  { pattern: /^\/privacy\/?$/, pageId: 'privacy' },
  // Alias: same copy as /privacy, but canonicalFor rewrites the URL.
  { pattern: /^\/personvern\/?$/, pageId: 'privacy' },
  { pattern: /^\/terms\/?$/, pageId: 'terms' },
  { pattern: /^\/cookies\/?$/, pageId: 'cookies' },
];

/** Anything unmatched is the 404 page, which must never be indexed. */
export const NOT_FOUND_RULE: RouteRule = { pattern: /.*/, pageId: 'notFound', noIndex: true };

export function resolveRoute(pathname: string): RouteRule {
  const bare = stripLocale(pathname);
  return ROUTE_RULES.find((rule) => rule.pattern.test(bare)) ?? NOT_FOUND_RULE;
}

/** i18next hands back tags like 'nb-NO' or 'en-GB'; collapse to our three. */
export function normalizeLanguage(raw: string | undefined): Language {
  const lang = raw?.toLowerCase() ?? 'no';
  if (lang.startsWith('ar')) return 'ar';
  if (lang.startsWith('en')) return 'en';
  return 'no';
}

/** Short aliases that must not get a canonical of their own. */
export const CANONICAL_ALIASES: Record<string, string> = {
  '/pris': '/priser',
  '/transparency': '/transparens',
  '/personvern': '/privacy',
  '/use-cases': '/caser',
};

export function canonicalFor(pathname: string): string {
  const locale = localeFromPath(pathname);
  const bare = stripLocale(pathname);
  const trimmed = bare !== '/' && bare.endsWith('/') ? bare.slice(0, -1) : bare;
  const path = CANONICAL_ALIASES[trimmed] ?? trimmed;
  return `${SITE_ORIGIN}${locale === 'en' ? switchLocalePath(path, 'en') : path}`.replace(/\/$/, '');
}

/**
 * hreflang targets for a page: both languages, or only Norwegian where no
 * English twin exists (the blog). Never advertises a language that is absent.
 */
export function alternatesFor(pathname: string): { nb: string; en?: string } | undefined {
  // English-only search results: no Norwegian twin to point at, and noindex anyway.
  if (/^\/search\/?$/.test(stripLocale(pathname))) return undefined;
  const bare = canonicalFor(stripLocale(pathname)).slice(SITE_ORIGIN.length) || '/';
  const nb = canonicalFor(bare);
  return hasEnglishTwin(bare) ? { nb, en: canonicalFor(switchLocalePath(bare, 'en')) } : { nb };
}
