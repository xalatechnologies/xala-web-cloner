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

/** Allow another hard reload after this long, or after noteStableAppLoad(). */
export const CHUNK_RELOAD_WINDOW_MS = 60_000;

/** Engine wording for failed code-split / module loads (not generic SyntaxErrors). */
const CHUNK_ERROR_PHRASES = [
  'failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'importing a module script failed',
  'failed to load module script',
  'unable to preload css',
  'loading chunk',
  'chunkloaderror',
  'dynamically imported module',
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

function readReloadTimestamp(): number | null {
  try {
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_KEY);
    if (!raw) return null;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) {
      // Legacy values ('true', '1') from older lazy-route guards count as armed.
      return 0;
    }
    return ts;
  } catch {
    return null;
  }
}

/** True when a reload was started recently and we should not loop. */
export function isWithinChunkReloadWindow(): boolean {
  const ts = readReloadTimestamp();
  if (ts == null) return false;
  if (ts === 0) return true;
  return Date.now() - ts < CHUNK_RELOAD_WINDOW_MS;
}

/** After a full navigation succeeds, allow the next deploy to trigger one more reload. */
export function noteStableAppLoad(): void {
  clearChunkReloadFlag();
}

/** Whether we may still attempt a one-time hard reload for a stale chunk. */
export function canAttemptChunkReload(): boolean {
  return !isWithinChunkReloadWindow();
}

function markChunkReloaded(): void {
  try {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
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
  if (!canAttemptChunkReload()) return false;
  markChunkReloaded();
  window.location.reload();
  return true;
}

type VitePreloadErrorEvent = Event & {
  payload?: unknown;
  preventDefault(): void;
};

/** Vite: only swallow the preload when we actually reload (preventDefault resolves import as undefined). */
export function handleVitePreloadError(event: VitePreloadErrorEvent): void {
  if (tryReloadForStaleChunk(event.payload)) {
    event.preventDefault();
  }
}

/** Vite emits this when a module preload fails (same stale-chunk class of bug). */
export function initChunkReloadListeners(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('vite:preloadError', (event) => {
    handleVitePreloadError(event as VitePreloadErrorEvent);
  });
  window.addEventListener('load', () => {
    noteStableAppLoad();
  });
}