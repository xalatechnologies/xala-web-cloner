import { describe, expect, it } from 'vitest';
import { searchSite, suggestedResults } from '../siteIndex';
import { resolveRoute } from '@/components/seo/routeRules';

describe('English site search', () => {
  it('finds products, services, cases and pages in English', () => {
    expect(searchSite('licensing').map((r) => r.path)).toContain('/produkter/bevillingsportal');
    expect(searchSite('altinn').some((r) => r.kind === 'case')).toBe(true);
    expect(searchSite('contact').map((r) => r.path)).toContain('/kontakt');
    expect(searchSite('integration').some((r) => r.kind === 'service')).toBe(true);
  });

  it('requires every word, so a longer query narrows', () => {
    const broad = searchSite('portal').length;
    expect(searchSite('licensing portal').length).toBeLessThanOrEqual(broad);
    expect(searchSite('zzzzqx')).toEqual([]);
    expect(searchSite('   ')).toEqual([]);
  });

  it('puts a title match ahead of a description match', () => {
    const hits = searchSite('digilist');
    expect(hits[0].path).toBe('/produkter/digilist');
  });

  it('never returns Norwegian-only content or dead paths', () => {
    const all = [...searchSite('a'), ...suggestedResults()];
    for (const result of all) {
      expect(result.path.startsWith('/blogg')).toBe(false);
      expect(resolveRoute(result.path).pageId).not.toBe('notFound');
    }
  });

  it('suggests pages when a query finds nothing', () => {
    expect(suggestedResults().length).toBeGreaterThan(0);
    expect(suggestedResults().every((r) => r.kind === 'page')).toBe(true);
  });
});
