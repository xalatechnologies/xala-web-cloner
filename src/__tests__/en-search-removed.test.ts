import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveRoute } from '@/components/seo/routeRules';

const root = resolve(__dirname, '../..');

describe('English /en/search removal', () => {
  it('does not register an /en/search route in App.tsx', () => {
    const app = readFileSync(resolve(root, 'src/App.tsx'), 'utf8');
    expect(app).not.toContain('/en/search');
    expect(app).not.toMatch(/SearchPage/);
  });

  it('does not prerender dist/en/search/index.html', () => {
    const prerender = readFileSync(resolve(root, 'scripts/prerender-blog.ts'), 'utf8');
    expect(prerender).not.toMatch(/enOut\("\/search"\)/);
  });

  it('treats /en/search as the non-indexable 404 for SEO rules', () => {
    const rule = resolveRoute('/en/search');
    expect(rule.pageId).toBe('notFound');
    expect(rule.noIndex).toBe(true);
  });

  it('leaves no stale prerender file after build', () => {
    const built = resolve(root, 'dist/en/search/index.html');
    expect(existsSync(built), 'remove dist/en/search if present from an old build').toBe(false);
  });
});
