import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type ChunkReload = typeof import('../chunk-reload');

/**
 * Each test gets a new module instance. jsdom does not unload after a mocked
 * reload, and the production module does not export test reset hooks.
 */
let chunkReload: ChunkReload;

async function loadChunkReload(): Promise<ChunkReload> {
  vi.resetModules();
  return import('../chunk-reload');
}

const reload = vi.fn();

const chunkFetchError = () =>
  new TypeError('Failed to fetch dynamically imported module: https://xala.no/assets/CaserPage-BJrlDSWZ.js');

function vitePreloadEvent(payload?: unknown): Event & { payload?: unknown } {
  const event = new Event('vite:preloadError', { cancelable: true }) as Event & { payload?: unknown };
  event.payload = payload;
  return event;
}

beforeEach(async () => {
  reload.mockClear();
  vi.useRealTimers();
  vi.restoreAllMocks();
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { ...window.location, reload },
  });
  chunkReload = await loadChunkReload();
  chunkReload.clearChunkReloadFlag();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  chunkReload.clearChunkReloadFlag();
});

describe('isChunkLoadError', () => {
  it('matches a failed dynamic import (404 on the chunk)', () => {
    expect(chunkReload.isChunkLoadError(chunkFetchError())).toBe(true);
  });

  it('matches ChunkLoadError by name', () => {
    const err = new Error('Loading chunk 42 failed');
    err.name = 'ChunkLoadError';
    expect(chunkReload.isChunkLoadError(err)).toBe(true);
  });

  it('does not treat JSON parse failures as chunk load errors', () => {
    expect(chunkReload.isChunkLoadError(new SyntaxError("Unexpected token 'o' in JSON at position 1"))).toBe(
      false
    );
  });

  it('does not match ordinary render failures', () => {
    expect(
      chunkReload.isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'map')"))
    ).toBe(false);
  });
});

describe('tryReloadForStaleChunk', () => {
  it('reloads once for a chunk load failure', () => {
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(chunkReload.isReloadInFlight()).toBe(true);
    expect(Number(window.sessionStorage.getItem(chunkReload.CHUNK_RELOAD_KEY))).not.toBeNaN();
  });

  it('does not reload again inside the window', () => {
    chunkReload.tryReloadForStaleChunk(chunkFetchError());
    reload.mockClear();
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('allows another reload after the window expires', () => {
    const expired = Date.now() - chunkReload.CHUNK_RELOAD_WINDOW_MS - 1;
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(expired));
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not clear the guard until the stable-load window elapses', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(Date.now()));
    chunkReload.noteStableAppLoad();
    vi.advanceTimersByTime(chunkReload.CHUNK_STABLE_LOAD_MS - 1);
    expect(window.sessionStorage.getItem(chunkReload.CHUNK_RELOAD_KEY)).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(window.sessionStorage.getItem(chunkReload.CHUNK_RELOAD_KEY)).toBeNull();
  });

  it('allows another reload after a stable load clears the flag', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(Date.now()));
    chunkReload.noteStableAppLoad();
    vi.advanceTimersByTime(chunkReload.CHUNK_STABLE_LOAD_MS);
    reload.mockClear();
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not clear the guard during the stable window when a chunk error occurs', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(Date.now()));
    chunkReload.noteStableAppLoad();
    chunkReload.tryReloadForStaleChunk(chunkFetchError());
    reload.mockClear();
    vi.advanceTimersByTime(chunkReload.CHUNK_STABLE_LOAD_MS);
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not discard a chunk error that fired before load', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(Date.now()));
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    chunkReload.noteStableAppLoad();
    vi.advanceTimersByTime(chunkReload.CHUNK_STABLE_LOAD_MS);
    expect(window.sessionStorage.getItem(chunkReload.CHUNK_RELOAD_KEY)).not.toBeNull();
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload when sessionStorage getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload when sessionStorage setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(chunkReload.tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload for non-chunk errors', () => {
    expect(chunkReload.tryReloadForStaleChunk(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('handleVitePreloadError', () => {
  it('never calls preventDefault', () => {
    const event = vitePreloadEvent(chunkFetchError());
    const prevent = vi.spyOn(event, 'preventDefault');
    chunkReload.handleVitePreloadError(event);
    expect(prevent).not.toHaveBeenCalled();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload when the reload window is active', () => {
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(Date.now()));
    const event = vitePreloadEvent(chunkFetchError());
    const prevent = vi.spyOn(event, 'preventDefault');
    chunkReload.handleVitePreloadError(event);
    expect(prevent).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it('never inserts Ops when preload fails inside the reload window', async () => {
    window.sessionStorage.setItem(chunkReload.CHUNK_RELOAD_KEY, String(Date.now()));
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      if (document.body?.textContent?.includes('Ops!')) seen.push('ops');
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    chunkReload.initChunkReloadListeners();
    window.dispatchEvent(vitePreloadEvent(chunkFetchError()));

    await new Promise((resolve) => setTimeout(resolve, 50));
    observer.disconnect();
    expect(seen).toEqual([]);
  });
});
