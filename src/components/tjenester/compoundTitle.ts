/**
 * Norwegian compound titles.
 *
 * U+00AD belongs in the word itself. With hyphens:manual the browser paints
 * it only at a real line break, and leaves it 0px wide when the word fits.
 * aria-label and JSON stay on the plain title.
 */
const SHY = '\u00AD';

const WORDS: Record<string, string> = {
  Saksbehandlingsplattform: `Saksbehandlings${SHY}plattform`,
  Saksbehandlingssystem: `Saksbehandlings${SHY}system`,
  Saksbehandlingssystemer: `Saksbehandlings${SHY}systemer`,
  'SaaS-applikasjonsutvikling': `SaaS-applikasjons${SHY}utvikling`,
  Systemintegrasjon: `System${SHY}integrasjon`,
  fagsystemer: `fag${SHY}systemer`,
  Tilskuddsportal: `Tilskudds${SHY}portal`,
  Bevillingsportal: `Bevillings${SHY}portal`,
};

/** Insert U+00AD at known compound boundaries. Other languages and words pass through. */
export function compoundTitle(title: string, language: string = 'no'): string {
  if (!/^(no|nb|nn)/i.test(language)) return title;
  const exact = WORDS[title];
  if (exact) return exact;
  return title
    .split(/(\s+)/)
    .map((part) => WORDS[part] ?? part)
    .join('');
}

/** Prerender HTML: the same single run, with U+00AD left as a character. */
export function compoundTitleHtml(title: string, language: string): string {
  return escapeHtml(compoundTitle(title, language));
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const TITLE_ID = (slug: string) => `tjeneste-${slug}-title`;
export const OPEN_ID = (slug: string) => `tjeneste-${slug}-open`;

export const OVERVIEW_LIST_CLASS = 'mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3';
export const OVERVIEW_LINK_CLASS =
  'group flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background md:p-8';
export const OVERVIEW_TITLE_CLASS = 'card-heading manual-hyphen min-w-0 flex-1 basis-[14rem]';
