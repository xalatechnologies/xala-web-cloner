/** Internal paths under the Norwegian-only blog (no /en twin). */
export function isNorwegianBlogHref(href: string): boolean {
  const path = href.trim().split(/[?#]/)[0];
  return path === '/blogg' || path.startsWith('/blogg/');
}
