import { describe, expect, it } from 'vitest';
import { isNorwegianBlogHref } from '@/lib/norwegianBlogHref';

describe('isNorwegianBlogHref', () => {
  it('matches the blog index and posts', () => {
    expect(isNorwegianBlogHref('/blogg')).toBe(true);
    expect(isNorwegianBlogHref('/blogg/')).toBe(true);
    expect(isNorwegianBlogHref('/blogg/some-post')).toBe(true);
    expect(isNorwegianBlogHref('/blogg/some-post?q=1')).toBe(true);
  });

  it('does not match other internal paths', () => {
    expect(isNorwegianBlogHref('/caser')).toBe(false);
    expect(isNorwegianBlogHref('/en/search')).toBe(false);
  });
});
