import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../..');

describe('nginx SPA serving snippet', () => {
  const snippet = readFileSync(resolve(ROOT, 'deploy/nginx-spa-serving.conf'), 'utf8');

  it('returns 404 for missing hashed bundles instead of falling back to index.html', () => {
    expect(snippet).toMatch(/location\s+\^~\s+\/assets\//);
    expect(snippet).toMatch(/try_files \$uri =404/);
  });

  it('marks the shell index.html as non-cacheable', () => {
    expect(snippet).toMatch(/location\s+=\s+\/index\.html/);
    expect(snippet).toMatch(/no-cache,\s*no-store,\s*must-revalidate/);
  });
});

describe('Apache .htaccess assets guard', () => {
  const htaccess = readFileSync(resolve(ROOT, 'public/.htaccess'), 'utf8');

  it('does not rewrite missing /assets/ requests to index.html', () => {
    expect(htaccess).toMatch(/RewriteCond %{REQUEST_URI} \^\/assets\//);
    expect(htaccess).toMatch(/\[R=404,L\]/);
  });
});