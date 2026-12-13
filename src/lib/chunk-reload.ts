/**
 * Recover from stale code-split chunks after a deploy.
 *
 * A tab keeps the index.html (and main bundle) from when it was opened. deploy.sh
 * flips `current` to a new release, so chunk filenames from the old HTML may no
 * longer exist. dynamic import() then fails; without a one-time reload visitors
 * hit the route error boundary — «Ops! Noe gikk galt» — even though a refresh
 * fixes it.
 */

export const CHUNK_RELOAD_KEY = 'xala-chunk-reloaded';

/** Wording varies by browser and by whether the server returned 404 or index.html. */
const CHUNK_ERROR_PHRASES = [
  'failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'importing a module script failed',
  'failed to load module script',
  'unable to preload css',
  'loading chunk',
  'chunkloaderror',
  'dynamically imported module',
  'unexpected token',
  'mime type',
  'is not a valid javascript',
  'non-javascript mime type',
];

export function isChunkLoadError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'name' in error) {
    const name = String((error as Error).name).toLowerCase();
    if (name === 'chunkloaderror') return true;
  }
  const message = error instanceof Error ? error.message : String(error ?? '');
  const lower = message.toLowerCase();
  return CHUNK_ERROR_PHRASES.some((phrase) => lower.includes(phrase));
}

export function clearChunkReloadFlag(): void {
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // Privacy mode — nothing to clear.
  }
}

function alreadyReloadedForChunk(): boolean {
  try {
    return window.sessionStorage.getItem(CHUNK_RELOAD_KEY) != null;
  } catch {
    // If we cannot read storage, do not reload in a loop.
    return true;
  }
}

function markChunkReloaded(): void {
  try {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
  } catch {
    // Best effort; one extra reload beats a stuck error page.
  }
}

/**
 * Hard-reload once per tab when a chunk from a superseded deploy fails to load.
 * Returns true when a reload was started (callers should not surface the error).
 */
export function tryReloadForStaleChunk(error?: unknown): boolean {
  if (typeof window === 'undefined') return false;
  if (error != null && !isChunkLoadError(error)) return false;
  if (alreadyReloadedForChunk()) return false;
  markChunkReloaded();
  window.location.reload();
  return true;
}

/** Vite emits this when a module preload fails (same stale-chunk class of bug). */
export function initChunkReloadListeners(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    tryReloadForStaleChunk(event.payload);
  });
}