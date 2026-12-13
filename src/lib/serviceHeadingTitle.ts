/**
 * Visible H1/card titles for Norwegian service pages. Soft hyphens suggest
 * line breaks inside compounds without touching `title` used in JSON-LD/meta.
 */
const NO_HEADING_BY_SLUG: Record<string, string> = {
  'saksbehandlingssystem': 'Sak\u00ADsbehandlings\u00ADsystem',
  'tilskuddsportal': 'Tilskudds\u00ADportal',
  'bevillingsportal': 'Bevillings\u00ADportal',
  'integrasjoner': 'Integrasjon\u00ADer',
  'saas-applikasjonsutvikling': 'SaaS-appli\u00ADkasjons\u00ADutvikling',
  'saksbehandlingsplattform': 'Saksbehandlings\u00ADplattform',
  systemintegrasjon:
    'System\u00ADintegrasjon for fagsystem\u00ADer i offentlig sektor',
};

export function serviceHeadingTitle(
  slug: string,
  title: string,
  language: string,
): string {
  if (!language.startsWith('no')) return title;
  return NO_HEADING_BY_SLUG[slug] ?? title;
}