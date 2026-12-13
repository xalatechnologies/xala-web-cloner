import { describe, expect, it } from 'vitest';
import servicePages from '@/data/service-pages.json';
import { serviceHeadingTitle } from '@/lib/serviceHeadingTitle';

const SHY = '\u00AD';

const EXPECTED_NO_HEADINGS: Record<string, string> = {
  saksbehandlingssystem: `Saksbehandlings${SHY}system`,
  tilskuddsportal: `Tilskudds${SHY}portal`,
  bevillingsportal: `Bevillings${SHY}portal`,
  integrasjoner: 'Integrasjoner',
  'saas-applikasjonsutvikling': `SaaS-applikasjons${SHY}utvikling`,
  saksbehandlingsplattform: `Saksbehandlings${SHY}plattform`,
  systemintegrasjon: `System${SHY}integrasjon for fag${SHY}systemer i offentlig sektor`,
  'modernisering-av-fagsystemer': `Modernisering av fag${SHY}systemer for offentlig sektor`,
  'automatisering-og-ai': 'Automatisering og AI',
  'forvaltning-og-drift': 'Forvaltning, drift og sikkerhet',
};

describe('serviceHeadingTitle', () => {
  it('hyphenates Norwegian page titles at compound boundaries', () => {
    for (const [slug, expected] of Object.entries(EXPECTED_NO_HEADINGS)) {
      const page = servicePages[slug as keyof typeof servicePages];
      expect(serviceHeadingTitle(slug, page.no.title, 'no')).toBe(expected);
    }
  });

  it('keeps JSON-LD titles free of soft hyphens', () => {
    for (const page of Object.values(servicePages)) {
      expect(page.no.title).not.toContain(SHY);
      expect(page.no.metaTitle).not.toContain(SHY);
    }
  });

  it('returns English titles unchanged', () => {
    expect(serviceHeadingTitle('systemintegrasjon', 'System integration', 'en')).toBe(
      'System integration',
    );
  });
});
