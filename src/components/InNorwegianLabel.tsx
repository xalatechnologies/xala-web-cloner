/**
 * Shown beside links from English pages into Norwegian-only /blogg content.
 * The single source of the "(in Norwegian)" string — every English link into
 * the blog renders it through this component, visible or not.
 */
const LABEL = '(in Norwegian)';

export function InNorwegianLabel({ visuallyHidden = false }: { visuallyHidden?: boolean } = {}) {
  return <span className={visuallyHidden ? 'sr-only' : 'text-xs text-muted-foreground'}>{LABEL}</span>;
}
