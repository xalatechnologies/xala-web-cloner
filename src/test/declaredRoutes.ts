import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The route paths App.tsx registers, read from source so tests cannot drift
 * from it. App declares its page tree once as `${prefix}/path` and mounts it
 * at '' and '/en', so this returns the unprefixed tree, which is the one the
 * English tree mirrors. The two /en-only blog redirects are not pages.
 */
export function declaredRoutes(): string[] {
  const app = readFileSync(resolve(__dirname, '..', 'App.tsx'), 'utf8');
  return [...app.matchAll(/path=(?:"([^"]+)"|\{`\$\{prefix\}([^`]*)`\})/g)]
    .map((m) => m[1] ?? (m[2] === '/*' ? '*' : m[2]))
    .filter((p) => !p.startsWith('/en'));
}
