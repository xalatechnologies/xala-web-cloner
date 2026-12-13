import { hyphenateServicePageTitle } from '@/utils/text-hyphenation';

/**
 * Visible Norwegian service detail H1 (soft hyphens). JSON-LD, meta, and
 * breadcrumbs use the plain `title` from service-pages.json.
 */
export function serviceHeadingTitle(_slug: string, title: string, language: string): string {
  return hyphenateServicePageTitle(title, language);
}