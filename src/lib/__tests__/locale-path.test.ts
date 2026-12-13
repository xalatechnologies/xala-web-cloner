import { describe, expect, it } from 'vitest';
import { hasEnglishTwin, localeFromPath, stripLocale, switchLocalePath, withLocale } from '@/lib/locale-path';
import { alternatesFor, canonicalFor, resolveRoute } from '@/components/seo/routeRules';

describe('locale-path', () => {
  it('reads the language from the URL prefix only', () => {
    expect(localeFromPath('/')).toBe('no');
    expect(localeFromPath('/en')).toBe('en');
    expect(localeFromPath('/en/kontakt')).toBe('en');
    expect(localeFromPath('/engineering')).toBe('no');
  });

  it('strips and adds the prefix without touching other targets', () => {
    expect(stripLocale('/en')).toBe('/');
    expect(stripLocale('/en/om-oss')).toBe('/om-oss');
    expect(withLocale('/om-oss', 'en')).toBe('/en/om-oss');
    expect(withLocale('/', 'en')).toBe('/en');
    expect(withLocale('/en/om-oss', 'no')).toBe('/om-oss');
    expect(withLocale('/caser?x=1#a', 'en')).toBe('/en/caser?x=1#a');
    expect(withLocale('https://digilist.no', 'en')).toBe('https://digilist.no');
    expect(withLocale('//cdn.example/x', 'en')).toBe('//cdn.example/x');
  });

  it('never gives the Norwegian-only blog an English twin', () => {
    expect(withLocale('/blogg/artikkel', 'en')).toBe('/blogg/artikkel');
    expect(hasEnglishTwin('/blogg')).toBe(false);
    expect(hasEnglishTwin('/en/kontakt')).toBe(true);
  });

  it('switches language on the same page', () => {
    expect(switchLocalePath('/en/produkter/digilist', 'no')).toBe('/produkter/digilist');
    expect(switchLocalePath('/produkter/digilist', 'en')).toBe('/en/produkter/digilist');
  });
});

describe('route rules with /en', () => {
  it('resolves English paths to the same page rule', () => {
    expect(resolveRoute('/en/om-oss').pageId).toBe(resolveRoute('/om-oss').pageId);
    expect(resolveRoute('/en').pageId).toBe('home');
  });

  it('gives each language its own self canonical', () => {
    expect(canonicalFor('/om-oss')).toBe('https://xala.no/om-oss');
    expect(canonicalFor('/en/om-oss')).toBe('https://xala.no/en/om-oss');
    expect(canonicalFor('/en')).toBe('https://xala.no/en');
    expect(canonicalFor('/en/pris')).toBe('https://xala.no/en/priser');
  });

  it('advertises both languages, and only Norwegian for the blog', () => {
    expect(alternatesFor('/en/om-oss')).toEqual({ nb: 'https://xala.no/om-oss', en: 'https://xala.no/en/om-oss' });
    expect(alternatesFor('/blogg/x')).toEqual({ nb: 'https://xala.no/blogg/x' });
  });

  it('treats removed /en/search like any unknown English path', () => {
    expect(resolveRoute('/en/search').pageId).toBe('notFound');
  });
});
