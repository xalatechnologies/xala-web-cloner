/**
 * Recover from stale code-split chunks after a deploy.
 *
 * A tab keeps the index.html (and main bundle) from when it was opened. deploy.sh
 * flips `current` to a new release, so chunk filenames from the old HTML may no
 * longer exist. dynamic import() then fails; without a one-time reload visitors
 * hit the route error boundary — «Ops! Noe gikk galt» — even though a refresh
 * fixes it.
 *
 * If sessionStorage throws on read or write, do not reload. A reload that
 * cannot be recorded repeats on every document. The route error is shown
 * instead. `window.name` and a `?_cr=` query are not used: the name is shared
 * with the rest of the tab, and a query param stays on a URL that never renders.
 */

export const CHUNK_RELOAD_KEY = 'xala-chunk-reloaded';

/** Allow another hard reload after this long, or after a stable session (see below). */
export const CHUNK_RELOAD_WINDOW_MS = 60_000;

/** Only clear the reload guard after this long without a chunk error following load. */
export const CHUNK_STABLE_LOAD_MS = 10_000;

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

let reloadInFlight = false;
let stableClearTimer: ReturnType<typeof setTimeout> | null = null;
/**
 * Lives for this document, from the moment the module evaluates.
 * A chunk error before `window` `load` must stay set — load must not wipe it.
 */
let chunkErrorSinceModuleStart = false;

export function isReloadInFlight(): boolean {
  return reloadInFlight;
}

type StorageRead = { ok: true; ts: number | null } | { ok: false };

function readChunkReload(): StorageRead {
  try {
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_KEY);
    if (!raw) return { ok: true, ts: null };
    const ts = Number(raw);
    if (!Number.isFinite(ts)) {
      // Legacy values ('true', '1') from older lazy-route guards count as armed.
      return { ok: true, ts: 0 };
    }
    return { ok: true, ts };
  } catch {
    return { ok: false };
  }
}

/** True when a reload was started recently and we should not loop. */
export function isWithinChunkReloadWindow(): boolean {
  const read = readChunkReload();
  if (!read.ok || read.ts == null) return false;
  if (read.ts === 0) return true;
  return Date.now() - read.ts < CHUNK_RELOAD_WINDOW_MS;
}

function markChunkErrorSinceModuleStart(): void {
  chunkErrorSinceModuleStart = true;
  if (stableClearTimer != null) {
    clearTimeout(stableClearTimer);
    stableClearTimer = null;
  }
}

/**
 * Whether we may still attempt a one-time hard reload.
 * Storage that throws fails closed: a reload we cannot record will loop.
 */
export function canAttemptChunkReload(): boolean {
  const read = readChunkReload();
  if (!read.ok) return false;
  if (read.ts == null) return true;
  if (read.ts === 0) return false;
  return Date.now() - read.ts >= CHUNK_RELOAD_WINDOW_MS;
}

function markChunkReloaded(): boolean {
  try {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

/**
 * After `load`, clear the guard only if this document has not seen a chunk
 * error since the module started. Errors that fired before `load` stay armed.
 */
export function noteStableAppLoad(): void {
  if (typeof window === 'undefined') return;
  if (chunkErrorSinceModuleStart) {
    if (stableClearTimer != null) {
      clearTimeout(stableClearTimer);
      stableClearTimer = null;
    }
    return;
  }
  if (stableClearTimer != null) clearTimeout(stableClearTimer);
  stableClearTimer = setTimeout(() => {
    stableClearTimer = null;
    if (!chunkErrorSinceModuleStart) clearChunkReloadFlag();
  }, CHUNK_STABLE_LOAD_MS);
}

/**
 * Hard-reload once per tab when a chunk from a superseded deploy fails to load.
 * Returns true when a reload was started (callers should not surface the error).
 */
export function tryReloadForStaleChunk(error?: unknown): boolean {
  if (typeof window === 'undefined') return false;
  if (error != null && isChunkLoadError(error)) {
    markChunkErrorSinceModuleStart();
  }
  if (error != null && !isChunkLoadError(error)) return false;
  if (!canAttemptChunkReload()) return false;
  if (!markChunkReloaded()) return false;
  reloadInFlight = true;
  window.location.reload();
  return true;
}

type VitePreloadErrorEvent = Event & {
  payload?: unknown;
};

/** Vite preload failure — reload if allowed; never call preventDefault (that resolves undefined and flashes Ops). */
export function handleVitePreloadError(event: VitePreloadErrorEvent): void {
  tryReloadForStaleChunk(event.payload);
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
