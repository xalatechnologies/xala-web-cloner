import { compoundTitle } from '@/components/tjenester/compoundTitle';

/**
 * Visible Norwegian service detail H1 (soft hyphens at compound boundaries).
 * JSON-LD, meta, and breadcrumbs use the plain `title` from service-pages.json.
 */
export function serviceHeadingTitle(_slug: string, title: string, language: string): string {
  return compoundTitle(title, language);
}
