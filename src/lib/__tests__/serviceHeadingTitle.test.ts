import { describe, expect, it } from 'vitest';
import servicePages from '@/data/service-pages.json';
import { serviceHeadingTitle } from '@/lib/serviceHeadingTitle';

describe('serviceHeadingTitle', () => {
  it('keeps JSON-LD titles free of soft hyphens', () => {
    for (const [slug, page] of Object.entries(servicePages)) {
      expect(page.no.title).not.toContain('\u00ad');
      expect(page.no.metaTitle).not.toContain('\u00ad');
      const display = serviceHeadingTitle(slug, page.no.title, 'no');
      if (slug in { systemintegrasjon: 1, saksbehandlingsplattform: 1 }) {
        expect(display).toContain('\u00ad');
      }
    }
  });

  it('returns English titles unchanged', () => {
    expect(serviceHeadingTitle('systemintegrasjon', 'System integration', 'en')).toBe(
      'System integration',
    );
  });
});