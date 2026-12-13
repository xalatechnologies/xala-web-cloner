/**
 * Whole-site search for the English site.
 *
 * The Norwegian header search hands queries to /blogg, which searches articles
 * and the static pages. English has no articles, so it needs an index of its
 * own over what English visitors can actually open: the pages, the service and
 * product pages, and the case studies — each in English, from the same data the
 * pages render, so a result and its destination cannot disagree.
 *
 * Paths are in Norwegian form (`/tjenester/x`); the localized Link puts them
 * under /en. Ranking mirrors lib/search/pages: title hits first, then whole
 * words, then declared order.
 */
import servicePages from '@/data/service-pages.json';
import productsData from '@/data/products.json';
import { caseStudies } from '@/data/case-studies';
import { localizeCaseStudy } from '@/data/case-studies/localized';
import { sitePages } from '@/lib/search/pages';
import { getPageSEO, type PageId } from '@/components/seo/seoContent';
import type { Language } from '@/components/seo/seoContent';

export type SearchKind = 'page' | 'service' | 'product' | 'case';

export interface SearchResult {
  path: string;
  title: string;
  description: string;
  kind: SearchKind;
}

interface Entry extends SearchResult {
  haystack: string;
}

interface ServiceCopy { title: string; intro: string; metaDescription?: string; features?: string[] }

const entry = (result: SearchResult, extra = ''): Entry => ({
  ...result,
  haystack: `${result.title} ${result.description} ${extra} ${result.path}`.toLowerCase(),
});

const cache = new Map<Language, Entry[]>();

function buildIndex(language: Language): Entry[] {
  const pages: Entry[] = sitePages(language)
    // The blog is Norwegian-only and the search page is this page.
    .filter((page) => page.path !== '/blogg')
    .map((page) => {
      const seo = getPageSEO(routeId(page.path), language);
      return entry({ ...page, kind: 'page' }, seo.keywords);
    });

  const services: Entry[] = Object.values(servicePages as Record<string, Record<string, unknown> & { slug: string }>)
    .map((page) => {
      const copy = (page[language] ?? page.no) as ServiceCopy;
      return entry(
        { path: `/tjenester/${page.slug}`, title: copy.title, description: copy.metaDescription ?? copy.intro, kind: 'service' },
        `${copy.intro} ${(copy.features ?? []).join(' ')}`,
      );
    });

  const products: Entry[] = (productsData[language as 'no' | 'en'] ?? productsData.no)
    .filter((product) => product.slug)
    .map((product) =>
      entry(
        { path: `/produkter/${product.slug}`, title: product.title, description: product.description, kind: 'product' },
        (product.features ?? []).join(' '),
      ),
    );

  const cases: Entry[] = caseStudies
    .filter((study) => study.slug)
    .map((study) => {
      const localized = localizeCaseStudy(study, language);
      return entry(
        {
          path: `/caser/${study.slug}`,
          title: localized.title,
          description: localized.card?.excerpt ?? localized.summary,
          kind: 'case',
        },
        `${localized.client} ${localized.industry} ${localized.subtitle ?? ''}`,
      );
    });

  return [...pages, ...services, ...products, ...cases];
}

const PAGE_IDS: Record<string, PageId> = {
  '/': 'home', '/tjenester': 'services', '/produkter': 'products', '/caser': 'cases', '/priser': 'pricing',
  '/slik-vi-jobber': 'process', '/teknologi': 'technology', '/faq': 'faq', '/om-oss': 'about',
  '/kontakt': 'contact', '/book-demo': 'bookDemo', '/karriere': 'careers', '/transparens': 'transparens',
  '/status': 'status', '/privacy': 'privacy', '/terms': 'terms', '/cookies': 'cookies',
};
const routeId = (path: string): PageId => PAGE_IDS[path] ?? 'home';

function indexFor(language: Language): Entry[] {
  let index = cache.get(language);
  if (!index) {
    index = buildIndex(language);
    cache.set(language, index);
  }
  return index;
}

const WORD = /[\p{L}\p{N}]{2,}/gu;
const strip = ({ path, title, description, kind }: Entry): SearchResult => ({ path, title, description, kind });

/** Every word of the query must appear, so "licensing portal" finds the licensing portal. */
export function searchSite(query: string, language: Language = 'en'): SearchResult[] {
  const words = query.trim().toLowerCase().match(WORD) ?? [];
  if (!words.length) return [];
  const phrase = words.join(' ');

  const score = (item: Entry): number => {
    const title = item.title.toLowerCase();
    const wholeWords: string[] = item.haystack.match(WORD) ?? [];
    let points = 0;
    if (title.includes(phrase)) points += 4;
    if (words.every((w) => title.includes(w))) points += 2;
    if (words.every((w) => wholeWords.includes(w))) points += 1;
    return points;
  };

  return indexFor(language)
    .filter((item) => words.every((w) => item.haystack.includes(w)))
    .map((item, order) => ({ item, order, points: score(item) }))
    .sort((a, b) => b.points - a.points || a.order - b.order)
    .map(({ item }) => strip(item));
}

/** What to offer when a query matches nothing. */
export function suggestedResults(language: Language = 'en', limit = 6): SearchResult[] {
  return indexFor(language)
    .filter((item) => item.kind === 'page')
    .slice(0, limit)
    .map(strip);
}
