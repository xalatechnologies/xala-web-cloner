import { describe, expect, it } from 'vitest';
import servicePages from '@/data/service-pages.json';
import { serviceHeadingTitle } from '@/lib/serviceHeadingTitle';

const SHY = '\u00AD';

const EXPECTED_NO_HEADINGS: Record<string, string> = {
  'saksbehandlingssystem': `Saks${SHY}behand${SHY}lings${SHY}system`,
  tilskuddsportal: `Tilskudds${SHY}portal`,
  bevillingsportal: `Bevillings${SHY}portal`,
  integrasjoner: `Inte${SHY}grasjoner`,
  'saas-applikasjonsutvikling': `SaaS-appli${SHY}kasjons${SHY}ut${SHY}vikling`,
  saksbehandlingsplattform: `Saks${SHY}behand${SHY}lings${SHY}platt${SHY}form`,
  systemintegrasjon: `System${SHY}inte${SHY}grasjon for fagsystemer i offentlig sektor`,
  'modernisering-av-fagsystemer': `Moderni${SHY}sering av fagsystemer for offentlig sektor`,
  'automatisering-og-ai': `Automati${SHY}sering og AI`,
  'forvaltning-og-drift': `Forvalt${SHY}ning, drift og sikker${SHY}het`,
};

describe('serviceHeadingTitle', () => {
  it('hyphenates Norwegian page titles at dictionary break points only', () => {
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